import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // Give the tests OpenCV exactly as it is. Without this line, Vitest wraps
    // it in an extra layer, and "await opencv" stops working.
    deps: { interopDefault: false },
  },
});
