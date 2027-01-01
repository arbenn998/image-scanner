// The Web Worker: a helper that works in the background, so the screen never
// freezes. It can't see the screen. It only receives and sends messages.

import type { ScannerAnswer, ScannerRequest } from "../types";

// Runs every time the app sends a message to this worker.
self.addEventListener("message", (event: MessageEvent<ScannerRequest>) => {
  if (event.data.type === "PREPARE") {
    const answer: ScannerAnswer = { type: "READY" };
    self.postMessage(answer);
  }
});
