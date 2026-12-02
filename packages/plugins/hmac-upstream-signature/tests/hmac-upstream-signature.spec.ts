import { createHmac } from 'node:crypto';
import {
  GatewayPlugin,
  Logger,
  MemoryLogWriter,
} from '@graphql-hive/gateway-runtime';
import {
  createGatewayTester,
  GatewayTesterConfig,
  GatewayTesterRemoteSchemaConfigYoga,
} from '@graphql-hive/gateway-testing';
import { serializeExecutionRequest } from '@graphql-tools/executor-common';
import type { ExecutionRequest } from '@graphql-tools/utils';
import { parse, print, stripIgnoredCharacters } from 'graphql';
import { createSchema, type GraphQLParams, type Plugin } from 'graphql-yoga';
import { beforeEach, describe, expect, it, test, vi } from 'vitest';
import {
  defaultExecutionRequestSerializer,
  defaultParamsSerializer,
  useHmacSignatureValidation,
} from '../src/index';

const upstreamSchema = createSchema({
  typeDefs: /* GraphQL */ `
    type Query {
      hello: String
    }
  `,
  resolvers: {
    Query: {
      hello: () => 'world',
    },
  },
});
const exampleQuery = stripIgnoredCharacters(/* GraphQL */ `
  query {
    hello
  }
`);
for (const [name, configure] of Object.entries({
  'as proxy': (yoga?: GatewayTesterRemoteSchemaConfigYoga) =>
    ({
      proxy: { name: 'upstream', schema: upstreamSchema, yoga },
    }) as GatewayTesterConfig,
  'as subgraph': (yoga?: GatewayTesterRemoteSchemaConfigYoga) =>
    ({
      subgraphs: [
        {
          name: 'upstream',
          schema: upstreamSchema,
          yoga,
        },
      ],
    }) as GatewayTesterConfig,
})) {
  describe(`when used ${name}`, () => {
    describe('useHmacSignatureValidation', () => {
      test('should throw when header is missing or invalid', async () => {
        await using gateway = createGatewayTester({
          ...configure(),
          plugins: () => [
            useHmacSignatureValidation({
              secret: 'topSecret',
            }),
          ],
        });

        await expect(
          gateway.execute({
            query: exampleQuery,
          }),
        ).resolves.toEqual({
          errors: [
            expect.objectContaining({
              message:
                'Missing HMAC signature: extension hmac-signature not found in request.',
            }),
          ],
        });

        await expect(
          gateway.execute({
            query: exampleQuery,
            extensions: {
              'hmac-signature': 'invalid',
            },
          }),
        ).resolves.toEqual({
          errors: [
            expect.objectContaining({
              message:
                'Invalid HMAC signature: extension hmac-signature does not match the body content.',
            }),
          ],
        });
      });

      test('should build a valid hmac and validate it correctly in a Yoga setup', async () => {
        const sharedSecret = 'topSecret';
        await using gateway = createGatewayTester({
          ...configure({
            plugins: [
              useHmacSignatureValidation({
                secret: sharedSecret,
              }),
            ],
          }),
          hmacSignature: {
            secret: sharedSecret,
          },
          plugins: () => [
            {
              onSubgraphExecute(payload) {
                payload.executionRequest.extensions ||= {};
                payload.executionRequest.extensions['addedToPayload'] = true;
              },
            } satisfies GatewayPlugin,
          ],
        });

        await expect(
          gateway.execute({
            query: exampleQuery,
          }),
        ).resolves.toMatchInlineSnapshot(`
          {
            "data": {
              "hello": "world",
            },
          }
        `);
      });

      test('should not log the signed payload or the signature', async () => {
        const sharedSecret = 'topSecret';
        const gatewayLogs = new MemoryLogWriter();
        const upstreamLogs = new MemoryLogWriter();
        let signature: string | undefined;
        await using gateway = createGatewayTester({
          ...configure({
            logging: new Logger({ level: 'debug', writers: [upstreamLogs] }),
            plugins: [
              {
                onParams({ params }) {
                  signature ||= params.extensions?.['hmac-signature'];
                },
              },
              useHmacSignatureValidation({ secret: sharedSecret }),
            ],
          }),
          logging: new Logger({ level: 'debug', writers: [gatewayLogs] }),
          hmacSignature: { secret: sharedSecret },
          plugins: () => [
            {
              onSubgraphExecute({ executionRequest, setExecutionRequest }) {
                setExecutionRequest({
                  ...executionRequest,
                  extensions: {
                    ...executionRequest.extensions,
                    jwt: { token: 'very-secret-token', payload: { sub: '1' } },
                  },
                });
              },
            } satisfies GatewayPlugin,
          ],
        });

        await expect(gateway.execute({ query: exampleQuery })).resolves.toEqual(
          { data: { hello: 'world' } },
        );

        // only this plugin's logs, other debug plugins (like fetch debug) log bodies on purpose
        const logs = JSON.stringify(
          [...gatewayLogs.logs, ...upstreamLogs.logs].filter((log) =>
            /hmac/i.test(log.msg || ''),
          ),
        );
        expect(logs).toContain('Produced hmac signature');
        expect(logs).toContain('HMAC signature is valid');
        expect(signature).toBeTruthy();
        expect(logs).not.toContain(signature);
        expect(logs).not.toContain('very-secret-token');
      });

      describe('with forwarded extensions', () => {
        const sharedSecret = 'topSecret';
        // forwards jwt like useJWT does, after the hmac plugin in the plugin order
        const forwardJwtPlugin: GatewayPlugin = {
          onSubgraphExecute({ executionRequest, setExecutionRequest }) {
            setExecutionRequest({
              ...executionRequest,
              extensions: {
                ...executionRequest.extensions,
                jwt: { payload: { sub: '1', scopes: ['read'] } },
              },
            });
          },
        };
        function createGateway(
          tamper?: (params: GraphQLParams) => GraphQLParams,
        ) {
          const upstreamOnParams = vi.fn((() => {}) as Plugin['onParams']);
          const upstreamOnExecute = vi.fn((() => {}) as Plugin['onExecute']);
          const gateway = createGatewayTester({
            ...configure({
              plugins: [
                {
                  onParams({ params, setParams }) {
                    // simulates someone modifying the request on the way to the subgraph
                    if (tamper && params.extensions?.['jwt']) {
                      setParams(tamper(params));
                    }
                  },
                },
                useHmacSignatureValidation({ secret: sharedSecret }),
                { onParams: upstreamOnParams, onExecute: upstreamOnExecute },
              ],
            }),
            // the http executor moves extensions.headers to request headers after signing
            propagateHeaders: {
              fromClientToSubgraphs: () => ({ 'x-propagated': 'yes' }),
            },
            hmacSignature: {
              secret: sharedSecret,
            },
            plugins: () => [forwardJwtPlugin],
          });
          return { gateway, upstreamOnParams, upstreamOnExecute };
        }

        it('should validate untampered request with forwarded jwt', async () => {
          const { gateway, upstreamOnParams } = createGateway();
          await using _ = gateway;

          await expect(
            gateway.execute({ query: exampleQuery }),
          ).resolves.toEqual({ data: { hello: 'world' } });

          expect(upstreamOnParams).toHaveBeenLastCalledWith(
            expect.objectContaining({
              params: expect.objectContaining({
                extensions: {
                  jwt: { payload: { sub: '1', scopes: ['read'] } },
                  'hmac-signature': expect.any(String),
                },
              }),
            }),
          );
        });

        it('should reject tampered jwt extension before execution', async () => {
          const { gateway, upstreamOnExecute } = createGateway((params) => ({
            ...params,
            extensions: {
              ...params.extensions,
              jwt: { payload: { sub: '1', scopes: ['read', 'admin'] } },
            },
          }));
          await using _ = gateway;

          await expect(
            gateway.execute({ query: exampleQuery }),
          ).resolves.toMatchObject({
            errors: [
              expect.objectContaining({
                message: expect.stringContaining(
                  'Invalid HMAC signature: extension hmac-signature does not match the body content.',
                ),
              }),
            ],
          });
          expect(upstreamOnExecute).not.toHaveBeenCalled();
        });

        it('should reject added non-signature extension before execution', async () => {
          const { gateway, upstreamOnExecute } = createGateway((params) => ({
            ...params,
            extensions: { ...params.extensions, other: true },
          }));
          await using _ = gateway;

          await expect(
            gateway.execute({ query: exampleQuery }),
          ).resolves.toMatchObject({
            errors: [
              expect.objectContaining({
                message: expect.stringContaining(
                  'Invalid HMAC signature: extension hmac-signature does not match the body content.',
                ),
              }),
            ],
          });
          expect(upstreamOnExecute).not.toHaveBeenCalled();
        });

        it('should reject added __proto__ extension before execution', async () => {
          const { gateway, upstreamOnExecute } = createGateway((params) => ({
            ...params,
            extensions: {
              ...params.extensions,
              // json parse creates an own __proto__ key, like a parsed request body
              ...JSON.parse('{"__proto__":{"admin":true}}'),
            },
          }));
          await using _ = gateway;

          await expect(
            gateway.execute({ query: exampleQuery }),
          ).resolves.toMatchObject({
            errors: [
              expect.objectContaining({
                message: expect.stringContaining(
                  'Invalid HMAC signature: extension hmac-signature does not match the body content.',
                ),
              }),
            ],
          });
          expect(upstreamOnExecute).not.toHaveBeenCalled();
        });

        describe('with multiple operations', () => {
          const multiOpQuery = stripIgnoredCharacters(/* GraphQL */ `
            query A {
              hello
            }
            query B {
              hello
            }
          `);

          it('should validate untampered operation name', async () => {
            const { gateway } = createGateway();
            await using _ = gateway;

            await expect(
              gateway.execute({ query: multiOpQuery, operationName: 'A' }),
            ).resolves.toEqual({ data: { hello: 'world' } });
          });

          it('should reject tampered operation name before execution', async () => {
            const { gateway, upstreamOnExecute } = createGateway((params) => ({
              ...params,
              operationName: 'B',
            }));
            await using _ = gateway;

            await expect(
              gateway.execute({ query: multiOpQuery, operationName: 'A' }),
            ).resolves.toMatchObject({
              errors: [
                expect.objectContaining({
                  message: expect.stringContaining(
                    'Invalid HMAC signature: extension hmac-signature does not match the body content.',
                  ),
                }),
              ],
            });
            expect(upstreamOnExecute).not.toHaveBeenCalled();
          });
        });

        it('should reject tampered variables before execution', async () => {
          const { gateway, upstreamOnExecute } = createGateway((params) => ({
            ...params,
            variables: { injected: true },
          }));
          await using _ = gateway;

          await expect(
            gateway.execute({ query: exampleQuery }),
          ).resolves.toMatchObject({
            errors: [
              expect.objectContaining({
                message: expect.stringContaining(
                  'Invalid HMAC signature: extension hmac-signature does not match the body content.',
                ),
              }),
            ],
          });
          expect(upstreamOnExecute).not.toHaveBeenCalled();
        });
      });
    });

    function hashSHA256(secret: string, body: string | undefined) {
      if (!body) {
        throw new Error('Body is required');
      }
      return createHmac('sha256', secret).update(body).digest('base64');
    }

    describe('useHmacUpstreamSignature', () => {
      const requestTrackerPlugin = {
        onParams: vi.fn((() => {}) as Plugin['onParams']),
      };
      beforeEach(() => {
        requestTrackerPlugin.onParams.mockClear();
      });

      it('should build valid hmac signature based on the request body even when its modified in other plugins', async () => {
        const secret = 'secret';
        await using gateway = createGatewayTester({
          ...configure({ plugins: [requestTrackerPlugin] }),
          hmacSignature: {
            secret,
          },
          plugins: () => [
            {
              onSubgraphExecute(payload) {
                payload.executionRequest.extensions ||= {};
                payload.executionRequest.extensions['addedToPayload'] = true;
              },
            } satisfies GatewayPlugin,
          ],
        });

        await expect(
          gateway.execute({
            query: exampleQuery,
          }),
        ).resolves.toMatchInlineSnapshot(`
          {
            "data": {
              "hello": "world",
            },
          }
        `);

        expect(requestTrackerPlugin.onParams).toHaveBeenCalledTimes(
          name === 'as proxy' ? 2 : 1,
        );
        const upstreamReqParams =
          requestTrackerPlugin.onParams.mock.calls[
            name === 'as proxy' ? 1 : 0
          ]![0].params;
        const upstreamReqBody = defaultParamsSerializer(upstreamReqParams);
        expect(upstreamReqParams).toEqual({
          extensions: {
            addedToPayload: true,
            'hmac-signature': hashSHA256(secret, upstreamReqBody),
          },
          query: expect.stringContaining('{hello}'),
        });
      });

      it('should include hmac signature based on the request body', async () => {
        const secret = 'secret';
        await using gateway = createGatewayTester({
          ...configure({ plugins: [requestTrackerPlugin] }),
          hmacSignature: {
            secret,
          },
        });

        await expect(
          gateway.execute({
            query: exampleQuery,
          }),
        ).resolves.toMatchInlineSnapshot(`
          {
            "data": {
              "hello": "world",
            },
          }
        `);

        expect(requestTrackerPlugin.onParams).toHaveBeenCalledTimes(
          name === 'as proxy' ? 2 : 1,
        );
        const upstreamReqParams =
          requestTrackerPlugin.onParams.mock.calls[
            name === 'as proxy' ? 1 : 0
          ]![0].params;
        const upstreamReqBody = defaultParamsSerializer(upstreamReqParams);
        expect(upstreamReqParams).toEqual({
          extensions: {
            // addedToPayload: true, not added by other plugin
            'hmac-signature': hashSHA256(secret, upstreamReqBody),
          },
          query: expect.stringContaining('{hello}'),
        });
      });

      it('should allow to customize header name', async () => {
        const secret = 'secret';
        const customExtensionName = 'custom-hmac-signature';
        await using gateway = createGatewayTester({
          ...configure({ plugins: [requestTrackerPlugin] }),
          hmacSignature: {
            secret,
            extensionName: customExtensionName,
          },
        });

        await expect(
          gateway.execute({
            query: exampleQuery,
          }),
        ).resolves.toMatchInlineSnapshot(`
          {
            "data": {
              "hello": "world",
            },
          }
        `);

        expect(requestTrackerPlugin.onParams).toHaveBeenCalledTimes(
          name === 'as proxy' ? 2 : 1,
        );
        const upstreamReqParams =
          requestTrackerPlugin.onParams.mock.calls[
            name === 'as proxy' ? 1 : 0
          ]![0].params;
        const upstreamReqBody = defaultParamsSerializer(
          upstreamReqParams,
          customExtensionName,
        );
        expect(upstreamReqParams).toEqual({
          extensions: {
            [customExtensionName]: hashSHA256(secret, upstreamReqBody),
          },
          query: expect.stringContaining('{hello}'),
        });
      });

      it('should sign each retry attempt without the previous signature', async () => {
        const secret = 'secret';
        // proxy mode also introspects upstream, ignore that
        const isIntrospection = (executionRequest: ExecutionRequest) =>
          print(executionRequest.document).includes('__schema');
        const serializedExtensions: unknown[] = [];
        let attempts = 0;
        await using gateway = createGatewayTester({
          ...configure({
            plugins: [
              requestTrackerPlugin,
              useHmacSignatureValidation({ secret }),
            ],
          }),
          hmacSignature: {
            secret,
            serializeExecutionRequest(executionRequest) {
              if (!isIntrospection(executionRequest)) {
                serializedExtensions.push({ ...executionRequest.extensions });
              }
              return defaultExecutionRequestSerializer(executionRequest)!;
            },
          },
          upstreamRetry: {
            maxRetries: 1,
            retryDelay: 0,
            // retry the first attempt only
            shouldRetry: ({ executionRequest }) =>
              !isIntrospection(executionRequest) && attempts++ === 0,
          },
        });

        await expect(
          gateway.execute({
            query: exampleQuery,
          }),
        ).resolves.toEqual({ data: { hello: 'world' } });

        expect(attempts).toBe(2);
        expect(serializedExtensions).toEqual([{}, {}]);
        const upstreamReqParams =
          requestTrackerPlugin.onParams.mock.calls.at(-1)![0].params;
        expect(upstreamReqParams.extensions).toEqual({
          'hmac-signature': hashSHA256(
            secret,
            defaultParamsSerializer(upstreamReqParams),
          ),
        });
      });

      it('should allow to filter upstream calls', async () => {
        const secret = 'secret';
        await using gateway = createGatewayTester({
          ...configure({ plugins: [requestTrackerPlugin] }),
          hmacSignature: {
            secret,
            shouldSign: () => false,
          },
        });

        await expect(
          gateway.execute({
            query: exampleQuery,
          }),
        ).resolves.toMatchInlineSnapshot(`
          {
            "data": {
              "hello": "world",
            },
          }
        `);

        expect(requestTrackerPlugin.onParams).toHaveBeenCalledTimes(
          name === 'as proxy' ? 2 : 1,
        );
        const upstreamReqParams =
          requestTrackerPlugin.onParams.mock.calls[
            name === 'as proxy' ? 1 : 0
          ]![0].params;
        expect(upstreamReqParams).toEqual({
          query: expect.stringContaining('{hello}'),
        });
      });
    });
  });
}

