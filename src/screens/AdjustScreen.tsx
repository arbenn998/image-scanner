// Shows ONE page, big, on its own screen, with its 4 corners.
import { CornerEditor } from "../components/CornerEditor";
import { startingCorners } from "../imaging/geometry";
import type { Page } from "../types";

// What this component needs to receive.
type AdjustScreenProps = {
  page: Page;
  onBack: () => void;
};

export function AdjustScreen({ page, onBack }: AdjustScreenProps) {
  // Use the corners the page already has. None yet? Use the starting corners.
  const corners = page.corners ?? startingCorners(page);
  return (
    <main className="app">
      <button type="button" className="back-button" onClick={onBack}>
        ← Back
      </button>

      <h1>Adjust page</h1>

      <CornerEditor page={page} corners={corners} />
    </main>
  );
}
