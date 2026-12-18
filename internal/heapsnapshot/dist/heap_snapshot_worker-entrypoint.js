import { parentPort } from 'node:worker_threads';
import { H as HeapSnapshotWorkerDispatcher } from './HeapSnapshotLoader-Dxv3azKT.js';

const dispatcher = new HeapSnapshotWorkerDispatcher(
  parentPort.postMessage.bind(parentPort)
);
parentPort.on("message", dispatcher.dispatchMessage.bind(dispatcher));
parentPort.postMessage("workerReady");