describe('default serializers', () => {
  const extensionName = 'hmac-signature';
  const executionRequest = {
    document: parse(/* GraphQL */ `
      subscription A {
        hello
      }
      subscription B {
        hello
      }
    `),
    operationName: 'A',
    variables: { foo: 'bar' },
    extensions: {
      jwt: { payload: { sub: '1' }, token: 'x.y.z' },
      headers: { 'x-propagated': 'yes' },
    },
  };
  // what the transports send over the wire after signing, mirrors their serialization
  function toWire(
    extensions: Record<string, unknown> = executionRequest.extensions,
  ): GraphQLParams {
    return JSON.parse(
      JSON.stringify(
        serializeExecutionRequest({
          executionRequest: {
            ...executionRequest,
            extensions: { ...extensions, [extensionName]: 'signature' },
          },
        }),
      ),
    );
  }
  const signed = defaultExecutionRequestSerializer(executionRequest);

  it('should agree for http payload without headers', () => {
    const { headers: _, ...extensions } = executionRequest.extensions;
    expect(defaultParamsSerializer(toWire(extensions))).toBe(signed);
  });

  it('should agree for ws payload with headers', () => {
    expect(defaultParamsSerializer(toWire())).toBe(signed);
  });

  it('should agree for http-callback payload with subscription', () => {
    expect(
      defaultParamsSerializer(
        toWire({
          ...executionRequest.extensions,
          subscription: {
            callbackUrl: 'http://localhost:4000/callback/1',
            subscriptionId: '1',
            verifier: 'v',
            heartbeatIntervalMs: 5000,
          },
        }),
      ),
    ).toBe(signed);
  });

  it('should agree for apq payload with persisted query', () => {
    expect(
      defaultParamsSerializer(
        toWire({
          ...executionRequest.extensions,
          persistedQuery: { version: 1, sha256Hash: 'hash' },
        }),
      ),
    ).toBe(signed);
  });

  it('should sign transport extension names when they hold something else', () => {
    for (const name of ['persistedQuery', 'headers', 'subscription']) {
      expect(
        defaultParamsSerializer(
          toWire({
            ...executionRequest.extensions,
            [name]: { payload: { sub: '2' }, token: 'x.y.z' },
          }),
        ),
      ).not.toBe(signed);
    }
  });

  it('should treat missing, null and empty operation name the same', () => {
    const { operationName: _, ...withoutOperationName } = executionRequest;
    const params = toWire();
    const expected = defaultExecutionRequestSerializer(withoutOperationName);
    expect(
      defaultParamsSerializer({ ...params, operationName: undefined }),
    ).toBe(expected);
    expect(
      defaultParamsSerializer({ ...params, operationName: null as any }),
    ).toBe(expected);
    expect(defaultParamsSerializer({ ...params, operationName: '' })).toBe(
      expected,
    );
  });
});
