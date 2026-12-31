// Shows ALL pages of the batch, one PageThumbnail for each page.

import { useBatch } from "../state/batchContext";
import { PageThumbnail } from "./PageThumbnail";

// What this component needs to receive.
type PageListProps = {
  onOpenPage: (id: string) => void;
};

export function PageList({ onOpenPage }: PageListProps) {
  // The "box of photos", and the function that throws one away.
  const { batch, deletePage } = useBatch();

  return (
    <ul className="page-list">
      {batch.pages.map((page, index) => (
        <PageThumbnail
          key={page.id}
          page={page}
          pageNumber={index + 1}
          onOpen={() => onOpenPage(page.id)}
          onDelete={() => deletePage(page.id)}
        />
      ))}
    </ul>
  );
}
