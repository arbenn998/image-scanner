// The two big buttons: "Take photo" and "Import images".
import { useState } from "react";
import type { ChangeEvent } from "react";
import { loadImage } from "../imaging/loadImage";
import { useBatch } from "../state/batchContext";
import { MAX_PAGES, roomLeft } from "../state/batchReducer";
import type { Page } from "../types";

export function AddPhotos() {
  // The "box of photos", and the function that adds photos to it.
  const { batch, addPages } = useBatch();

  // Two things this component remembers.
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  const isFull = roomLeft(batch) === 0;
  const isDisabled = isFull || isLoading;

  // Runs when the user has picked one or more photos.
  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = ""; // so the same photo can be picked again later

    // Keep only as many photos as there is room for.
    const filesThatFit = files.slice(0, roomLeft(batch));

    setIsLoading(true);
    setMessage("");

    const pages: Page[] = [];
    let problem = "";

    if (files.length > filesThatFit.length) {
      problem = `Maximum ${MAX_PAGES} images per scan. The extra ones were not added.`;
    }

    // Load the photos one by one.
    for (const file of filesThatFit) {
      try {
        pages.push(await loadImage(file));
      } catch {
        problem = `This file couldn't be opened: ${file.name}.`;
      }
    }

    addPages(pages);
    setMessage(problem);
    setIsLoading(false);
  }

  return (
    <section>
      <div className="add-photos">
        <label className="big-button">
          📷 Take photo
          <input
            type="file"
            accept="image/*"
            capture="environment"
            disabled={isDisabled}
            onChange={handleChange}
          />
        </label>

        <label className="big-button">
          🖼️ Import images
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={isDisabled}
            onChange={handleChange}
          />
        </label>
      </div>

      <p>
        {batch.pages.length} / {MAX_PAGES} pages
      </p>

      {isLoading && <p>Loading Photos...</p>}
      {isFull && <p>Finish this scan to start a new one.</p>}
      {message !== "" && <p className="message">{message}</p>}
    </section>
  );
}
