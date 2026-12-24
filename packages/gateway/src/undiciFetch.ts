import { STATUS_CODES } from 'node:http';
import { pipeline, Readable } from 'node:stream';
import zlib from 'node:zlib';
import type { GatewayConfig } from '@graphql-hive/gateway-runtime';
import type { MeshFetch } from '@graphql-mesh/types';
import { fetch as defaultFetch, Response } from '@whatwg-node/fetch';
import { Agent, request, type Dispatcher } from 'undici';

/** What the gateway's fetch asks for when nothing else does, like `@whatwg-node/fetch`. */
const DEFAULT_ACCEPT_ENCODING = 'gzip, deflate, br';
const MAX_REDIRECTS = 20;

/**
 * Responses read as they come instead of at once, they might never end. Like subscriptions over
 * SSE and incremental delivery.
 */
function isStreamed(contentType: string | undefined) {
  return (
    !!contentType &&
    (contentType.includes('text/event-stream') ||
      contentType.includes('multipart/'))
  );
}

/** A decompressing stream for the `content-encoding`, like `@whatwg-node/fetch`. */
function decompressor(encoding: string | undefined) {
  switch (encoding) {
    case 'x-gzip':
    case 'gzip':
      return zlib.createGunzip();
    case 'x-deflate':
    case 'deflate':
      return zlib.createInflate();
    case 'x-deflate-raw':
    case 'deflate-raw':
      return zlib.createInflateRaw();
    case 'br':
      return zlib.createBrotliDecompress();
    case 'zstd':
      return zlib.createZstdDecompress?.();
  }
  return undefined;
}

/** The whole of a decompressing stream for `bytes`. */
function decompress(bytes: Uint8Array, stream: zlib.Gunzip): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    stream.on('data', (chunk: Buffer) => chunks.push(chunk));
    stream.once('error', reject);
    stream.once('end', () => resolve(Buffer.concat(chunks)));
    stream.end(bytes);
  });
}

/** The headers lowercased, without making a `Headers` of a plain object, the usual case. */
function headersObject(init: HeadersInit | undefined): Record<string, string> {
  // header names are caller supplied, including names on Object.prototype
  const headers: Record<string, string> = Object.create(null);
  if (init == null) {
    return headers;
  }
  if (Array.isArray(init)) {
    for (const [name, value] of init) {
      headers[name!.toLowerCase()] = value!;
    }
  } else if (typeof (init as Headers).forEach === 'function') {
    (init as Headers).forEach((value, name) => {
      headers[name.toLowerCase()] = value;
    });
  } else {
    for (const name in init) {
      if (!Object.hasOwn(init, name)) {
        continue;
      }
      const value = (init as Record<string, string | undefined>)[name];
      if (value != null) {
        headers[name.toLowerCase()] = value;
      }
    }
  }
  return headers;
}

function isRedirect(status: number) {
  return (
    status === 301 ||
    status === 302 ||
    status === 303 ||
    status === 307 ||
    status === 308
  );
}

/**
 * Sends subgraph requests with undici's `request` and returns a `@whatwg-node/fetch` response.
 * This fetch handles redirects and compression, supplies a default user agent, and streams SSE
 * and multipart bodies. It delegates `Request` objects, unsupported bodies and URLs, and custom
 * agents to `@whatwg-node/fetch`.
 */
