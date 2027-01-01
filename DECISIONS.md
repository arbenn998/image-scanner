# Decisions

Short notes on what we chose and why.

## Phase 0 · Setup

- **ESLint instead of Oxlint.** ESLint is the industry standard, with the most
  documentation and help online. Oxlint is faster, but speed doesn't matter
  for a project this size.
- **Built by hand, step by step.** The code is written in VS Code with guided
  explanations, so every part can be understood and explained, not just used.
- **LF line endings via `.gitattributes`.** Keeps the Git history clean when
  working on Windows.
- **Conventional Commits** (`feat:`, `fix:`, `docs:`, `chore:`…). Makes the
  history easy to read and shows what each commit is for.

## Phase 1 · Batch and Input

- **`previewUrl` stored on each page.** An `<img>` needs a URL, not a Blob. Creating the
  URL once per page (and revoking it on delete) avoids leaking memory.
- **Reducer in its own file (`batchReducer.ts`), separate from the React Context.**
  Plain TypeScript with no React, so it can be tested on its own.
- **Vitest for unit tests.** Works with Vite's setup out of the box, no extra config.
- **Context and `useBatch` in `batchContext.ts`, provider in `batchStore.tsx`.**
  Fast refresh needs component files to export only components.
- **Preview URLs are freed in the provider, not in the reducer.** Freeing memory is a
  side effect, and a reducer should only calculate.
- **The add buttons are their own component (`AddPhotos.tsx`).** Two screens need them,
  so they are written once. The limit message is part of it.
- **One start screen, not two.** The buttons and the previews are on the same screen, so
  the user sees everything at once.

## Phase 2 · Manual Scan

- **OpenCV installed with npm, not copied into `public/`.** Git stays small, the version is
  written in `package.json`, and TypeScript knows its functions. It is still part of the app.
- **Exact OpenCV version (`--save-exact`).** An automatic update could break the scanner.
- **The corners are sorted in Phase 3, not now.** The handles already start in the right
  order. Sorting is needed when OpenCV finds the corners itself, in any order.
