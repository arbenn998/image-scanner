import type { Corners, Point } from "../types";

/** The size of an image, in pixels. */
export type Size = {
  width: number;
  height: number;
};

/** The longest side a photo may have in our app, in pixels. */
export const MAX_SIDE = 2000;

/** Gives the new size of a photo so that it is never bigger than MAX_SIDE. */
export function shrinkSize(size: Size): Size {
  const longestSide = Math.max(size.width, size.height);

  // Already small enough? Give it back as it is.
  if (longestSide <= MAX_SIDE) {
    return size;
  }

  // Example: 2000 / 4000 = 0.5, so "make everything half as big".

  const scale = MAX_SIDE / longestSide;

  return {
    width: Math.round(size.width * scale),
    height: Math.round(size.height * scale),
  };
}

/** How far the starting corners sit from the photo's border: 0.1 means 10%. */
const CORNER_INSET = 0.1;

/** Gives the 4 corners a photo starts with, before the user drags them. */
export function startingCorners(size: Size): Corners {
  // Example: a photo 1000 wide and 800 high gives insetX = 100 and insetY = 80.
  const insetX = Math.round(size.width * CORNER_INSET);
  const insetY = Math.round(size.height * CORNER_INSET);

  const left = insetX;
  const right = size.width - insetX;
  const top = insetY;
  const bottom = size.height - insetY;

  // The order matters: clockwise, starting at the top left.
  return [
    { x: left, y: top },
    { x: right, y: top },
    { x: right, y: bottom },
    { x: left, y: bottom },
  ];
}

/** Where the photo is on the screen, and how big it looks there. */
type ScreenBox = {
  left: number;
  top: number;
  width: number;
  height: number;
};

/** Turns a place on the screen into a place on the photo, in photo pixels. */
export function screenToPhoto(
  pointer: Point,
  box: ScreenBox,
  photo: Size,
): Point {
  // How far along the photo is the pointer? 0 = left/top, 1 = right/bottom.
  const partX = (pointer.x - box.left) / box.width;
  const partY = (pointer.y - box.top) / box.height;

  return {
    x: Math.round(keepBetween0And1(partX) * photo.width),
    y: Math.round(keepBetween0And1(partY) * photo.height),
  };
}

/** Stops a number from going below 0 or above 1. */
function keepBetween0And1(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** Gives the size of the straight page, calculated from its 4 corners. */
export function straightSize(corners: Corners): Size {
  const [topLeft, topRight, bottomRight, bottomLeft] = corners;

  // Measure the 4 edges of the paper.
  const top = distance(topLeft, topRight);
  const right = distance(topRight, bottomRight);
  const bottom = distance(bottomRight, bottomLeft);
  const left = distance(bottomLeft, topLeft);

  // Opposite edges can have different lengths. Keep the longer one.
  return {
    width: Math.round(Math.max(top, bottom)),
    height: Math.round(Math.max(left, right)),
  };
}

/** Measures the straight line between two points, in pixels. */
function distance(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}
