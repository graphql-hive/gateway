import { defineConfig } from '@graphql-hive/gateway';
import connect from '@graphql-mesh/transport-connect';

export const gatewayConfig = defineConfig({
  transports: {
    connect,
    http: import('@graphql-mesh/transport-http'),
  },
});
