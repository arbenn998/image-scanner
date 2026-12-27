// A small preview of ONE page, with its number and a delete button.

import type { Page } from "../types";

// What this component needs to receive.

type PageThumbnailProps = {
  page: Page;
  pageNumber: number;
  onDelete: () => void;
};

export function PageThumbnail({
  page,
  pageNumber,
  onDelete,
}: PageThumbnailProps) {
  return (
    <li className="thumbnail">
      <img src={page.previewUrl} alt={`Page ${pageNumber}`} />

      <div className="thumbnail-bar">
        <span>Page {pageNumber}</span>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete page ${pageNumber}`}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
