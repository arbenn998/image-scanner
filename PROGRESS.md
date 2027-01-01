# Progress

## Current status

- **Phase:** 2 · Manual scan
- **Last finished:** Phase 2, Step 10 (let the worker straighten the page)
- **Next:** Phase 2, Step 11 (add a "Straighten" button and show the result)

## Phase 0 · Tools and setup ✅

- [x] **Step 1:** Node, npm and Git installed
- [x] **Step 2:** Project created with Vite (React + TypeScript)
- [x] **Step 3:** Demo content removed
- [x] **Step 4:** Git repository and first commits
- [x] **Step 5:** Repository published to GitHub

## Phase 1 · Batch and input ✅

- [x] **Step 1:** Data types (`types.ts`)
- [x] **Step 2:** Batch reducer with the 5-page limit, and its tests
- [x] **Step 3:** Batch shared with all screens (React Context)
- [x] **Step 4:** Photo size calculation (`geometry.ts`), and its tests
- [x] **Step 5:** Load a real photo (`loadImage.ts`)
- [x] **Step 6:** Home screen with "Take photo" and "Import images"
- [x] **Step 7:** Show the photos as small previews, with delete buttons
- [x] **Step 8:** Pull Request to `main`

## Phase 2 · Manual Scan

- [x] **Step 1:** Calculate where the 4 corners start (`geometry.ts`), and its tests
- [x] **Step 2:** Remember the corners of each page (reducer), and its tests
- [x] **Step 3:** Open one page on its own screen (`AdjustScreen.tsx`)
- [x] **Step 4:** Draw the 4 corners on the photo (`CornerEditor.tsx`)
- [x] **Step 5:** Drag the corners
- [x] **Step 6:** Create the Web Worker and send it a first message
- [x] **Step 7:** Load OpenCV inside the worker
- [x] **Step 8:** Calculate the size of the straight page (`geometry.ts`), and its tests
- [x] **Step 9:** Straighten the page with OpenCV (`straighten.ts`), and its test
- [x] **Step 10:** Let the worker straighten the page
- [ ] **Step 11:** Add a "Straighten" button and show the result
- [ ] **Step 12:** Show a message if OpenCV can't be loaded
- [ ] **Step 13:** Pull Request to `main`

## Notes

- Check for problems with `npm run lint` and `npm run build`.
