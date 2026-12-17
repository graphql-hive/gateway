import type { GatewayPlugin } from '@graphql-hive/gateway-runtime';
import type { OnSubgraphExecutePayload } from '@graphql-mesh/fusion-runtime';
import { serializeExecutionRequest } from '@graphql-tools/executor-common';
import type { ExecutionRequest } from '@graphql-tools/utils';
import {
  handleMaybePromise,
  type MaybePromise,
} from '@whatwg-node/promise-helpers';
import type { FetchAPI, GraphQLParams, Logger } from 'graphql-yoga';
import jsonStableStringify from 'json-stable-stringify';

export type HMACUpstreamSignatureOptions = {
  secret: string;
  shouldSign?: (
    input: Pick<
      OnSubgraphExecutePayload<{}>,
      'subgraph' | 'subgraphName' | 'executionRequest'
    >,
  ) => boolean;
  extensionName?: string;
  serializeExecutionRequest?: (executionRequest: ExecutionRequest) => string;
};

const DEFAULT_EXTENSION_NAME = 'hmac-signature';
const DEFAULT_SHOULD_SIGN_FN: NonNullable<
  HMACUpstreamSignatureOptions['shouldSign']
> = () => true;

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  value != null && typeof value === 'object' && !Array.isArray(value);

// extensions transports add or move around outside of the signed request, same rules on both sides
const UNSIGNED_EXTENSIONS: Record<string, (value: unknown) => boolean> = {
  // persistedQuery is added by the http executor after signing, and the query itself is signed anyway
  // only the exact apq shape, so a custom extension with this name (like forwarded jwt) is still signed
  persistedQuery: (value) =>
    isPlainObject(value) &&
    Object.keys(value).sort().join() === 'sha256Hash,version',
  // the http executor moves this extension to the request headers, it never reaches the body.
  // ws and http-callback send it in the payload instead, so it's skipped on both sides
  headers: (value) =>
    isPlainObject(value) &&
    Object.values(value).every((header) => typeof header === 'string'),
  // http-callback adds the callback info after signing
  subscription: (value) =>
    isPlainObject(value) &&
    Object.keys(value).sort().join() ===
      'callbackUrl,heartbeatIntervalMs,subscriptionId,verifier',
};

function getSignedExtensions(
  extensions: Record<string, unknown> | undefined,
  extensionName: string,
) {
  if (extensions == null) {
    return undefined;
  }
  // fromEntries defines own props so keys like __proto__ are kept and signed too
  const signedExtensions = Object.fromEntries(
    Object.entries(extensions).filter(
      ([key, value]) =>
        key !== extensionName &&
        !(
          Object.hasOwn(UNSIGNED_EXTENSIONS, key) &&
          UNSIGNED_EXTENSIONS[key]!(value)
        ),
    ),
  );
  // roundtrip through json so we sign exactly what goes over the wire (no undefined values, functions etc.)
  const normalized = JSON.parse(JSON.stringify(signedExtensions));
  return Object.keys(normalized).length > 0 ? normalized : undefined;
}

export const defaultExecutionRequestSerializer = (
  executionRequest: ExecutionRequest,
  extensionName: string = DEFAULT_EXTENSION_NAME,
) =>
  jsonStableStringify(
    serializeExecutionRequest({
      executionRequest: {
        document: executionRequest.document,
        variables: executionRequest.variables,
        operationName: executionRequest.operationName,
        extensions: getSignedExtensions(
          executionRequest.extensions,
          extensionName,
        ),
      },
    }),
  );
export const defaultParamsSerializer = (
  params: GraphQLParams,
  extensionName: string = DEFAULT_EXTENSION_NAME,
) =>
  jsonStableStringify({
    query: params.query,
    variables:
      params.variables != null && Object.keys(params.variables).length > 0
        ? params.variables
        : undefined,
    // missing, null and empty are the same, serializeExecutionRequest does the same on the gateway
    operationName: params.operationName || undefined,
    extensions: getSignedExtensions(params.extensions, extensionName),
  });

function createCryptoKey({
  textEncoder,
  secret,
  usages,
}: {
  textEncoder: TextEncoder;
  secret: string;
  usages: KeyUsage[];
}): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    usages,
  );
}

