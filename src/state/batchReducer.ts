import type { Batch, Page } from "../types";

/** The most pages one batch can hold. Change it here and the whole app follows. */
export const MAX_PAGES = 5;

/**
 * Every possible action.*/
export type BatchAction =
  | { type: "ADD_PAGES"; pages: Page[] }
  | { type: "DELETE_PAGE"; id: string }
  | { type: "RESET" };

/** What the batch looks like at the start and after a reset. */
export const emptyBatch: Batch = { pages: [] };

/** How many more pages fit in this batch (never below 0). */
export function roomLeft(batch: Batch): number {
  return Math.max(0, MAX_PAGES - batch.pages.length);
}

export function batchReducer(batch: Batch, action: BatchAction): Batch {
  switch (action.type) {
    case "ADD_PAGES": {
      // Keep only as many new pages as there is room for.
      const pagesThatFit = action.pages.slice(0, roomLeft(batch));
      return { pages: [...batch.pages, ...pagesThatFit] };
    }

    case "DELETE_PAGE":
      // Keep every page EXCEPT the one with this id.
      return { pages: batch.pages.filter((page) => page.id !== action.id) };

    case "RESET":
      return emptyBatch;
  }
}
