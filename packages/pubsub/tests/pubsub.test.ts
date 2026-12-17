import { setTimeout } from 'timers/promises';
import { Container, createTenv } from '@internal/e2e';
import { jetstream, jetstreamManager } from '@nats-io/jetstream';
import { connect as natsConnect } from '@nats-io/transport-node';
import {
  createDeferredPromise,
  fakePromise,
} from '@whatwg-node/promise-helpers';
import { getEnvBool } from '~internal/env';
import Redis from 'ioredis';
import LeakDetector from 'jest-leak-detector';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { MemPubSub } from '../src/mem';
import { NATSPubSub } from '../src/nats';
import { NATSJetStreamPubSub } from '../src/nats-jetstream';
import { PubSub as IPubSub, TopicDataMap } from '../src/pubsub';
import { RedisPubSub } from '../src/redis';

const PubSubCtors = [MemPubSub, RedisPubSub, NATSPubSub, NATSJetStreamPubSub];

for (const PubSub of PubSubCtors) {
  describe.skipIf(
    getEnvBool('LEAK_TEST') &&
      (PubSub === RedisPubSub ||
        PubSub === NATSPubSub ||
        PubSub === NATSJetStreamPubSub),
  )(PubSub.name, () => {
    let redis: Container | null = null;
    let nats: Container | null = null;
    let stream: string | null = null;
    beforeAll(
      async () => {
        switch (PubSub) {
          case RedisPubSub: {
            const { container } = createTenv(__dirname);
            redis = await container({
              name: 'redis',
              image: 'redis:8',
              containerPort: 6379,
              healthcheck: ['CMD-SHELL', 'redis-cli ping'],
              env: {
                // fixes "Failed to configure LOCALE for invalid locale name."
                LANG: '',
                LC_ALL: '',
              },
            });
            return;
          }
          case NATSPubSub:
          case NATSJetStreamPubSub: {
            const { container } = createTenv(__dirname);
            nats = await container({
              name: PubSub === NATSPubSub ? 'nats' : 'nats-jetstream',
              image: 'nats:2.11-alpine', // we want alpine for healtcheck
              containerPort: 4222,
              args: PubSub === NATSJetStreamPubSub ? ['-js', '-m', '8222'] : [],
              healthcheck: [
                'CMD-SHELL',
                'wget --spider http://localhost:8222/healthz',
              ],
            });
            if (PubSub === NATSJetStreamPubSub) {
              const conn = await natsConnect({
                servers: [`0.0.0.0:${nats.port}`],
              });
              stream = `stream_${crypto.randomUUID().replaceAll('-', '_')}`;
              const jsm = await jetstreamManager(conn);
              await jsm.streams.add({ name: stream, subjects: ['*'] });
              await conn.close();
            }
            break;
          }
        }
      },
      globalThis.Bun ? undefined : 60_000,
    );

    /** Imitates a flush of data/operations by simply waiting, if the pubsub is async, like Redis. */
    function flush(ms: number = 100) {
      if (PubSub === MemPubSub) {
        // MemPubSub is synchronous, no need to wait
        return fakePromise();
      }
      return setTimeout(ms);
    }

    async function createPubSub<Data extends TopicDataMap>(
      opts: { topicPrefix: string } = { topicPrefix: crypto.randomUUID() },
    ): Promise<IPubSub<Data>> {
      switch (PubSub) {
        case MemPubSub:
          return new MemPubSub<Data>();
        case RedisPubSub: {
          if (!redis) {
            throw new Error('Redis container is not initialized');
          }
          const pub = new Redis({ port: redis.port, lazyConnect: false });
          pub.once('error', () => {});
          const sub = new Redis({ port: redis.port, lazyConnect: false });
          sub.once('error', () => {});
          // await pub.connect();
          // await sub.connect();
          return new RedisPubSub<Data>(
            { pub, sub },
            { channelPrefix: opts.topicPrefix },
          );
        }
        case NATSPubSub: {
          if (!nats) {
            throw new Error('NATS container is not initialized');
          }
          const conn = await natsConnect({
            servers: [`0.0.0.0:${nats.port}`],
          });
          return new NATSPubSub<Data>(conn, {
            subjectPrefix: opts.topicPrefix,
          });
        }
        case NATSJetStreamPubSub: {
          if (!nats || !stream) {
            throw new Error('NATS JetStream container is not initialized');
          }
          const conn = await natsConnect({
            servers: [`0.0.0.0:${nats.port}`],
          });
          return new NATSJetStreamPubSub<Data>(jetstream(conn), {
            subjectPrefix: opts.topicPrefix,
            stream,
          });
        }
        default:
          throw new Error(`Unsupported PubSub implementation: ${PubSub.name}`);
      }
    }

    it('should respect topic data generic', async () => {
      await using pubsub = await createPubSub<{
        hello: 'world';
        obj: Record<string, any>;
      }>();

      // settle any async publishes before dispose so jetstream acks don't race the closed connection
      await Promise.allSettled(
        [
          pubsub.publish('hello', 'world'),

          pubsub.publish(
            'hello',
            // @ts-expect-error must be 'world'
            0,
          ),

          pubsub.publish(
            // @ts-expect-error does not exist in map
            'aloha',
            0,
          ),

          pubsub.publish('obj', {}),

          pubsub.publish(
            'obj',
            // @ts-expect-error must be an object
            '{}',
          ),
        ].map((p) => Promise.resolve(p)),
      );

      await pubsub.subscribe('hello', (data) => {
        // @ts-expect-error must be 'world'
        data();
      });

      await pubsub.subscribe(
        // @ts-expect-error does not exist in map
        'aloha',
        () => {},
      );
    });

    it('should publish to relevant subscribers', async () => {
      await using pubsub = await createPubSub();

      const { resolve: hello1Cb, promise: hello1 } = createDeferredPromise();
      await pubsub.subscribe('hello', hello1Cb);

      const { resolve: hello2Cb, promise: hello2 } = createDeferredPromise();
      await pubsub.subscribe('hello', hello2Cb);

      const { resolve: allohaCb, promise: alloha } = createDeferredPromise();
      await pubsub.subscribe('alloha', allohaCb);

      await pubsub.publish('hello', 'world');

      await expect(hello1).resolves.toBe('world');
      await expect(hello2).resolves.toBe('world');
      await Promise.race([
        alloha.then(() => {
          throw new Error('alloha should not have resolved');
        }),
        flush(),
      ]);
    });

    it('should not receive topics after unsubscribe', async () => {
      await using pubsub = await createPubSub();

      const helloCb = vi.fn();
      const unsub = await pubsub.subscribe('hello', helloCb);

      await pubsub.publish('hello', 'world');

      // let the events flush before checking
      await flush();

      await unsub();

      await pubsub.publish('hello', 'world');

      // let the events flush before checking
      await flush();

      expect(helloCb).toHaveBeenCalledTimes(1);
    });

    it('should keep publishing to other listeners after one stops (callbacks)', async () => {
      await using pubsub = await createPubSub();

      const stayingCb = vi.fn();
      await pubsub.subscribe('hello', stayingCb);
      const leavingCb = vi.fn();
      const unsub = await pubsub.subscribe('hello', leavingCb);

      await unsub();

      await pubsub.publish('hello', 'world');

      // let the events flush before checking
      await flush();

      expect(leavingCb).not.toHaveBeenCalled();
      expect(stayingCb).toHaveBeenCalledWith('world');
    });

    it('should keep publishing to other listeners after one stops (iterators)', async () => {
      await using pubsub = await createPubSub();

      const staying = pubsub.subscribe('hello')[Symbol.asyncIterator]();
      const leaving = pubsub.subscribe('hello')[Symbol.asyncIterator]();
      // iterators subscribe on their first next()
      const stayingFirst = staying.next();
      const leavingFirst = leaving.next();

      // let the subscriptions settle
      await flush();

      await pubsub.publish('hello', 'one');
      await expect(stayingFirst).resolves.toMatchObject({ done: false });
      await expect(leavingFirst).resolves.toMatchObject({ done: false });

      await leaving.return?.();

      await pubsub.publish('hello', 'two');

      await expect(
        Promise.race([staying.next(), setTimeout(1_000, 'no event')]),
      ).resolves.toMatchObject({ done: false });

      await staying.return?.();
    });

    it('should publish to a subscriber that joins while the last one leaves', async () => {
      await using pubsub = await createPubSub();

      const leaving = await pubsub.subscribe('hello', () => {});

      const joiningCb = vi.fn();
      // no await in between, so the leave and the join interleave
      await Promise.all([leaving(), pubsub.subscribe('hello', joiningCb)]);

      await pubsub.publish('hello', 'world');

      // let the events flush before checking
      await flush();

      expect(joiningCb).toHaveBeenCalledWith('world');
    });

    it('should not receive topics after dispose', async () => {
      const pubsub = await createPubSub();

      const helloCb = vi.fn();
      await pubsub.subscribe('hello', helloCb);

      // let the events flush before checking
      await flush();

      await pubsub.publish('hello', 'world');

      // let the events flush before checking
      await flush();

      await pubsub.dispose();

      expect(() => pubsub.publish('hello', 'world')).toThrow();

      // let the events flush before checking
      await flush();

      expect(helloCb).toHaveBeenCalledTimes(1);
    });

    it('should return async iterables after dispose', async () => {
      const pubsub = await createPubSub();

      const { resolve: receive, promise: received } = createDeferredPromise();
      const iter = (async () => {
        for await (const _data of pubsub.subscribe('hello')) {
          receive();
        }
        // wont break if not disposed
      })();

      // we wait for the iterator to start i.e. to subscribe
      let subscribed = false;
      for (;;) {
        subscribed = await Promise.race([
          received.then(() => true),
          flush().then(() => false),
        ]);
        if (subscribed) break;
        await pubsub.publish('hello', 'world');
      }

      await pubsub.dispose();

      await expect(iter).resolves.toBeUndefined();
    });

    // TODO: test the same but for iterator
    it.skipIf(
      // leak detector doesnt work with bun because setFlagsFromString is not yet implemented in Bun
      // we also assume that bun doesnt leak
      globalThis.Bun ||
        // jetstream consumer callbacks are retained by the nats client past unsubscribe
        PubSub === NATSJetStreamPubSub,
    )('should GC listener after unsubscribe', async () => {
      const pubsub = await createPubSub();

      let cb: null | (() => void) = () => {
        // noop
      };
      const cbDetector = new LeakDetector(cb);

      const unsub = await pubsub.subscribe('hello', cb);

      await pubsub.publish('hello', 'world');

      cb = null;

      await expect(cbDetector.isLeaking()).resolves.toBeTruthy(); // since not yet unsubscribed

      await unsub();

      await expect(cbDetector.isLeaking()).resolves.toBeFalsy(); // unsubscribed
    });

    it('should list all subscribed topics', async () => {
      await using pubsub = await createPubSub();

      const noop = () => {};

      await pubsub.subscribe('hello', noop);
      await pubsub.subscribe('world', noop);
      await pubsub.subscribe('there', noop);

      const topics = await pubsub.subscribedTopics();
      expect(Array.from(topics)).toEqual(['hello', 'world', 'there']);
    });

    it.skipIf(
      PubSub === MemPubSub ||
        PubSub === NATSPubSub ||
        PubSub === NATSJetStreamPubSub,
    )('should get subscribed topics across all pubsubs', async () => {
      const sharedChannel = crypto.randomUUID();
      await using pubsub1 = await createPubSub({
        topicPrefix: sharedChannel,
      });
      await using pubsub2 = await createPubSub({
        topicPrefix: sharedChannel,
      });

      const noop = () => {};
      await pubsub1.subscribe('hello1', noop);
      await pubsub1.subscribe('world', noop); // duplicate
      await pubsub2.subscribe('world', noop);
      await pubsub2.subscribe('world2', noop);

      await expect(pubsub1.subscribedTopics()).resolves.toMatchInlineSnapshot(`
            [
              "hello1",
              "world",
              "world2",
            ]
          `);

      await expect(pubsub2.subscribedTopics()).resolves.toMatchInlineSnapshot(`
            [
              "world",
              "world2",
              "hello1",
            ]
          `);
    });
  });
}

