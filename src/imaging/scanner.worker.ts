// The Web Worker: a helper that works in the background, so the screen never
// freezes. It can't see the screen. It only receives and sends messages.

import opencv from "@techstark/opencv-js";
import type { Corners, ScannerAnswer, ScannerRequest } from "../types";
import { straighten } from "./straighten";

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
    if (event.data.type === "SCAN") {
      const { id, photo, corners } = event.data;
      const page = await scan(photo, corners);

      // Send the page back, with the same number that was on the question.
      const answer: ScannerAnswer = { type: "SCANNED", id, page };
      self.postMessage(answer);
    }
  },
);

/** Turns a photo (JPG) into a straight page (also a JPG). */
async function scan(photo: Blob, corners: Corners): Promise<Blob> {
  // 1. Open the JPG, and draw it on a canvas (a drawing paper).
  const image = await createImageBitmap(photo);
  const canvas = new OffscreenCanvas(image.width, image.height);
  const pen = canvas.getContext("2d")!;
  pen.drawImage(image, 0, 0);
  image.close(); // it's on the canvas now, so free its memory

  // 2. Read all the pixels from the canvas, and straighten them.
  const pixels = pen.getImageData(0, 0, canvas.width, canvas.height);
  const page = await straighten(pixels, corners);

  // 3. Put the straight page on a new canvas, and save it as a JPG, in memory.
  const pageCanvas = new OffscreenCanvas(page.width, page.height);
  const pagePen = pageCanvas.getContext("2d")!;
  pagePen.putImageData(new ImageData(page.data, page.width, page.height), 0, 0);
  return pageCanvas.convertToBlob({ type: "image/jpeg", quality: 0.85 });
}
