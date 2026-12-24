import { describe, it, expect } from "vitest";
import { shrinkSize } from "./geometry";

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
