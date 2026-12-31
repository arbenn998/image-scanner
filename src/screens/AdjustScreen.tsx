// Shows ONE page, big, on its own screen. Later, the corners go here.
import type { Page } from "../types";

// What this component needs to receive.
type AdjustScreenProps = {
  page: Page;
  onBack: () => void;
};

export function AdjustScreen({ page, onBack }: AdjustScreenProps) {
  return (
    <main className="app">
      <button type="button" className="back-button" onClick={onBack}>
        ← Back
      </button>

      <h1>Adjust page</h1>

      <img className="adjust-photo" src={page.previewUrl} alt="The open page" />
    </main>
  );
}