describe.skipIf(getEnvBool('LEAK_TEST'))(
  `${NATSJetStreamPubSub.name} resumability`,
  () => {
    let nats: Container;
    let stream: string;

    beforeAll(
      async () => {
        const { container } = createTenv(__dirname);
        nats = await container({
          name: 'nats-jetstream-resumability',
          image: 'nats:2.11-alpine', // we want alpine for healtcheck
          containerPort: 4222,
          args: ['-js', '-m', '8222'],
          healthcheck: [
            'CMD-SHELL',
            'wget --spider http://localhost:8222/healthz',
          ],
        });
        const conn = await natsConnect({
          servers: [`0.0.0.0:${nats.port}`],
        });
        stream = `stream_${crypto.randomUUID().replaceAll('-', '_')}`;
        const jsm = await jetstreamManager(conn);
        // nats requires no_ack for streams capturing all subjects, so keep this stream scoped
        await jsm.streams.add({
          name: stream,
          subjects: ['resumability.>'],
        });
        await conn.close();
      },
      globalThis.Bun ? undefined : 60_000,
    );

    it('should resume from a cursor without repeating already seen data', async () => {
      const conn = await natsConnect({
        servers: [`0.0.0.0:${nats.port}`],
      });
      await using pubsub = new NATSJetStreamPubSub<{ hello: string }>(
        jetstream(conn),
        {
          subjectPrefix: `resumability.${crypto.randomUUID()}`,
          stream,
        },
      );

      const iterator1 = pubsub
        .subscribe('hello', { cursor: undefined })
        [Symbol.asyncIterator]();
      const next1 = iterator1.next();

      /**
       * The ordered consumer behind a fresh `{ cursor: undefined }` subscription is created
       * asynchronously, so wait until it is active instead of guessing a delay or publishing
       * repeatedly.
       */
      while (!Array.from(await pubsub.subscribedTopics()).includes('hello')) {
        await setTimeout(10);
      }

      await pubsub.publish('hello', 'one');
      const firstResult = await next1;
      if (firstResult.done) {
        throw new Error('Subscription ended unexpectedly');
      }
      expect(firstResult.value).toMatchObject({ data: 'one' });

      await iterator1.return?.();

      // published while nobody is subscribed, must not be lost
      await pubsub.publish('hello', 'two');

      const iterator2 = pubsub
        .subscribe('hello', { cursor: firstResult.value.cursor })
        [Symbol.asyncIterator]();
      const secondResult = await iterator2.next();
      if (secondResult.done) {
        throw new Error('Subscription ended unexpectedly');
      }
      expect(secondResult.value).toMatchObject({ data: 'two' });
      expect(secondResult.value.cursor).not.toBe(firstResult.value.cursor);

      await iterator2.return?.();
    });
  },
);
