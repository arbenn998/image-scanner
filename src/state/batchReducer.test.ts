import { describe, it, expect } from "vitest";
import { batchReducer, emptyBatch, MAX_PAGES, roomLeft } from "./batchReducer";
import type { Batch, Corners, Page } from "../types";

function makePage(id: string): Page {
  return {
    id,
    original: new Blob(),
    previewUrl: `blob:test-${id}`,
    width: 100,
    height: 100,
    corners: null,
    filter: "original",
    scanned: null,
  };
}

/** Makes `count` fake pages with ids like "a-1", "a-2", ... */
function makePages(count: number, prefix: string): Page[] {
  return Array.from({ length: count }, (_, index) =>
    makePage(`${prefix}-${index + 1}`),
  );
}

/** Four corners to test with. The exact numbers don't matter. */
const testCorners: Corners = [
  { x: 10, y: 10 },
  { x: 90, y: 10 },
  { x: 90, y: 90 },
  { x: 10, y: 90 },
];

// ---- The tests ----

describe("batchReducer", () => {
  it("adds pages to an empty batch", () => {
    const result = batchReducer(emptyBatch, {
      type: "ADD_PAGES",
      pages: makePages(3, "a"),
    });

    expect(result.pages).toHaveLength(3);
  });

  it("keeps only the first 5 when 7 pages are added", () => {
    const result = batchReducer(emptyBatch, {
      type: "ADD_PAGES",
      pages: makePages(7, "a"),
    });
    expect(result.pages).toHaveLength(MAX_PAGES);
    expect(result.pages[0].id).toBe("a-1"); // the FIRST ones are kept.
    expect(result.pages[4].id).toBe("a-5"); // ...up to the fifth
  });

  it("only fills the room that is left", () => {
    const withThree = batchReducer(emptyBatch, {
      type: "ADD_PAGES",
      pages: makePages(3, "a"),
    });
    const result = batchReducer(withThree, {
      type: "ADD_PAGES",
      pages: makePages(4, "b"),
    });

    expect(result.pages.map((page) => page.id)).toEqual([
      "a-1",
      "a-2",
      "a-3",
      "b-1",
      "b-2",
    ]);
  });
  it("adds nothing when the batch is full", () => {
    const full = batchReducer(emptyBatch, {
      type: "ADD_PAGES",
      pages: makePages(5, "a"),
    });
    const result = batchReducer(full, {
      type: "ADD_PAGES",
      pages: makePages(2, "b"),
    });

    expect(result.pages).toHaveLength(5);
    expect(roomLeft(result)).toBe(0);
  });

  it("deletes a page by its id", () => {
    const batch: Batch = { pages: makePages(3, "a") };
    const result = batchReducer(batch, { type: "DELETE_PAGE", id: "a-2" });

    expect(result.pages.map((page) => page.id)).toEqual(["a-1", "a-3"]);
  });

  it("sets the corners of one page and leaves the others alone", () => {
    const batch: Batch = { pages: makePages(3, "a") };
    const result = batchReducer(batch, {
      type: "SET_CORNERS",
      id: "a-2",
      corners: testCorners,
    });

    expect(result.pages[0].corners).toBeNull();
    expect(result.pages[1].corners).toEqual(testCorners);
    expect(result.pages[2].corners).toBeNull();
  });

  it("does not change the old page when corners are set", () => {
    const batch: Batch = { pages: makePages(1, "a") };
    batchReducer(batch, {
      type: "SET_CORNERS",
      id: "a-1",
      corners: testCorners,
    });

    expect(batch.pages[0].corners).toBeNull(); // the COPY got the corners
  });

  it("resets to an empty batch", () => {
    const batch: Batch = { pages: makePages(4, "a") };
    const result = batchReducer(batch, { type: "RESET" });

    expect(result.pages).toHaveLength(0);
  });

  it("never changes the old batch", () => {
    const batch: Batch = { pages: makePages(2, "a") };
    batchReducer(batch, { type: "ADD_PAGES", pages: makePages(1, "b") });

    expect(batch.pages).toHaveLength(2); // still 2: a NEW batch was returned instead
  });
});
