import { abortSignalAny } from '@graphql-hive/signal';
import { UpstreamErrorExtensions } from '@graphql-mesh/transport-common';
import { getHeadersObj } from '@graphql-mesh/utils';
import { ExecutionRequest, isAsyncIterable } from '@graphql-tools/utils';
import { isPromise } from '@whatwg-node/promise-helpers';
import { GraphQLError } from 'graphql';
import { GatewayPlugin } from '../types';

export interface TimeoutFactoryPayload {
  subgraphName?: string;
  executionRequest?: ExecutionRequest;
}

export type UpstreamTimeoutPluginOptions =
  number | ((payload: TimeoutFactoryPayload) => number | undefined);

export function useUpstreamTimeout<TContext extends Record<string, any>>(
  opts: UpstreamTimeoutPluginOptions,
): GatewayPlugin<TContext> {
  const timeoutFactory = typeof opts === 'function' ? opts : () => opts;
  const timeoutSignalsByExecutionRequest = new WeakMap<
    ExecutionRequest,
    AbortSignal
  >();
  const errorExtensionsByExecRequest = new WeakMap<
    ExecutionRequest,
    UpstreamErrorExtensions
  >();
  return {
    onSubgraphExecute({
      subgraphName,
      executionRequest,
      executor,
      setExecutor,
    }) {
      const timeout = timeoutFactory({ subgraphName, executionRequest });
      if (timeout) {
        setExecutor(function timeoutExecutor(
          executionRequest: ExecutionRequest,
        ) {
          let timeoutSignal =
            timeoutSignalsByExecutionRequest.get(executionRequest);
          let timer: ReturnType<typeof setTimeout> | undefined;
          if (!timeoutSignal) {
            // a clearable timer instead of AbortSignal.timeout because node keeps timeout signals
            // with abort listeners (like the ones from abortSignalAny) alive until they fire, which
            // would retain everything around the request for the whole timeout even after it's done
            const timeoutCtrl = new AbortController();
            timer = setTimeout(
              () =>
                timeoutCtrl.abort(
                  new DOMException(
                    'The operation was aborted due to timeout',
                    'TimeoutError',
                  ),
                ),
              timeout,
            );
            // dont keep the process alive just for the timeout, same as AbortSignal.timeout
            (timer as { unref?(): void }).unref?.();
            timeoutSignal = timeoutCtrl.signal;
            timeoutSignalsByExecutionRequest.set(
              executionRequest,
              timeoutSignal,
            );
          }
          let streaming = false;
          const timeoutDeferred =
            Promise.withResolvers<Awaited<ReturnType<typeof executor>>>();
          function rejectDeferred() {
            timeoutDeferred.reject(timeoutSignal?.reason);
          }
          timeoutSignal.addEventListener('abort', rejectDeferred, {
            once: true,
          });
          function settle() {
            // streams keep the timer so the timeout can still cut them off, everything
            // else is settled here and the timer would only hold on to the request
            if (!streaming) {
              clearTimeout(timer);
            }
            timeoutDeferred.resolve(undefined as any);
            timeoutSignal!.removeEventListener('abort', rejectDeferred);
            // Remove from the map after used so we don't see it again
            errorExtensionsByExecRequest.delete(executionRequest);
            timeoutSignalsByExecutionRequest.delete(executionRequest);
          }
          const signals: AbortSignal[] = [];
          signals.push(timeoutSignal);
          if (executionRequest.signal) {
            signals.push(executionRequest.signal);
          }
          // we want to create a new executionrequest and not mutate the existing one becaus, when using
          // this with useUpstreamRetry, the same executionRequest will be used for each retry and we need
          // to timeoutSignalsByExecutionRequest.set(...) again above
          const res$ = executor({
            ...executionRequest,
            signal: abortSignalAny(signals),
          });
          if (!isPromise(res$)) {
            // a synchronous result (like the one an already aborted request gets) never races the
            // timeout, so settle now; otherwise the timer later rejects a deferred nobody handles
            streaming = isAsyncIterable(res$);
            settle();
            return res$;
          }
          return Promise.race([timeoutDeferred.promise, res$])
            .then((result) => {
              if (isAsyncIterable(result)) {
                streaming = true;
                return {
                  [Symbol.asyncIterator]() {
                    const iterator = result[Symbol.asyncIterator]();
                    if (iterator.return) {
                      timeoutSignal.addEventListener(
                        'abort',
                        () => {
                          iterator.return?.(timeoutSignal.reason);
                        },
                        {
                          once: true,
                        },
                      );
                    }
                    return iterator;
                  },
                };
              }
              return result;
            })
            .catch((e) => {
              if (e === timeoutSignal.reason) {
                const upstreamErrorExtensions =
                  errorExtensionsByExecRequest.get(executionRequest);
                throw new GraphQLError(e.message, {
                  // the original error makes the default error masking hide upstream details from clients
                  originalError: e,
                  extensions: {
                    ...upstreamErrorExtensions,
                    code: 'GATEWAY_TIMEOUT',
                    http: {
                      status: 504,
                    },
                  },
                });
              }
              throw e;
            })
            .finally(settle);
        });
      }
      return undefined;
    },
    onFetch({ url, executionRequest, options, setOptions }) {
      const subgraphName = executionRequest?.subgraphName;
      if (
        !executionRequest ||
        !timeoutSignalsByExecutionRequest.has(executionRequest)
      ) {
        const timeout = timeoutFactory({ subgraphName, executionRequest });
        if (timeout) {
          let timeoutSignal: AbortSignal | undefined;
          if (executionRequest) {
            timeoutSignal =
              timeoutSignalsByExecutionRequest.get(executionRequest);
            if (!timeoutSignal) {
              timeoutSignal = AbortSignal.timeout(timeout);
              timeoutSignalsByExecutionRequest.set(
                executionRequest,
                timeoutSignal,
              );
            }
          } else {
            timeoutSignal = AbortSignal.timeout(timeout);
          }
          const signals: AbortSignal[] = [];
          signals.push(timeoutSignal);
          if (options.signal) {
            signals.push(options.signal);
          }
          setOptions({
            ...options,
            signal: abortSignalAny(signals),
          });
        }
      }
      if (executionRequest) {
        const upstreamErrorExtensions: UpstreamErrorExtensions = {
          serviceName: subgraphName,
          request: {
            url,
            method: options.method,
            body: options.body,
          },
        };
        errorExtensionsByExecRequest.set(
          executionRequest,
          upstreamErrorExtensions,
        );
        return function onFetchDone({ response }) {
          timeoutSignalsByExecutionRequest.delete(executionRequest);
          upstreamErrorExtensions.response = {
            status: response.status,
            statusText: response.statusText,
            headers: getHeadersObj(response.headers),
          };
        };
      }
      return undefined;
    },
  };
}
