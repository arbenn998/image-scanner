// Turns a photo file into a Page: turned the right way up, and not too big.

import type { Page } from "../types";
import { shrinkSize } from "./geometry";

export async function loadImage(file: File): Promise<Page> {
  // 1. Open the photo, and turn it the right way up.
  const photo = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });

  // 2. Calculate the new size (longest side: 2000 pixels at most).
  const size = shrinkSize({ width: photo.width, height: photo.height });

  // 3. Make an empty canvas (a drawing paper) with that size.
  const canvas = new OffscreenCanvas(size.width, size.height);
  const pen = canvas.getContext("2d")!;

  // 4. Paint it white, then draw the photo on top.
  pen.fillStyle = "white";
  pen.fillRect(0, 0, size.width, size.height);
  pen.drawImage(photo, 0, 0, size.width, size.height);

  // 5. The big photo is no longer needed, so free its memory.
  photo.close();

  // 6. Save the drawing as a JPG, in memory.
  const blob = await canvas.convertToBlob({ type: "image/jpeg", quality: 0.9 });

  // 7. Fill in the "form" that describes one page.
  return {
    id: crypto.randomUUID(),
    original: blob,
    previewUrl: URL.createObjectURL(blob),
    width: size.width,
    height: size.height,
    corners: null,
    filter: "original",
    scanned: null,
  };
}
