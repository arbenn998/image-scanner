// The Web Worker: a helper that works in the background, so the screen never
// freezes. It can't see the screen. It only receives and sends messages.

import opencv from "@techstark/opencv-js";
import type { ScannerAnswer, ScannerRequest } from "../types";

// Runs every time the app sends a message to this worker.
self.addEventListener(
  "message",
  async (event: MessageEvent<ScannerRequest>) => {
    if (event.data.type === "PREPARE") {
      // OpenCV is big. Wait here until it has finished starting.
      await opencv;

      const answer: ScannerAnswer = { type: "READY" };
      self.postMessage(answer);
    }
  },
);
