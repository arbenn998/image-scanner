import { describe, it, expect } from "vitest";
import { screenToPhoto, shrinkSize, startingCorners } from "./geometry";

describe("shrinkSize", () => {
  it("shrinks a big landscape photo", () => {
    const result = shrinkSize({ width: 4000, height: 3000 });
    expect(result).toEqual({ width: 2000, height: 1500 });
  });

  it("shrinks a big portrait photo", () => {
    const result = shrinkSize({ width: 3000, height: 4000 });
    expect(result).toEqual({ width: 1500, height: 2000 });
  });

  it("leaves a small photo alone", () => {
    const result = shrinkSize({ width: 800, height: 600 });
    expect(result).toEqual({ width: 800, height: 600 });
  });
});

describe("startingCorners", () => {
  it("puts the corners 10% inside the photo, clockwise from the top left", () => {
    const result = startingCorners({ width: 1000, height: 800 });
    expect(result).toEqual([
      { x: 100, y: 80 }, // top left
      { x: 900, y: 80 }, // top right
      { x: 900, y: 720 }, // bottom right
      { x: 100, y: 720 }, // bottom left
    ]);
  });

  it("gives whole pixels, even for an odd size", () => {
    const result = startingCorners({ width: 1333, height: 777 });
    expect(result).toEqual([
      { x: 133, y: 78 },
      { x: 1200, y: 78 },
      { x: 1200, y: 699 },
      { x: 133, y: 699 },
    ]);
  });
});

describe("screenToPhoto", () => {
  // The photo is 1000 x 800, but it looks 500 x 400 on the screen.
  const photo = { width: 1000, height: 800 };
  const box = { left: 20, top: 100, width: 500, height: 400 };

  it("turns a place on the screen into a place on the photo", () => {
    const result = screenToPhoto({ x: 270, y: 200 }, box, photo);
    expect(result).toEqual({ x: 500, y: 200 });
  });

  it("statys at the top left when the pointer goes past it", () => {
    const result = screenToPhoto({ x: 0, y: 0 }, box, photo);
    expect(result).toEqual({ x: 0, y: 0 });
  });

  it("stays at the bottom right when the pointer goes past it", () => {
    const result = screenToPhoto({ x: 900, y: 900 }, box, photo);
    expect(result).toEqual({ x: 1000, y: 800 });
  });
});
