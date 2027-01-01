// Shows a photo with the 4 corners of the paper on top. The user can drag them.

import { useRef } from "react";
import type { PointerEvent } from "react";
import { screenToPhoto } from "../imaging/geometry";
import type { Corners, Page } from "../types";

// What this component needs to receive.
type CornerEditorProps = {
  page: Page;
  corners: Corners;
  onChange: (corners: Corners) => void;
};

export function CornerEditor({ page, corners, onChange }: CornerEditorProps) {
  // Lets us ask the <img> where it is on the screen.
  const photoRef = useRef<HTMLImageElement>(null);

  // The finger or mouse goes down on a handle: this handle now follows it.
  function handlePointerDown(event: PointerEvent<HTMLSpanElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  // The finger or mouse moves. `index` says which of the 4 corners it is.
  function handlePointerMove(
    event: PointerEvent<HTMLSpanElement>,
    index: number,
  ) {
    const photo = photoRef.current;
    const isDragging = event.currentTarget.hasPointerCapture(event.pointerId);

    // Only passing over the handle, without holding it? Do nothing.
    if (!isDragging || photo === null) {
      return;
    }

    const pointer = { x: event.clientX, y: event.clientY };
    const box = photo.getBoundingClientRect();

    // Copy the 4 corners, and change only this one in the copy.
    const newCorners: Corners = [...corners];
    newCorners[index] = screenToPhoto(pointer, box, page);
    onChange(newCorners);
  }

  // The 4 points as one text, like "100,80 900,80 900,720 100,720".
  const outline = corners.map((corner) => `${corner.x},${corner.y}`).join(" ");

  return (
    <div className="corner-editor">
      <img
        ref={photoRef}
        className="adjust-photo"
        src={page.previewUrl}
        alt="The open page"
      />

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
          onPointerDown={handlePointerDown}
          onPointerMove={(event) => handlePointerMove(event, index)}
          style={{
            left: `${(corner.x / page.width) * 100}%`,
            top: `${(corner.y / page.height) * 100}%`,
          }}
        />
      ))}
    </div>
  );
}
