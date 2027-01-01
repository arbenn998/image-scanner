// Shows ONE page, big, on its own screen, with its 4 corners.
import { CornerEditor } from "../components/CornerEditor";
import { startingCorners } from "../imaging/geometry";
import { useBatch } from "../state/batchContext";
import type { Page } from "../types";

// What this component needs to receive.
type AdjustScreenProps = {
  page: Page;
  onBack: () => void;
};

export function AdjustScreen({ page, onBack }: AdjustScreenProps) {
  const { setCorners } = useBatch();
  // Use the corners the page already has. None yet? Use the starting corners.
  const corners = page.corners ?? startingCorners(page);
  return (
    <main className="app">
      <button type="button" className="back-button" onClick={onBack}>
        ← Back
      </button>

      <h1>Adjust page</h1>

      <p>Drag the 4 circles to the corners of the paper</p>

      <CornerEditor
        page={page}
        corners={corners}
        onChange={(newCorners) => setCorners(page.id, newCorners)}
      />
    </main>
  );
}
