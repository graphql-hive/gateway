import { buildSubgraphSchema } from '@apollo/subgraph';
import { createInlineSigningKeyProvider, useJWT } from '@graphql-hive/gateway';
import { getGraphQLWSOptions } from '@graphql-hive/gateway-runtime';
import { createGatewayTester } from '@graphql-hive/gateway-testing';
import aws4, { type Request as AWS4Request } from 'aws4';
import { GraphQLError, parse } from 'graphql';
import { describe, expect, it } from 'vitest';
import { useAWSSigv4 } from '../src';

describe('AWS Sigv4 Incoming requests', () => {
  let mutationCalls = 0;
  const credentials = {
    accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
    secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
  };
  const expiredError = new GraphQLError('Signature has expired', {
    extensions: { http: { status: 403 }, code: 'EXPIRED' },
  });

  function signExpired(request: AWS4Request) {
    return aws4.sign(
      {
        ...request,
        host: 'localhost:4000',
        path: '/',
        service: 's3',
        region: 'eu-central-1',
        headers: {
          ...request.headers,
          'X-Amz-Date': '20151229T000000Z',
          'X-Amz-Expires': '1',
        },
      },
      credentials,
    ).headers as Record<string, string>;
  }
  const subgraphSchema = buildSubgraphSchema([
    {
      typeDefs: parse(/* GraphQL */ `
        type Query {
          hello: String
        }

        type Mutation {
          flip: String
        }
      `),
      resolvers: {
        Query: {
          hello: () => 'world',
        },
        Mutation: {
          flip: () => {
            mutationCalls++;
            return 'mutated';
          },
        },
      },
    },
  ]);
  it('validates incoming requests', async () => {
    await using gw = createGatewayTester({
      subgraphs: [
        {
          name: 'subgraph',
          schema: subgraphSchema,
        },
      ],
      landingPage: false,
      graphqlEndpoint: '/',
      plugins: () => [
        useAWSSigv4({
          incoming: {
            secretAccessKey: () => 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
          },
        }),
      ],
    });
    const headers = {
      accept:
        'application/graphql-response+json, application/json, multipart/mixed',
      Date: 'Mon, 29 Dec 2015 00:00:00 GMT',
      'content-type': 'application/json',
      Host: 'sigv4examplegraphqlbucket.s3-eu-central-1.amazonaws.com',
      'Content-Length': '30',
      'X-Amz-Content-Sha256':
        '34c77dc7b593717e0231ac99a16ae3be5ee2e8d652bce6518738a6449dfd2647',
      'X-Amz-Date': '20151229T000000Z',
      Authorization:
        'AWS4-HMAC-SHA256 ' +
        [
          // s3 and eu-central-1 extracted from the URL
          'Credential=AKIAIOSFODNN7EXAMPLE/20151229/eu-central-1/s3/aws4_request',
          'SignedHeaders=accept;content-length;content-type;date;host;x-amz-content-sha256;x-amz-date',
          'Signature=80917aae9a6fcd148c4db418f37bcdc303143dba565be0c0c37bff19710a6f23',
        ].join(', '),
    };
    const response = await gw.fetch(
      'http://sigv4examplegraphqlbucket.s3-eu-central-1.amazonaws.com',
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          query: '{__typename hello}',
        }),
      },
    );
    const result = await response.json();
    expect(result).toEqual({ data: { __typename: 'Query', hello: 'world' } });

    mutationCalls = 0;
    const tamperedResponse = await gw.fetch(
      'http://sigv4examplegraphqlbucket.s3-eu-central-1.amazonaws.com',
      {
        method: 'POST',
        headers,
        body: JSON.stringify({ query: 'mutation { flip } ' }),
      },
    );
    expect(tamperedResponse.status).toBe(401);
    expect(mutationCalls).toBe(0);
  });
  it('rejects a tampered body when content-length is not signed', async () => {
    await using gw = createGatewayTester({
      subgraphs: [
        {
          name: 'subgraph',
          schema: subgraphSchema,
        },
      ],
      landingPage: false,
      graphqlEndpoint: '/',
      plugins: () => [
        useAWSSigv4({
          incoming: {
            secretAccessKey: () => 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
          },
        }),
      ],
    });

    mutationCalls = 0;
    const response = await gw.fetch(
      'http://sigv4examplegraphqlbucket.s3-eu-central-1.amazonaws.com',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          Host: 'sigv4examplegraphqlbucket.s3-eu-central-1.amazonaws.com',
          'X-Amz-Content-Sha256':
            '34c77dc7b593717e0231ac99a16ae3be5ee2e8d652bce6518738a6449dfd2647',
          'X-Amz-Date': '20151229T000000Z',
          Authorization:
            'AWS4-HMAC-SHA256 ' +
            [
              'Credential=AKIAIOSFODNN7EXAMPLE/20151229/eu-central-1/s3/aws4_request',
              'SignedHeaders=content-type;host;x-amz-content-sha256;x-amz-date',
              'Signature=d6bf13baa676d5257b59a05134106d37f2db86d6517e3f7fbed26c7d3eae98d8',
            ].join(', '),
        },
        body: JSON.stringify({ query: 'mutation { flip }' }),
      },
    );

    expect(response.status).toBe(401);
    expect(mutationCalls).toBe(0);
  });
  it.each([
    { name: 'the default callback' },
    { name: 'a synchronous callback', callback: () => {} },
    { name: 'an asynchronous callback', callback: async () => {} },
    {
      name: 'a callback that throws',
      callback: () => {
        throw expiredError;
      },
      error: expiredError,
    },
    {
      name: 'a callback that rejects',
      callback: async () => {
        throw expiredError;
      },
      error: expiredError,
    },
  ])('rejects expired requests with $name', async ({ callback, error }) => {
    let callbackCalls = 0;
    const onExpired =
      callback &&
      (() => {
        callbackCalls++;
        return callback();
      });
    await using gw = createGatewayTester({
      subgraphs: [{ name: 'subgraph', schema: subgraphSchema }],
      landingPage: false,
      graphqlEndpoint: '/',
      plugins: () => [
        useAWSSigv4({
          incoming: {
            secretAccessKey: () => credentials.secretAccessKey,
            ...(onExpired && { onExpired }),
          },
        }),
      ],
    });

    mutationCalls = 0;
    const body = JSON.stringify({ query: 'mutation { flip }' });
    const response = await gw.fetch('http://localhost:4000/', {
      method: 'POST',
      headers: signExpired({
        method: 'POST',
        headers: {
          accept: 'application/graphql-response+json',
          'content-type': 'application/json',
        },
        body,
      }),
      body,
    });

    expect(response.status).toBe(error ? 403 : 401);
    expect(await response.json()).toEqual({
      errors: [
        {
          message: error?.message ?? 'Request is expired',
          extensions: { code: error?.extensions['code'] ?? 'UNAUTHORIZED' },
        },
      ],
    });
    expect(mutationCalls).toBe(0);
    expect(callbackCalls).toBe(callback ? 1 : 0);
  });
  it.each([
    {
      name: 'onMissingHeaders',
      option: 'onMissingHeaders',
      message: 'Required headers are missing',
      secret: credentials.secretAccessKey,
      signedBody: undefined,
    },
    {
      name: 'onSignatureMismatch',
      option: 'onSignatureMismatch',
      message: 'The signature does not match',
      secret: 'wrong',
      signedBody: undefined,
    },
    {
      name: 'onSignatureMismatch with a different body',
      option: 'onSignatureMismatch',
      message: 'The signature does not match',
      secret: credentials.secretAccessKey,
      signedBody: JSON.stringify({ query: '{ hello }' }),
    },
  ] as const)(
    'rejects requests when $name callback returns',
    async ({ option, message, secret, signedBody }) => {
      let callbackCalls = 0;
      await using gw = createGatewayTester({
        subgraphs: [{ name: 'subgraph', schema: subgraphSchema }],
        landingPage: false,
        graphqlEndpoint: '/',
        plugins: () => [
          useAWSSigv4({
            incoming: {
              secretAccessKey: () => secret,
              [option]: async () => {
                callbackCalls++;
              },
            },
          }),
        ],
      });

      mutationCalls = 0;
      const body = JSON.stringify({ query: 'mutation { flip }' });
      const baseHeaders = {
        accept: 'application/graphql-response+json',
        'content-type': 'application/json',
      };
      const headers =
        option === 'onMissingHeaders'
          ? baseHeaders
          : (aws4.sign(
              {
                method: 'POST',
                host: 'localhost:4000',
                path: '/',
                service: 's3',
                region: 'eu-central-1',
                headers: baseHeaders,
                body: signedBody ?? body,
              },
              credentials,
            ).headers as Record<string, string>);
      const response = await gw.fetch('http://localhost:4000/', {
        method: 'POST',
        headers,
        body,
      });

      expect(response.status).toBe(401);
      expect(await response.json()).toEqual({
        errors: [{ message, extensions: { code: 'UNAUTHORIZED' } }],
      });
      expect(mutationCalls).toBe(0);
      expect(callbackCalls).toBe(1);
    },
  );
  it('validates operations over websockets', async () => {
    await using gw = createGatewayTester({
      subgraphs: [
        {
          name: 'subgraph',
          schema: subgraphSchema,
        },
      ],
      landingPage: false,
      graphqlEndpoint: '/',
      plugins: () => [
        useAWSSigv4({
          incoming: {
            secretAccessKey: () => credentials.secretAccessKey,
            onExpired: () => {},
          },
        }),
      ],
    });

    // the gateway loads the schema in onRequestParse, which websockets skip
    await gw.runtime.getSchema();

    // websocket operations skip onRequestParse and go through getResultForParams,
    // so we drive the same graphql-ws hooks the servers use with the upgrade request
    async function executeOverWS(headers: Record<string, string>) {
      const wsOptions = getGraphQLWSOptions(gw.runtime, () => ({
        request: new Request('http://localhost:4000/', { headers }),
      }));
      const args = await wsOptions.onSubscribe!(
        { connectionParams: {} } as any,
        '1',
        { query: '{ hello }' },
      );
      return wsOptions.execute!(args as any);
    }
    const upgradeHeaders = {
      connection: 'Upgrade',
      upgrade: 'websocket',
      'sec-websocket-protocol': 'graphql-transport-ws',
    };

    await expect(executeOverWS(upgradeHeaders)).rejects.toThrow(
      'Required headers are missing',
    );

    await expect(
      executeOverWS(signExpired({ method: 'GET', headers: upgradeHeaders })),
    ).rejects.toMatchObject({
      message: 'Request is expired',
      extensions: { http: { status: 401 }, code: 'UNAUTHORIZED' },
    });

    const signed = aws4.sign(
      {
        host: 'localhost:4000',
        path: '/',
        method: 'GET',
        service: 's3',
        region: 'eu-central-1',
        headers: { ...upgradeHeaders },
      },
      credentials,
    );
    await expect(
      executeOverWS(signed.headers as Record<string, string>),
    ).resolves.toEqual({ data: { hello: 'world' } });
  });
  it('works with JWT', async () => {
    const JWT_SECRET = 'a-string-secret-at-least-256-bits-long';
    await using gw = createGatewayTester({
      subgraphs: [
        {
          name: 'subgraph',
          schema: subgraphSchema,
        },
      ],
      landingPage: false,
      graphqlEndpoint: '/',
      plugins: () => [
        useJWT({
          signingKeyProviders: [createInlineSigningKeyProvider(JWT_SECRET)],
          reject: {
            invalidToken: false,
            missingToken: false,
          },
        }),
        useAWSSigv4({
          incoming: {
            enabled: (request, context) =>
              !('jwt' in context) &&
              !request.headers.get('authorization')?.startsWith('Bearer'),
            secretAccessKey: () => 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
          },
        }),
      ],
    });

    const sigv4res = await gw.fetch(
      'http://sigv4examplegraphqlbucket.s3-eu-central-1.amazonaws.com',
      {
        method: 'POST',
        headers: {
          accept:
            'application/graphql-response+json, application/json, multipart/mixed',
          Date: 'Mon, 29 Dec 2015 00:00:00 GMT',
          'content-type': 'application/json',
          Host: 'sigv4examplegraphqlbucket.s3-eu-central-1.amazonaws.com',
          'Content-Length': '30',
          'X-Amz-Content-Sha256':
            '34c77dc7b593717e0231ac99a16ae3be5ee2e8d652bce6518738a6449dfd2647',
          'X-Amz-Date': '20151229T000000Z',
          Authorization:
            'AWS4-HMAC-SHA256 ' +
            [
              // s3 and eu-central-1 extracted from the URL
              'Credential=AKIAIOSFODNN7EXAMPLE/20151229/eu-central-1/s3/aws4_request',
              'SignedHeaders=accept;content-length;content-type;date;host;x-amz-content-sha256;x-amz-date',
              'Signature=80917aae9a6fcd148c4db418f37bcdc303143dba565be0c0c37bff19710a6f23',
            ].join(', '),
        },
        body: JSON.stringify({
          query: '{__typename hello}',
        }),
      },
    );
    const sigv4result = await sigv4res.json();
    expect(sigv4result).toEqual({
      data: { __typename: 'Query', hello: 'world' },
    });
    const jwtToken =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0.KMUFsIDTnFmyG3nMiGM6H9FNFUROf3wh7SmqJp-QV30';
    const jwtres = await gw.fetch('http://localhost:4000', {
      method: 'POST',
      headers: {
        accept:
          'application/graphql-response+json, application/json, multipart/mixed',
        'content-type': 'application/json',
        Authorization: `Bearer ${jwtToken}`,
      },
      body: JSON.stringify({
        query: '{__typename hello}',
      }),
    });
    const jwtresult = await jwtres.json();
    expect(jwtresult).toEqual({
      data: { __typename: 'Query', hello: 'world' },
    });
    const failedres = await gw.fetch('http://localhost:4000', {
      method: 'POST',
      headers: {
        accept:
          'application/graphql-response+json, application/json, multipart/mixed',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        query: '{__typename hello}',
      }),
    });
    expect(failedres.status).toBe(401);
    const failedresult = await failedres.json();
    expect(failedresult).toEqual({
      errors: [
        {
          message: 'Required headers are missing',
          extensions: { code: 'UNAUTHORIZED' },
        },
      ],
    });
  });
});
