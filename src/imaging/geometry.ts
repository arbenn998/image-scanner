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
