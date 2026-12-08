import {
  defineConfig,
  type GatewayPlugin,
  type HTTPCallbackTransportOptions,
  type WSTransportOptions,
} from '@graphql-hive/gateway';

export const gatewayConfig = defineConfig({
  webhooks: true,
  plugins: (): GatewayPlugin[] => [
    {
      onContextBuilding({ context, extendContext }) {
        extendContext({
          productsToken:
            context.connectionParams?.['authorization'] ??
            context.headers['authorization'],
        });
      },
    },
  ],
  transportEntries: {
    products: {
      options: {
        subscriptions: {
          kind: 'ws',
          location: '/subscriptions',
          options: {
            connectionParams: {
              token: '{context.productsToken}',
            },
          } satisfies WSTransportOptions,
        },
      },
    },
    reviews: {
      options: {
        subscriptions: {
          kind: 'http-callback',
          options: {
            public_url: process.env['PUBLIC_URL'],
          } satisfies HTTPCallbackTransportOptions,
        },
      },
    },
  },
});
