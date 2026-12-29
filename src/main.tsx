import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BatchProvider } from "./state/batchStore.tsx";

// The "!" tells TypeScript: "trust me, this element exists" (it's in index.html).
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BatchProvider>
      <App />
    </BatchProvider>
  </StrictMode>,
);