export function useHmacUpstreamSignature(
  options: HMACUpstreamSignatureOptions,
): GatewayPlugin {
  if (!options.secret) {
    throw new Error(
      'Property "secret" is required for useHmacUpstreamSignature plugin',
    );
  }

  const shouldSign = options.shouldSign || DEFAULT_SHOULD_SIGN_FN;
  const extensionName = options.extensionName || DEFAULT_EXTENSION_NAME;
  const serializeExecutionRequest =
    options.serializeExecutionRequest ||
    ((executionRequest: ExecutionRequest) =>
      defaultExecutionRequestSerializer(executionRequest, extensionName));
  let key$: MaybePromise<CryptoKey>;
  let fetchAPI: FetchAPI;
  let textEncoder: TextEncoder;

  return {
    onYogaInit({ yoga }) {
      fetchAPI = yoga.fetchAPI;
    },
    onSubgraphExecute({
      subgraphName,
      subgraph,
      executionRequest,
      executor,
      setExecutor,
      log: rootLog,
    }) {
      const log = rootLog.child('[useHmacUpstreamSignature] ');
      log.debug(`Running shouldSign for subgraph ${subgraphName}`);

      if (shouldSign({ subgraphName, subgraph, executionRequest })) {
        log.debug(
          `shouldSign is true for subgraph ${subgraphName}, signing request`,
        );
        textEncoder ||= new fetchAPI.TextEncoder();
        // sign right before execution so changes from other plugins (like forwarded jwt in extensions) are covered
        setExecutor((executionRequest: ExecutionRequest) =>
          handleMaybePromise(
            () =>
              (key$ ||= createCryptoKey({
                textEncoder,
                secret: options.secret,
                usages: ['sign'],
              })),
            (key) => {
              key$ = key;
              // fresh copy per attempt, so retries reusing the request don't sign the previous signature.
              // the request itself is kept as is because other plugins (like retry) track it by reference
              const { [extensionName]: _, ...extensions } =
                executionRequest.extensions || {};
              executionRequest.extensions = extensions;
              const serializedExecutionRequest =
                serializeExecutionRequest(executionRequest);
              const encodedContent = textEncoder.encode(
                serializedExecutionRequest,
              );
              return handleMaybePromise(
                () => crypto.subtle.sign('HMAC', key, encodedContent),
                (signature) => {
                  const extensionValue = fetchAPI.btoa(
                    String.fromCharCode(...new Uint8Array(signature)),
                  );
                  log.debug(
                    `Produced hmac signature for subgraph ${subgraphName}`,
                  );

                  extensions[extensionName] = extensionValue;
                  return executor(executionRequest);
                },
              );
            },
          ),
        );
      } else {
        log.debug(
          `shouldSign is false for subgraph ${subgraphName}, skipping hmac signature`,
        );
      }
    },
  };
}

export type HMACUpstreamSignatureValidationOptions = {
  secret: string;
  extensionName?: string;
  serializeParams?: (params: GraphQLParams) => string;
};

export function useHmacSignatureValidation(
  options: HMACUpstreamSignatureValidationOptions,
): GatewayPlugin {
  if (!options.secret) {
    throw new Error(
      'Property "secret" is required for useHmacSignatureValidation plugin',
    );
  }

  const extensionName = options.extensionName || DEFAULT_EXTENSION_NAME;
  let key$: MaybePromise<CryptoKey>;
  let textEncoder: TextEncoder;
  const paramsSerializer =
    options.serializeParams ||
    ((params: GraphQLParams) => defaultParamsSerializer(params, extensionName));
  let log: Logger;
  return {
    onYogaInit({ yoga }) {
      log = yoga.log;
    },
    onParams({ params, fetchAPI }) {
      textEncoder ||= new fetchAPI.TextEncoder();
      const extension = params.extensions?.[extensionName];

      if (!extension) {
        throw new Error(
          `Missing HMAC signature: extension ${extensionName} not found in request.`,
        );
      }

      return handleMaybePromise(
        () =>
          (key$ ||= createCryptoKey({
            textEncoder,
            secret: options.secret,
            usages: ['verify'],
          })),
        (key) => {
          key$ = key;
          const sigBuf = Uint8Array.from(atob(extension), (c) =>
            c.charCodeAt(0),
          );
          const serializedParams = paramsSerializer(params);

          return handleMaybePromise(
            () =>
              crypto.subtle.verify(
                'HMAC',
                key,
                sigBuf,
                textEncoder.encode(serializedParams),
              ),
            (result) => {
              if (!result) {
                log.error(
                  '[useHmacSignatureValidation] HMAC signature does not match the body content. short circuit request.',
                );
                throw new Error(
                  `Invalid HMAC signature: extension ${extensionName} does not match the body content.`,
                );
              }
              log.debug('[useHmacSignatureValidation] HMAC signature is valid');
            },
          );
        },
      );
    },
  };
}
