export type Point = {
  x: number;
  y: number;
};

export type Corners = [Point, Point, Point, Point];

export type Filter = "original" | "grayscale" | "bw";

export type Page = {
  id: string;
  original: Blob;
  previewUrl: string;
  width: number;
  height: number;
  corners: Corners | null;
  filter: Filter;
  scanned: Blob | null;
};

export type Batch = {
  pages: Page[];
};

/** A message from the app to the Web Worker. */
export type ScannerRequest =
  | { type: "PREPARE" }
  | { type: "SCAN"; id: number; photo: Blob; corners: Corners };

/** A message from the Web Worker back to the app. */
export type ScannerAnswer =
  | { type: "READY" }
  | { type: "SCANNED"; id: number; page: Blob };
