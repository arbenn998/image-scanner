// Straightens a page with OpenCV: cuts out the paper and pulls it into a rectangle.

import opencv from "@techstark/opencv-js";
import type { Corners } from "../types";
import { straightSize } from "./geometry";

/** A picture as one long list of numbers: 4 for each pixel. */
export type Pixels = {
  data: Uint8ClampedArray<ArrayBuffer>;
  width: number;
  height: number;
};

/** Cuts out the paper between the 4 corners, and makes it straight. */
export async function straighten(
  photo: Pixels,
  corners: Corners,
): Promise<Pixels> {
  // OpenCV is big. Wait here until it has finished starting.
  const cv = await opencv;

  // 1. Where the 4 corners must go: the corners of a clean rectangle.
  const { width, height } = straightSize(corners);
  const target: Corners = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ];

  // 2. Put everything into Mats, the boxes that OpenCV works with.
  const source = cv.matFromArray(
    photo.height,
    photo.width,
    cv.CV_8UC4,
    photo.data,
  );
  const from = cv.matFromArray(4, 1, cv.CV_32FC2, toNumbers(corners));
  const to = cv.matFromArray(4, 1, cv.CV_32FC2, toNumbers(target));
  const result = new cv.Mat();

  // 3. Calculate how to pull the corners, then pull the whole picture that way.
  const recipe = cv.getPerspectiveTransform(from, to);
  cv.warpPerspective(source, result, recipe, new cv.Size(width, height));

  // 4. Copy the finished picture out of its Mat, before we throw the Mat away.
  const data = new Uint8ClampedArray(result.data);

  // 5. OpenCV never cleans up by itself, so free every Mat.
  source.delete();
  from.delete();
  to.delete();
  result.delete();
  recipe.delete();

  return { data, width, height };
}

/** Turns 4 corners into a plain list of 8 numbers: x, y, x, y, x, y, x, y. */
function toNumbers(corners: Corners): number[] {
  return corners.flatMap((corner) => [corner.x, corner.y]);
}
