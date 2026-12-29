import { useReducer } from "react";
import type { ReactNode } from "react";
import type { Page } from "../types";
import { BatchContext } from "./batchContext";
import { batchReducer, emptyBatch } from "./batchReducer";

export function BatchProvider({ children }: { children: ReactNode }) {
  const [batch, dispatch] = useReducer(batchReducer, emptyBatch);

  function addPages(pages: Page[]) {
    dispatch({ type: "ADD_PAGES", pages });
  }

  function deletePage(id: string) {
    // Free the photo's temporary URL first, then remove the page.
    const page = batch.pages.find((page) => page.id === id);
    if (page) {
      URL.revokeObjectURL(page.previewUrl);
    }
    dispatch({ type: "DELETE_PAGE", id });
  }

  function resetBatch() {
    // Every page is going away, so free every URL.
    batch.pages.forEach((page) => URL.revokeObjectURL(page.previewUrl));
    dispatch({ type: "RESET" });
  }

  return (
    <BatchContext value={{ batch, addPages, deletePage, resetBatch }}>
      {children}
    </BatchContext>
  );
}
