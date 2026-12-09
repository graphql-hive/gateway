import { getEventListeners } from 'node:events';
import LeakDetector from 'jest-leak-detector';
import { describe, expect, it } from 'vitest';
import { abortSignalAny, disposeAbortSignal } from '../src/abortSignalAny';

describe.skipIf(
  // doesnt report leaks locally, but does in the CI.
  // we confirm that there is no leaks directly in tests below
  // TODO: investigate why
  process.env['LEAK_TEST'],
)('abortSignalAny', () => {
  it('should return the single signal passed', () => {
    const ctrl = new AbortController();

    const signal = abortSignalAny([ctrl.signal]);

    expect(ctrl.signal).toBe(signal);
  });

  it('should return the signal passed more than once', () => {
    const ctrl = new AbortController();

    expect(abortSignalAny([ctrl.signal, ctrl.signal])).toBe(ctrl.signal);
  });

  it.skipIf(globalThis.Bun)(
    'should leave out the signals another one already follows',
    () => {
      const ctrl1 = new AbortController();
      const ctrl2 = new AbortController();
      const ctrl3 = new AbortController();
      const combined = abortSignalAny([ctrl1.signal, ctrl2.signal])!;
      const nested = abortSignalAny([combined, ctrl3.signal])!;

      // `combined` already follows `ctrl1`, and `nested` follows both
      expect(abortSignalAny([ctrl1.signal, combined])).toBe(combined);
      expect(abortSignalAny([ctrl2.signal, nested, ctrl1.signal])).toBe(nested);

      // a signal it doesn't follow still gets combined
      const other = new AbortController();
      const withOther = abortSignalAny([combined, other.signal])!;
      expect(withOther).not.toBe(combined);
      other.abort('other');
      expect(withOther.aborted).toBe(true);
      expect(withOther.reason).toBe('other');

      // and aborting a left out source still aborts what follows it
      ctrl1.abort('first');
      expect(combined.aborted).toBe(true);
      expect(nested.aborted).toBe(true);
      expect(nested.reason).toBe('first');
    },
  );

  it.skipIf(globalThis.Bun)(
    'should stop following its signals once disposed',
    () => {
      const ctrl1 = new AbortController();
      const ctrl2 = new AbortController();
      const other = new AbortController();
      const combined = abortSignalAny([ctrl1.signal, ctrl2.signal])!;
      const stillFollowing = abortSignalAny([ctrl1.signal, other.signal])!;
      expect(getEventListeners(ctrl1.signal, 'abort')).toHaveLength(2);

      disposeAbortSignal(combined);

      // only the disposed combination is removed from a shared source
      expect(getEventListeners(ctrl1.signal, 'abort')).toHaveLength(1);
      expect(getEventListeners(ctrl2.signal, 'abort')).toHaveLength(0);
      ctrl1.abort('first');
      expect(combined.aborted).toBe(false);
      expect(stillFollowing.reason).toBe('first');
      // and it isn't taken for following them anymore
      expect(abortSignalAny([ctrl2.signal, combined])).not.toBe(combined);
    },
  );

  it('should return undefined if no signals have been passed', () => {
    const signal = abortSignalAny([]);

    expect(signal).toBeUndefined();
  });

  it('should not abort if none of the signals abort', () => {
    const ctrl1 = new AbortController();
    const ctrl2 = new AbortController();

    const signal = abortSignalAny([ctrl1.signal, ctrl2.signal]);

    expect(() => signal!.throwIfAborted()).not.toThrow();
  });

  it('should abort if any signal aborts', async () => {
    const ctrl1 = new AbortController();
    const ctrl2 = new AbortController();

    const signal = abortSignalAny([ctrl1.signal, ctrl2.signal]);
    ctrl1.abort('Test');

    expect(signal).not.toBe(ctrl1.signal);

    expect(() => signal!.throwIfAborted()).toThrow('Test');
  });

  it.skipIf(
    // bun doesnt use the ponyfill and wont return the first aborted signal
    globalThis.Bun,
  )('should return aborted signal if aborted before any', () => {
    const ctrl1 = new AbortController();
    const ctrl2 = new AbortController();

    ctrl1.abort('Test');
    const signal = abortSignalAny([ctrl1.signal, ctrl2.signal]);

    expect(signal).toBe(ctrl1.signal);

    expect(() => signal!.throwIfAborted()).toThrow('Test');
  });

  it.skipIf(
    // leak detector doesnt work with bun because setFlagsFromString is not yet implemented in Bun
    // we also assume that bun doesnt leak
    globalThis.Bun,
  )('should GC all signals after abort', async () => {
    let ctrl1: AbortController | undefined = new AbortController();
    const ctrl1Detector = new LeakDetector(ctrl1);
    const ctrl1SignalDetector = new LeakDetector(ctrl1.signal);
    let ctrl2: AbortController | undefined = new AbortController();
    const ctrl2Detector = new LeakDetector(ctrl2);
    const ctrl2SignalDetector = new LeakDetector(ctrl2.signal);

    let signal: AbortSignal | undefined = abortSignalAny([
      ctrl1.signal,
      ctrl2.signal,
    ]);
    const signalDetector = new LeakDetector(signal);

    ctrl1.abort('Test');

    ctrl1 = undefined;
    ctrl2 = undefined;
    signal = undefined;

    await expect(ctrl1Detector.isLeaking()).resolves.toBeFalsy();
    await expect(ctrl1SignalDetector.isLeaking()).resolves.toBeFalsy();
    await expect(ctrl2Detector.isLeaking()).resolves.toBeFalsy();
    await expect(ctrl2SignalDetector.isLeaking()).resolves.toBeFalsy();
    await expect(signalDetector.isLeaking()).resolves.toBeFalsy();
  });

  it.skipIf(
    // leak detector doesnt work with bun because setFlagsFromString is not yet implemented in Bun
    // we also assume that bun doesnt leak
    globalThis.Bun,
  )('should GC all signals without abort', async () => {
    let ctrl1: AbortController | undefined = new AbortController();
    const ctrl1Detector = new LeakDetector(ctrl1);
    const ctrl1SignalDetector = new LeakDetector(ctrl1.signal);
    let ctrl2: AbortController | undefined = new AbortController();
    const ctrl2Detector = new LeakDetector(ctrl2);
    const ctrl2SignalDetector = new LeakDetector(ctrl2.signal);

    let signal: AbortSignal | undefined = abortSignalAny([
      ctrl1.signal,
      ctrl2.signal,
    ]);
    const signalDetector = new LeakDetector(signal);

    // no abort
    // ctrl1.abort('Test');

    ctrl1 = undefined;
    ctrl2 = undefined;
    signal = undefined;

    await expect(ctrl1Detector.isLeaking()).resolves.toBeFalsy();
    await expect(ctrl1SignalDetector.isLeaking()).resolves.toBeFalsy();
    await expect(ctrl2Detector.isLeaking()).resolves.toBeFalsy();
    await expect(ctrl2SignalDetector.isLeaking()).resolves.toBeFalsy();
    await expect(signalDetector.isLeaking()).resolves.toBeFalsy();
  });

  it.skipIf(
    // leak detector doesnt work with bun because setFlagsFromString is not yet implemented in Bun
    // we also assume that bun doesnt leak
    globalThis.Bun,
  )('should GC timeout signals without abort', async () => {
    let ctrl1: AbortController | undefined = new AbortController();
    const ctrl1Detector = new LeakDetector(ctrl1);
    const ctrl1SignalDetector = new LeakDetector(ctrl1.signal);
    let timeoutSignal: AbortSignal | undefined = AbortSignal.timeout(60_000); // longer than the test
    const timeoutSignalDetector = new LeakDetector(timeoutSignal);

    let signal: AbortSignal | undefined = abortSignalAny([
      ctrl1.signal,
      timeoutSignal,
    ]);
    const signalDetector = new LeakDetector(signal);

    // no abort
    // ctrl1.abort('Test');

    ctrl1 = undefined;
    timeoutSignal = undefined;
    signal = undefined;

    await expect(ctrl1Detector.isLeaking()).resolves.toBeFalsy();
    await expect(ctrl1SignalDetector.isLeaking()).resolves.toBeFalsy();
    await expect(timeoutSignalDetector.isLeaking()).resolves.toBeFalsy();
    await expect(signalDetector.isLeaking()).resolves.toBeFalsy();
  });
});
