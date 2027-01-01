// Talks to the Web Worker, so the screens don't have to know about messages.

import type { ScannerAnswer, ScannerRequest } from "../types";

// Start the worker. This happens once, when the app starts.
const worker = new Worker(new URL("./scanner.worker.ts", import.meta.url), {
  type: "module",
});

/** Asks the worker to get ready. The promise is kept when it answers "READY". */
export function prepareScanner(): Promise<void> {
  return new Promise((resolve) => {
    // First start listening...
    worker.addEventListener(
      "message",
      (event: MessageEvent<ScannerAnswer>) => {
        if (event.data.type === "READY") {
          resolve();
        }
      },
      { once: true },
    );
    // ...then send the question.
    const request: ScannerRequest = { type: "PREPARE" };
    worker.postMessage(request);
  });
}
