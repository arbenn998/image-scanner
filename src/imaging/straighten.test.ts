import { describe, it, expect } from "vitest";
import { straighten } from "./straighten";
import type { Pixels } from "./straighten";

/** Paints a black desk with a leaning white paper, red in its top left part. */
function makePhoto(): Pixels {
  const width = 100;
  const height = 100;
  const data = new Uint8ClampedArray(width * height * 4);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const paperLeft = 50 - y / 2; // the paper leans: lower = more to the left
      const isPaper = y >= 20 && y < 80 && x >= paperLeft && x < paperLeft + 50;
      const isRed = isPaper && y < 50 && x < paperLeft + 25;

      const color = isRed ? [255, 0, 0] : isPaper ? [255, 255, 255] : [0, 0, 0];
      data.set([...color, 255], (y * width + x) * 4);
    }
  }
  return { data, width, height };
}

/** Reads the color of one pixel: [red, green, blue]. */
function colorAt(picture: Pixels, x: number, y: number): number[] {
  const start = (y * picture.width + x) * 4;
  return Array.from(picture.data.slice(start, start + 3));
}

describe("straighten", () => {
  it("turns a leaning paper into a straight page", async () => {
    const result = await straighten(makePhoto(), [
      { x: 40, y: 20 }, // top left
      { x: 90, y: 20 }, // top right
      { x: 60, y: 80 }, // bottom right
      { x: 10, y: 80 }, // bottom left
    ]);

    expect(result.width).toBe(50);
    expect(result.height).toBe(67);

    // Near every corner we now see paper, and no black desk.
    expect(colorAt(result, 5, 5)).toEqual([255, 0, 0]); // top left: red
    expect(colorAt(result, 44, 5)).toEqual([255, 255, 255]);
    expect(colorAt(result, 44, 61)).toEqual([255, 255, 255]);
    expect(colorAt(result, 5, 61)).toEqual([255, 255, 255]);
  });
});
