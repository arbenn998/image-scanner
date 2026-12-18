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
