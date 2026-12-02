# Hive Router runtime benchmark

Load tests the gateway on the Hive Router runtime (`@graphql-hive/router-runtime`) with the
subgraphs and operation of Hive Router's own benchmark, and checks that it answers like it should.

## What it needs

- [k6](https://k6.io), or its path in `K6`
- The benchmark subgraphs of [Hive Router](https://github.com/graphql-hive/router), listening on
  port 4200. Build them with `cargo build --release -p subgraphs` in that repository and put the
  binary at `./subgraphs` in this one, or its path in `SUBGRAPHS_BIN`.

## Running

```sh
node bench/router-runtime/run.mjs
node bench/router-runtime/run.mjs --scenarios dedup,no-dedup --runs 3 --duration 60s
```

For every scenario and run it starts the gateway from source, checks its responses (see below),
warms it up, load tests it with `--vus` virtual users for `--duration`, and reports:

| column                          |                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------ |
| `req/s`, `p50/p90/p99 ms`       | from k6                                                                              |
| `CPU µs/req`                    | the gateway's CPU time over the load test, per request, of every process when forked |
| `GC µs/req`, `GCs/1k req`       | the gateway's GC pauses, per request                                                 |
| `heap MB (avg)`, `RSS MB (max)` | sampled every 250ms during the load test                                             |

On a busy machine requests per second and latency move a lot, the CPU and GC time per request a lot
less. Compare runs made back to back.

## Scenarios

| scenario                      |                                                                                                                                                                                                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dedup`                       | the defaults. Every virtual user sends the same operation, so most subgraph requests are in flight at the same time as identical ones and are sent once, their responses shared                                                                   |
| `no-dedup`                    | every request sends its own subgraph requests, so parsing and merging their responses is paid per request, like with traffic that rarely repeats an operation at the same time                                                                    |
| `whatwg-dedup`                | `dedup` with `@whatwg-node/fetch` for subgraph requests, the gateway's fetch before undici's                                                                                                                                                      |
| `whatwg-no-dedup`             | both                                                                                                                                                                                                                                              |
| `entity-reuse`                | `entityReuse` given to the router runtime's handler, which copies entities already in the response instead of fetching them again. It needs a `@graphql-hive/router-query-planner` that emits `entityReuse`, with others it's the same as `dedup` |
| `entity-reuse-no-dedup`       | both                                                                                                                                                                                                                                              |
| `quiet-no-dedup`              | `no-dedup` logging only errors, Yoga logs every request at info otherwise                                                                                                                                                                         |
| `tuned-no-dedup`              | `quiet-no-dedup` with a 64 MB young generation, `--max-semi-space-size=64`                                                                                                                                                                        |
| `tuned-reuse-no-dedup`        | `tuned-no-dedup` and `entity-reuse`                                                                                                                                                                                                               |
| `whatwg-tuned-no-dedup`       | `tuned-no-dedup` with `@whatwg-node/fetch`                                                                                                                                                                                                        |
| `whatwg-tuned-reuse-no-dedup` | `tuned-reuse-no-dedup` with `@whatwg-node/fetch`                                                                                                                                                                                                  |

A scenario's config can't set Node's own flags, a `configs/<scenario>.node-args` file next to it
has them. `--fork <n>` runs the gateway with that many workers, and `--new-connections` has k6
open a new connection for every request instead of keeping them alive, which is what the
primary's accepting of connections costs.

To compare with another checkout of the repo, like `origin/main`, give it with `--other` and prefix
the scenarios to run there with `other:`. It runs that checkout's gateway with this checkout's
configs and dependencies, link them into it:

```sh
git worktree add --detach ../gateway-main origin/main
ln -s "$PWD/node_modules" ../gateway-main/node_modules
ln -s "$PWD/packages/gateway/node_modules" ../gateway-main/packages/gateway/node_modules
node bench/router-runtime/run.mjs --other ../gateway-main --scenarios other:dedup,dedup
```

## Checking the responses

`diff.mjs` sends the operations in `operations/` and compares the responses with the ones recorded
in `expected/`. The runner does it before every load test, a gateway that answers differently isn't
worth measuring. It's also how a change to how the runtime stores, merges or writes data is checked.

```sh
node bench/router-runtime/diff.mjs check http://localhost:4000/graphql
node bench/router-runtime/diff.mjs record http://localhost:4000/graphql
```

The recorded responses are the same with the gateway's default executor, and `expected/bench.json`
is Hive Router's `bench/expected_response.json`.
