import type { MeshFetchRequestInit } from '@graphql-mesh/types';
import {
  getNodeAutoInstrumentations,
  getResourceDetectors,
} from '@opentelemetry/auto-instrumentations-node';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { NodeSDK } from '@opentelemetry/sdk-node';
import {
  BatchSpanProcessor,
  SimpleSpanProcessor,
} from '@opentelemetry/sdk-trace';

/**
 * Start NodeSDK / openTelemetrySetup BEFORE importing `@graphql-hive/gateway`.
 * Static imports of the gateway package pull `@graphql-tools/executor-graphql-ws`
 * (and the rest of the transport graph) first; with gqlws 4.0.1+ that no longer
 * preloads `ws`/`http`, so instrumentation-http must be registered first for
 * correct client span parenting (see Mesh #9941).
 */
if (process.env['DISABLE_OPENTELEMETRY_SETUP'] !== '1') {
  const { OTLPTraceExporter } =
    process.env['OTLP_EXPORTER_TYPE'] === 'http'
      ? await import(`@opentelemetry/exporter-trace-otlp-http`)
      : await import(`@opentelemetry/exporter-trace-otlp-grpc`);

  const exporter = new OTLPTraceExporter({
    url: process.env['OTLP_EXPORTER_URL'],
  });

  const resource = resourceFromAttributes({
    'custom.resource': 'custom value',
  });

  // The NodeSDK only actually work in Node. For other envs, it's better to use our own configurator
  if (
    typeof process !== 'undefined' &&
    process.versions &&
    process.versions.node &&
    typeof Bun === 'undefined' // Bun also has process.versions.node
  ) {
    const sdk = new NodeSDK({
      spanProcessors: [
        // In memtests, use BatchSpanProcessor to avoid false-positive memory leak detection.
        // SimpleSpanProcessor triggers a separate async export for every span, which under high
        // load (100 VUs) accumulates many in-flight export requests whose closures retain span
        // Object references that outlive the calmdown phase's GC sweep.
        // BatchSpanProcessor collects spans into batches before exporting, so far fewer
        // in-flight requests exist at any given time and their lifecycle is well-defined.
        // For regular e2e tests, SimpleSpanProcessor is still preferred for faster span visibility.
        process.env['MEMTEST']
          ? new BatchSpanProcessor({ exporter })
          : new SimpleSpanProcessor({ exporter }),
      ],
      resource,
      // In memtests, disable auto-instrumentations entirely to prevent the OTLP exporter's own
      // gRPC/HTTP calls from being auto-instrumented. Without this, every batch export creates
      // "meta-spans" that are queued, exported (creating more "meta-meta-spans"), and so on.
      // This feedback loop causes Object instances from gRPC call state to accumulate across
      // calmdown phases faster than they are freed, producing false-positive leak detections.
      instrumentations: process.env['MEMTEST']
        ? []
        : getNodeAutoInstrumentations(),
      resourceDetectors: process.env['MEMTEST'] ? [] : getResourceDetectors(),
    });

    sdk.start();
    ['SIGTERM', 'SIGINT'].forEach((sig) =>
      process.on(sig, () => sdk.shutdown()),
    );
  } else {
    const { openTelemetrySetup } =
      await import('@graphql-hive/gateway/opentelemetry/setup');
    openTelemetrySetup({
      contextManager: new AsyncLocalStorageContextManager(),
      resource,
      traces: {
        exporter,
        // Disable batching to speedup tests
        batching: false,
      },
    });
  }
}

const { defineConfig } = await import('@graphql-hive/gateway');
const { trace } = await import('@graphql-hive/gateway/opentelemetry/api');
type GatewayPlugin = import('@graphql-hive/gateway').GatewayPlugin;

// The following plugin is used to trace the fetch calls made by Mesh.
const useOnFetchTracer = (): GatewayPlugin => {
  const upstreamCallHeaders: Array<{
    url: string;
    headers: MeshFetchRequestInit['headers'];
  }> = [];

  return {
    onFetch({ url, options }) {
      upstreamCallHeaders.push({ url, headers: options.headers });
    },
    onRequest({ request, url, endResponse, fetchAPI }) {
      if (url.pathname === '/upstream-fetch' && request.method === 'GET') {
        endResponse(fetchAPI.Response.json(upstreamCallHeaders));
        return;
      }
    },
  };
};

export const gatewayConfig = defineConfig({
  openTelemetry: {
    traces: true,
  },
  plugins: () => [
    {
      onExecute() {
        trace.getActiveSpan()?.setAttribute('custom.attribute', 'custom value');
      },
    },
    ...(process.env['MEMTEST']
      ? [
          // disable the plugin in memtests because the upstreamCallHeaders will grew forever reporting a false positive leak
        ]
      : [useOnFetchTracer()]),
  ],
});
