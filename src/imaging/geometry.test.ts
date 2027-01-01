import { describe, it, expect } from "vitest";
import {
  screenToPhoto,
  shrinkSize,
  startingCorners,
  straightSize,
} from "./geometry";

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

  it("stays at the top left when the pointer goes past it", () => {
    const result = screenToPhoto({ x: 0, y: 0 }, box, photo);
    expect(result).toEqual({ x: 0, y: 0 });
  });

  it("stays at the bottom right when the pointer goes past it", () => {
    const result = screenToPhoto({ x: 900, y: 900 }, box, photo);
    expect(result).toEqual({ x: 1000, y: 800 });
  });
});

describe("straightSize", () => {
  it("gives the same size when the paper is already straight", () => {
    const result = straightSize([
      { x: 100, y: 100 }, // top left
      { x: 500, y: 100 }, // top right
      { x: 500, y: 700 }, // bottom right
      { x: 100, y: 700 }, // bottom left
    ]);
    expect(result).toEqual({ width: 400, height: 600 });
  });

  it("uses the bottom and right edges when they are longer", () => {
    // top = 400, right = 600, bottom = 500, left = 300
    const result = straightSize([
      { x: 100, y: 100 },
      { x: 500, y: 100 },
      { x: 500, y: 700 },
      { x: 100, y: 400 },
    ]);
    expect(result).toEqual({ width: 500, height: 600 });
  });

  it("uses the top and left edges when they are longer", () => {
    // top = 500, right = 300, bottom = 400, left = 600
    const result = straightSize([
      { x: 100, y: 100 },
      { x: 500, y: 400 },
      { x: 500, y: 700 },
      { x: 100, y: 700 },
    ]);
    expect(result).toEqual({ width: 500, height: 600 });
  });

  it("gives whole pixels", () => {
    // Every edge is 14.142... pixels long.
    const result = straightSize([
      { x: 10, y: 0 },
      { x: 20, y: 10 },
      { x: 10, y: 20 },
      { x: 0, y: 10 },
    ]);
    expect(result).toEqual({ width: 14, height: 14 });
  });
});
