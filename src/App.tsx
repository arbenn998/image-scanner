import { useEffect, useState } from "react";
import { AddPhotos } from "./components/AddPhotos";
import { PageList } from "./components/PageList";
import { prepareScanner } from "./imaging/scannerClient";
import { AdjustScreen } from "./screens/AdjustScreen";
import { useBatch } from "./state/batchContext";

function App() {
  const { batch } = useBatch();

  // The id of the page that is open. null = no page is open.
  const [openPageId, setOpenPageId] = useState<string | null>(null);

  // Is the background helper ready to work?
  const [isScannerReady, setIsScannerReady] = useState(false);

  // When the app starts, ask the helper to get ready.
  useEffect(() => {
    prepareScanner().then(() => setIsScannerReady(true));
  }, []);

  // Look for the page with that id. Not found? Then openPage is undefined.
  const openPage = batch.pages.find((page) => page.id === openPageId);

  // A page is open: show only that page, and stop here.
  if (openPage) {
    return <AdjustScreen page={openPage} onBack={() => setOpenPageId(null)} />;
  }

  // No page is open: show the start screen.
  return (
    <main className="app">
      <h1>Image Scanner</h1>
      <p>Take a photo of a paper, or import one. Up to 5 pages per scan.</p>
      <p>{isScannerReady ? "✅ Scanner ready" : "Preparing scanner..."}</p>
      <AddPhotos />
      <PageList onOpenPage={setOpenPageId} />
    </main>
  );
}

export default App;
