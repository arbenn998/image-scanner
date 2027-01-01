// Shows a photo with the 4 corners of the paper drawn on top of it.

import type { Corners, Page } from "../types";

// What this component needs to receive.
type CornerEditorProps = {
  page: Page;
  corners: Corners;
};

export function CornerEditor({ page, corners }: CornerEditorProps) {
  // The 4 points as one text, like "100,80 900,80 900,720 100,720".
  const outline = corners.map((corner) => `${corner.x},${corner.y}`).join(" ");
  return (
    <div className="corner-editor">
      <img className="adjust-photo" src={page.previewUrl} alt="The open page" />
      {/* The blue shape between the 4 corners. */}
      <svg
        className="corner-outline"
        viewBox={`0 0 ${page.width} ${page.height}`}
      >
        <polygon points={outline} />
      </svg>

      {/* The 4 round handles, one on each corner. */}
      {corners.map((corner, index) => (
        <span
          key={index}
          className="corner-handle"
          style={{
            left: `${(corner.x / page.width) * 100}%`,
            top: `${(corner.y / page.height) * 100}%`,
          }}
        />
      ))}
    </div>
  );
}
