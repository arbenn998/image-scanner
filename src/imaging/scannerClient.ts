// Talks to the Web Worker, so the screens don't have to know about messages.

import type { Corners, ScannerAnswer, ScannerRequest } from "../types";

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

// The number on the next ticket. Every scan gets its own number.
let nextId = 1;

/** Asks the worker to straighten a photo. The promise brings the finished page. */
export function scanPage(photo: Blob, corners: Corners): Promise<Blob> {
  // Take a ticket, and raise the number for whoever comes next.
  const id = nextId;
  nextId = nextId + 1;

  return new Promise((resolve) => {
    // Runs for every answer of the worker. We only want the one with our number.
    function handleAnswer(event: MessageEvent<ScannerAnswer>) {
      if (event.data.type === "SCANNED" && event.data.id === id) {
        worker.removeEventListener("message", handleAnswer);
        resolve(event.data.page);
      }
    }

    // First start listening...
    worker.addEventListener("message", handleAnswer);
    // ...then send the question.
    const request: ScannerRequest = { type: "SCAN", id, photo, corners };
    worker.postMessage(request);
  });
}
