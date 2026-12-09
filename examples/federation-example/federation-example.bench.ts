import { ApolloGateway } from '@apollo/gateway';
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { createExampleSetup, createTenv } from '@internal/e2e';
import { benchConfig } from '@internal/testing';
import { fetch } from '@whatwg-node/fetch';
import { expect, test } from 'vitest';

test('Gateway', async ({ bench, onTestFinished }) => {
  const { gateway, fs } = createTenv(__dirname);
  const example = createExampleSetup(__dirname);
  const supergraph = await example.supergraph();
  const supergraphSdl = await fs.read(supergraph);

  const apolloGw = new ApolloServer({
    gateway: new ApolloGateway({ supergraphSdl }),
  });
  const { url } = await startStandaloneServer(apolloGw, {
    listen: { port: 0 },
  });
  onTestFinished(() => apolloGw.stop());

  const apolloBench = bench('Apollo Gateway', async () => {
    const res = await fetch(`${url}/graphql`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: example.query }),
    });
    expect(await res.json()).toEqual({ data: expect.any(Object) });
  });

  // set entity reuse in the config for just the opt-in gateway process
  const reuseConfig = await fs.tempfile(
    'gateway.config.mjs',
    'export const gatewayConfig = { entityReuse: true };',
  );
  const env = { NODE_ENV: 'production', JIT: 'true' };
  const gateways = {
    'Hive Gateway': await gateway({
      supergraph,
      args: ['--jit'],
      env: { ...env, HIVE_ROUTER_RUNTIME: 0 },
    }),
    'Hive Gateway With Hive Router Runtime': await gateway({
      supergraph,
      args: ['--jit'],
      env: { ...env, HIVE_ROUTER_RUNTIME: 1 },
    }),
    'Hive Gateway With Hive Router Runtime and Entity Reuse': await gateway({
      supergraph,
      args: ['--jit', '--config-path', reuseConfig],
      env: { ...env, HIVE_ROUTER_RUNTIME: 1 },
    }),
  };
  const hiveBenches = Object.entries(gateways).map(([name, gw]) =>
    bench(name, async () => {
      const res = await gw.execute({ query: example.query });
      expect(res).toEqual(example.result);
    }),
  );

  await bench.compare(apolloBench, ...hiveBenches, benchConfig);
});
