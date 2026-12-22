import { createContext, useContext } from "react";
import type { Batch, Page } from "../types";

/** Everything a screen gets when it connects: the data + 3 functions. */
export type BatchStore = {
  batch: Batch;
  addPages: (pages: Page[]) => void;
  deletePage: (id: string) => void;
  resetBatch: () => void;
};

// null = "no Provider around you, so there is nothing to receive".
export const BatchContext = createContext<BatchStore | null>(null);

/** Screens call this to use the batch: const { batch, deletePage } = useBatch(); */
export function useBatch(): BatchStore {
  const store = useContext(BatchContext);

  if (store === null) {
    throw new Error("useBatch must be inside <BatchProvider>");
  }
  return store;
}