export function createUndiciFetch(
  dispatcher: Dispatcher = new Agent(),
): MeshFetch {
  const undiciFetch = (
    info: string | URL | Request,
    init?: RequestInit,
    redirects = 0,
  ): Promise<Response> => {
    const url =
      typeof info === 'string'
        ? info
        : info instanceof URL
          ? info.href
          : undefined;
    const body = init?.body;
    if (
      url === undefined ||
      !(url.startsWith('http:') || url.startsWith('https:')) ||
      (body != null &&
        typeof body !== 'string' &&
        !(body instanceof Uint8Array)) ||
      // `@whatwg-node/fetch`'s own options
      (init && 'agent' in init)
    ) {
      return defaultFetch(info as string, init);
    }
    const headers = headersObject(init?.headers);
    headers['accept-encoding'] ||= DEFAULT_ACCEPT_ENCODING;
    headers['user-agent'] ??= 'node';
    const method = (init?.method?.toUpperCase() ||
      'GET') as Dispatcher.HttpMethod;
    const signal = init?.signal ?? undefined;
    return request(url, {
      method,
      headers,
      body,
      signal,
      dispatcher,
    })
      .then(async (res) => {
        const status = res.statusCode;
        const resHeaders = res.headers;
        const location = resHeaders['location'];
        const redirect = init?.redirect ?? 'follow';
        if (typeof location === 'string' && location && isRedirect(status)) {
          if (redirect === 'error') {
            res.body.resume();
            throw new TypeError('Redirects are not allowed');
          }
          if (redirect === 'follow') {
            res.body.resume();
            if (redirects >= MAX_REDIRECTS) {
              throw new TypeError(
                `Fetch failed: Maximum number of redirects (${MAX_REDIRECTS}) reached`,
              );
            }
            const target = new URL(location, url);
            if (target.protocol !== 'http:' && target.protocol !== 'https:') {
              throw new TypeError(`Unsupported protocol: ${target.protocol}`);
            }
            if (target.origin !== new URL(url).origin) {
              // credentials and the host header only apply to the request's own origin
              delete headers['authorization'];
              delete headers['proxy-authorization'];
              delete headers['cookie'];
              delete headers['cookie2'];
              delete headers['host'];
              if (
                init?.mode === 'cors' &&
                (target.username || target.password)
              ) {
                throw new TypeError(
                  'URL cannot contain credentials for request mode "cors"',
                );
              }
            }
            // fetch drops the request body when a redirect changes the method to GET
            const useGet =
              ((status === 301 || status === 302) && method === 'POST') ||
              (status === 303 && method !== 'GET' && method !== 'HEAD');
            if (useGet) {
              delete headers['content-encoding'];
              delete headers['content-language'];
              delete headers['content-location'];
              delete headers['content-type'];
              delete headers['content-length'];
            }
            const redirected = await undiciFetch(
              target,
              {
                ...init,
                headers,
                method: useGet ? 'GET' : method,
                body: useGet ? null : body,
              },
              redirects + 1,
            );
            Object.defineProperty(redirected, 'redirected', { value: true });
            return redirected;
          }
        }
        const contentEncoding = resHeaders['content-encoding'];
        const stream = decompressor(
          typeof contentEncoding === 'string' ? contentEncoding : undefined,
        );
        const contentType = resHeaders['content-type'];
        let responseBody: Uint8Array | Readable | null;
        if (
          status === 204 ||
          status === 205 ||
          status === 304 ||
          method === 'HEAD'
        ) {
          // a `Response` with one of these can't have a body
          res.body.resume();
          responseBody = null;
        } else if (
          isStreamed(typeof contentType === 'string' ? contentType : undefined)
        ) {
          responseBody = stream
            ? // destroyed with the response on errors, which then reach the reader
              pipeline(res.body, stream, () => {})
            : res.body;
        } else {
          const bytes = await res.body.bytes();
          responseBody = stream ? await decompress(bytes, stream) : bytes;
        }
        return new Response(responseBody as BodyInit | null, {
          status,
          statusText: STATUS_CODES[status] ?? '',
          headers: resHeaders as Record<string, string>,
          // @ts-expect-error `@whatwg-node/fetch` takes the url of the response
          url,
        });
      })
      .catch((error) => {
        // an abort while reading a buffered response also uses the signal's reason
        if (signal?.aborted) {
          throw signal.reason;
        }
        throw error;
      });
  };
  // mesh passes a context as its third argument, not a redirect count
  return (info, init) => undiciFetch(info, init);
}

/**
 * Supplies the gateway's default fetch on Node.js when no custom fetch is configured. Bun uses
 * its own fetch.
 */
export function withDefaultFetch(
  fetchAPI: GatewayConfig['fetchAPI'],
): GatewayConfig['fetchAPI'] {
  if (
    fetchAPI?.fetch ||
    !globalThis.process?.versions?.node ||
    'Bun' in globalThis
  ) {
    return fetchAPI;
  }
  return { ...fetchAPI, fetch: createUndiciFetch() };
}
