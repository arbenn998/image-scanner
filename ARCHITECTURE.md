# ARCHITECTURE.md — Free Document Scanner (PWA)

> This file describes the whole app: what it does, how it is built, and in which order.
> It is written in beginner-friendly terms on purpose. The owner of this project is
> learning while building, so **every part should be understandable, not just working.**

---

## 1. What the app is

A free document scanner that runs in the web browser (on a phone, tablet or computer).
You take a photo of a paper (or import a photo), the app finds the edges of the page,
straightens it so it looks like it went through a real scanner, cleans it up, and lets
you download it as a **PDF** or **JPG**.

- No ads, no account, no subscription.
- **No server.** Everything happens on the device. Photos never leave the phone/tablet.
- Maximum **5 pages per batch**. For more pages, finish the batch and start a new one.

---

## 2. The big picture

```
┌──────────────────────────── THE BROWSER (on your device) ───────────────────────────┐
│                                                                                     │
│   ┌──────────────┐    photos     ┌────────────────────┐   corners +   ┌──────────┐  │
│   │  Home screen │ ────────────► │   Batch (max 5)    │ ─── image ──► │  Worker  │  │
│   │ Take / Import│               │ the pages in memory│ ◄── result ── │ (OpenCV) │  │
│   └──────────────┘               └────────────────────┘               └──────────┘  │
│                                           │                                         │
│                                           ▼                                         │
│                                  ┌──────────────────┐                               │
│                                  │ Export: PDF / JPG│ ──► file downloaded           │
│                                  └──────────────────┘                               │
└─────────────────────────────────────────────────────────────────────────────────────┘
                      Nothing is sent to any server. There is no server.
```

**In plain words:**

1. The **user interface** (the screens and buttons) is made with React.
2. The **pages** the user is scanning are kept in the app's memory while they work.
3. The **heavy image work** (finding edges, straightening) is done by **OpenCV** inside a
   **Web Worker**, which is a separate background helper, so the screen never freezes.
4. The **export** part turns the finished pages into a PDF or JPG files and downloads them.

---

## 3. The tools (tech stack), and what each one literally does

| Tool                | What it literally is                                                                                                                                                   | Why we use it                                                                            |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **Vite**            | A program that starts a local test website on your computer and, at the end, packs your code into small files for the internet.                                        | Fast and simple. Recommended way to start a React project today.                         |
| **React**           | A JavaScript library for building screens out of small reusable pieces called _components_ (a button, a page preview, a screen).                                       | You already know it.                                                                     |
| **TypeScript**      | JavaScript with _types_. You write down what shape your data has (e.g. "a page has an id, an image, and 4 corners"), and the editor warns you when you make a mistake. | Catches bugs before you run the app. Good to show employers.                             |
| **OpenCV.js**       | A huge, famous image-processing library (originally C++), compiled so it runs in the browser.                                                                          | Finds the page edges and straightens the page.                                           |
| **Web Worker**      | A built-in browser feature: a second JavaScript "thread" (a worker running in the background) that does heavy work without blocking the screen.                        | OpenCV is slow on big photos. Without a worker the app would freeze for a second or two. |
| **pdf-lib**         | A library that creates PDF files in JavaScript.                                                                                                                        | Builds the PDF in the browser.                                                           |
| **JSZip**           | A library that creates `.zip` files in JavaScript.                                                                                                                     | Browsers often block several downloads at once, so multiple JPGs go in one ZIP.          |
| **vite-plugin-pwa** | A plugin that makes the website installable (icon on the home screen) and able to work offline.                                                                        | Makes it feel like a real app.                                                           |
| **Vitest**          | A tool that runs _tests_: small pieces of code that check your other code gives the right answer.                                                                      | Proves the important functions work.                                                     |

**Not used (on purpose):** no backend, no database server, no login, no Redux (too much for this size),
no UI kit at first (plain CSS is enough and easier to understand).

---

## 4. Folder structure

```
doc-scanner/
├── ARCHITECTURE.md        ← this file
├── CLAUDE.md              ← rules for Claude Code (see section 13)
├── DECISIONS.md           ← short notes: "we chose X because Y"
├── public/
│   └── icons/             ← app icons for the home screen
└── src/
    ├── main.tsx           ← the entry point: the first file that runs, it starts React
    ├── App.tsx            ← decides which screen is shown
    ├── types.ts           ← the shapes of our data (see section 6)
    ├── state/
    │   ├── batchReducer.ts  ← the reducer: all batch changes + the 5-page limit (no React)
    │   ├── batchContext.ts  ← the Context + the useBatch hook that screens call
    │   └── batchStore.tsx   ← BatchProvider: holds the batch, frees preview URLs
    ├── screens/
    │   ├── HomeScreen.tsx     ← two big buttons: Take photo / Import images
    │   ├── BatchScreen.tsx    ← preview strip of pages, add/delete, go to scan
    │   ├── AdjustScreen.tsx   ← drag the 4 corners, pick a filter
    │   └── ExportScreen.tsx   ← choose PDF or JPG and download
    ├── components/
    │   ├── PageThumbnail.tsx  ← small preview of one page, with a delete button
    │   ├── CornerEditor.tsx   ← image with 4 draggable corner handles
    │   └── AddPhotos.tsx      ← "the two big buttons + the 5-page limit message
    │   └── PageList.tsx       ← all the pages of the batch
    ├── imaging/
    │   ├── loadImage.ts       ← reads a photo file, fixes rotation, shrinks if huge
    │   ├── scanner.worker.ts  ← the Web Worker: loads OpenCV and does the heavy work
    │   ├── scannerClient.ts   ← simple functions the screens call to talk to the worker
    │   ├── straighten.ts      ← cuts out the paper and makes it straight (OpenCV)
    │   └── geometry.ts        ← math helpers: order corners, scale corners, page size
    └── export/
        ├── toPdf.ts           ← pages → one PDF file
        ├── toJpg.ts           ← pages → JPG files (ZIP if more than one)
        └── download.ts        ← makes the browser download a file
```

**The rule behind this structure:** screens don't do math, and math doesn't know about screens.
`imaging/` and `export/` are plain TypeScript with no React in them, so they are easy to test
and easy to explain.

---

## 5. Screens and user flow

```
 HomeScreen ──(take or import)──► BatchScreen ──(Scan)──► AdjustScreen (one page at a time)
     ▲                               │  ▲                        │
     │                               │  └──(add more, max 5)─────┘
     │                               ▼
     └──────(New batch)─────── ExportScreen ──► PDF or JPG/ZIP downloaded
```

1. **Start screen (`App.tsx`):** two big buttons, **📷 Take photo** and **🖼️ Import images**,
   and a page counter ("3 / 5"). At 5 pages, the buttons are disabled.
2. **Same screen, below the buttons:** all pages as small previews, each with a delete button.
3. **AdjustScreen:** for each page, shows the photo with 4 corner handles placed automatically.
   The user can drag them if they're wrong, then pick a filter: **Original / Grayscale / B&W**.
4. **ExportScreen:** **Download PDF** (all pages in one file) or **Download JPG**
   (one file, or a ZIP if several pages). Then **New batch** clears everything.

### How "Take photo" works (phase 1)

We use a normal file input with special settings:

```html
<input type="file" accept="image/*" capture="environment" />
```

- `accept="image/*"` means only images.
- `capture="environment"` means "open the back camera" on phones and tablets.

This opens the device's **own camera app**, which takes better photos (autofocus, flash,
full resolution) than a live camera inside a web page. A live camera view with edges drawn
in real time is a possible later feature.

"Import images" is the same input **without** `capture` and **with** `multiple`,
so the user can pick several images from the gallery.

### The 5-page rule, exactly

- One batch = max 5 pages, counting photos and imports together.
- If the user selects more images than there is room for, keep the first ones that fit and
  show: _"Maximum 5 images per scan. The first N were added."_
- At 5 pages, the add buttons are disabled with a hint: _"Finish this scan to start a new one."_
- The limit is one constant, `MAX_PAGES = 5`, in one place, so it's easy to change later.

---

## 6. The data (TypeScript types)

```ts
// A point on the image: x = pixels from the left, y = pixels from the top.
type Point = { x: number; y: number };

// The 4 corners of the paper, always in this order (clockwise from top-left).
type Corners = [Point, Point, Point, Point]; // topLeft, topRight, bottomRight, bottomLeft

type Filter = "original" | "grayscale" | "bw";

type Page = {
  id: string; // unique id, e.g. from crypto.randomUUID()
  original: Blob; // the photo as the user gave it (after rotation fix + resize)
  width: number; // size of `original` in pixels
  height: number;
  corners: Corners | null; // null = not detected yet
  filter: Filter;
  scanned: Blob | null; // the final straightened + filtered image (JPG). null = not done yet
  previewUrl: string;
};

type Batch = { pages: Page[] }; // never more than MAX_PAGES
```

**Literal meaning:** a _Blob_ is just "a chunk of file data in memory", like a file that hasn't
been saved anywhere yet.

---

## 7. State: where the batch lives

We use React's built-in tools: **`useReducer` + Context**.

- A **reducer** is one function that receives _the current batch_ and _an action_
  (like `ADD_PAGES` or `DELETE_PAGE`) and returns _the new batch_. All changes go through
  this one function, so it's easy to follow what happened and easy to test.
- **Context** lets any screen read the batch without passing it through every component.

Actions: `ADD_PAGES`, `DELETE_PAGE`, `SET_CORNERS`, `SET_FILTER`, `SET_SCANNED`, `RESET`.
The `ADD_PAGES` action is where the 5-page limit is enforced.

**Saving between visits:** not in version 1. When you close the app, the batch is gone.
(Later option: save to **IndexedDB**, which is a database built into the browser, using a
library called **Dexie**.)

---

## 8. The image pipeline (the important part)

This is what turns a photo into a "scan". Each step, literally:

### Step 0: Load the photo (`loadImage.ts`, main thread)

1. **Fix rotation.** Phone photos often contain a hidden "rotate me" note (called EXIF).
   `createImageBitmap(file, { imageOrientation: 'from-image' })` applies it, so the photo
   isn't sideways.
2. **Shrink huge photos.** A tablet photo can be 4000×3000 px or more. We resize so the
   longest side is max **2000 px**. That is still sharp for A4 documents and uses much less memory.

### Step 1: Find the page edges (worker, OpenCV)

We do detection on a **small copy** (longest side ~800 px), because it's much faster and edges
don't need full detail.

1. **Grayscale.** Remove colors and keep only brightness. Edges are about light vs dark.
2. **Blur** (Gaussian blur). Slightly smudge the image so tiny details (text, paper texture)
   don't look like edges.
3. **Canny edge detection.** Marks pixels where brightness changes sharply, giving a
   black image with white lines where edges are.
4. **Dilate.** Makes the white lines a bit thicker so small gaps in the paper's outline close.
5. **Find contours.** A _contour_ is a closed outline around a shape. OpenCV lists all of them.
6. **Simplify each contour** (`approxPolyDP`). Turns a wobbly outline into a few straight lines.
   If it ends up with **exactly 4 corners**, it might be our paper.
7. **Pick the biggest 4-cornered shape** that covers a reasonable part of the image
   (e.g. at least 20%). That's the page.
8. **Scale the corners back up** to the full-size image. If the small copy was 2.5× smaller,
   multiply every x and y by 2.5.
9. **If nothing is found:** use the full image borders as corners (slightly inset)
   and let the user drag them. The app never gets stuck.

### Step 2: The user checks the corners (main thread, `CornerEditor`)

The image is shown with 4 round handles. Dragging a handle updates the corner.
Screen coordinates ≠ image coordinates (the image is shown smaller), so `geometry.ts`
converts between them.

### Step 3: Straighten the page (worker, OpenCV)

1. **Order the corners** (top-left, top-right, bottom-right, bottom-left). The math:
   top-left has the smallest `x + y`, bottom-right has the largest `x + y`, and so on.
2. **Work out the output size:** width = the longer of the top and bottom edges,
   height = the longer of the left and right edges.
3. **Perspective transform** (`getPerspectiveTransform` + `warpPerspective`). Imagine the paper
   is a rubber sheet: we pin its 4 corners to the 4 corners of a clean rectangle and stretch.
   That removes the angle the photo was taken from.

### Step 4: Apply the filter (worker, OpenCV)

- **Original:** unchanged colors (light contrast boost optional).
- **Grayscale:** no colors.
- **B&W:** _adaptive threshold_. Each pixel becomes pure black or pure white, comparing it to its
  **neighbourhood** rather than the whole page, so shadows and uneven light don't ruin it.
  This gives the classic "scanner" look.

### Step 5: Save the result

The final image is converted to a **JPG** (quality ~0.85) and stored in `page.scanned`.

### Talking to the worker

The screen and the worker can't share variables. They send **messages** to each other.
`scannerClient.ts` hides this behind simple async functions:

```ts
detectCorners(image): Promise<Corners | null>
scanPage(image, corners, filter): Promise<Blob>
```

Inside, each message has an `id` so the answer can be matched to the right question.

### Loading OpenCV

OpenCV is installed with npm (`@techstark/opencv-js`). Vite packs it **into the worker file**
(about 15 MB, about 4 MB compressed). It is loaded **once**, when the app starts. While it
loads, show a small "Preparing scanner…" text. Because it is part of the app, the PWA can
store it, so it works offline after the first visit.

---

## 9. Export

### PDF (`toPdf.ts`, pdf-lib)

- One PDF, one page per scanned image, in batch order.
- Each PDF page is **A4** (595 × 842 points). The image is scaled to fit, centered, aspect ratio kept.
- File name: `scan-YYYY-MM-DD-HHMM.pdf`.

### JPG (`toJpg.ts`, JSZip)

- 1 page → download `scan-...-1.jpg` directly.
- 2–5 pages → put `scan-...-1.jpg`, `-2.jpg`, … in one `scan-....zip`.

### Why no PNG

For photos of documents, PNG files are 3–5× bigger than JPG and look the same.
PNG could be added later for the B&W filter, where it stays small and perfectly sharp.

### Downloading (`download.ts`)

Create a temporary link to the Blob (`URL.createObjectURL`), "click" it from code, then
remove the link (`URL.revokeObjectURL`) so the memory is freed.

---

## 10. Errors and edge cases to handle

| Situation                                                         | What the app does                                     |
| ----------------------------------------------------------------- | ----------------------------------------------------- |
| User selects 8 images                                             | Adds the first ones that fit, shows the limit message |
| Edges not found                                                   | Uses image borders as corners, user adjusts by hand   |
| File is not an image / can't be read (e.g. HEIC on some browsers) | Skip it, show "This file couldn't be opened"          |
| OpenCV failed to load                                             | Show an error with a "Try again" button               |
| Very dark / blurry photo                                          | Still works. Suggest the B&W filter or retaking       |
| User leaves mid-batch                                             | Batch is lost (v1). Acceptable for now                |

---

## 11. Performance and memory (why it won't crash on a tablet)

- Photos are shrunk to max 2000 px when loaded.
- Edge detection runs on an ~800 px copy.
- Heavy work happens in the worker, so the screen stays smooth.
- OpenCV images (`cv.Mat`) are **not cleaned up automatically**. Every `Mat` must be
  deleted with `.delete()` when done, or memory leaks. This is the #1 OpenCV.js mistake.
- Temporary preview URLs are revoked when a page is deleted.
- The 5-page limit also keeps memory use safe.

---

## 12. Testing

**Automatic tests (Vitest)** for the pure logic:

- `geometry.ts`: corner ordering, scaling, output size.
- The reducer: adding 7 pages to an empty batch keeps 5, deleting works, reset works.
- Export: a 3-page batch produces a PDF with 3 pages.

**Manual test checklist** with real paper:

- [ ] Invoice on a dark desk
- [ ] Crumpled delivery note
- [ ] Photo taken at a strong angle
- [ ] Bad lighting / shadow across the page
- [ ] Paper on a white table (hard: low contrast)
- [ ] Portrait and landscape photos
- [ ] Import 7 images → 5 added + message
- [ ] Works offline after first visit (PWA)

---

## 13. Build phases

Each phase ends with something that **works and can be tested on the tablet**, a **git commit**,
and a few lines in `DECISIONS.md`.

| Phase                     | What gets built                                                                                                   | What you learn                                                    |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **1. Setup + input**      | Vite + React + TS project, HomeScreen, take/import, batch with 5-page limit, BatchScreen with thumbnails & delete | Project setup, components, file inputs, reducer, TypeScript types |
| **2. Manual scan**        | CornerEditor (drag 4 corners), perspective straightening with OpenCV in a worker                                  | Web Workers, messages, coordinate systems, perspective transform  |
| **3. Auto edges**         | Automatic corner detection (section 8, step 1) + fallback                                                         | Real computer vision: grayscale, blur, Canny, contours            |
| **4. Filters**            | Original / Grayscale / B&W                                                                                        | Adaptive threshold, image processing basics                       |
| **5. Export**             | PDF, JPG, ZIP download                                                                                            | Generating files in the browser, Blobs                            |
| **6. PWA + deploy**       | Installable app, offline, hosted on Vercel/Netlify, tested on the tablet                                          | Service workers, caching, deployment, HTTPS                       |
| **7. Polish + portfolio** | Tests, README with GIF and before/after images, pipeline diagram                                                  | Testing, documentation, presenting your work                      |

**Phase 2 before phase 3 on purpose:** straightening with corners the user places by hand is
simpler. Once that works, automatic detection just _fills in_ the corners.

---

## 14. Rules for Claude Code (copy into CLAUDE.md)

1. **Read this file first.** Follow its structure. If something should change, propose it and
   explain why before doing it.
2. **One phase at a time.** Don't start the next phase until the owner says so.
3. **Explain like to a beginner, literally.** After each phase, explain the key files: what each
   part does, why it's done that way, and what would break without it. Avoid jargon or define it.
4. **No new libraries** beyond those in section 3 without asking first.
5. **Keep it simple.** Prefer readable code over clever code. Small functions, clear names,
   comments explaining _why_, not _what_.
6. **Always `.delete()` OpenCV Mats.**
7. **After each phase:** say how to test it (on computer and on the tablet), suggest a commit
   message, and add 2–4 lines to `DECISIONS.md`.
8. **No data leaves the device.** No analytics, no external requests at runtime.

---

## 15. Small glossary

- **Component:** a reusable piece of the screen in React (a button, a card, a whole screen).
- **State:** data the app remembers right now and that changes the screen when it changes.
- **Reducer:** one function that takes the current state and an action and returns the new state.
- **Blob:** file data kept in memory.
- **Web Worker:** a background helper that runs code without freezing the screen.
- **Contour:** the outline around a shape in an image.
- **Perspective transform:** stretching a tilted shape back into a flat rectangle.
- **Threshold:** turning each pixel into pure black or white based on a brightness limit.
- **PWA:** a website that can be installed like an app and work offline.
- **Service worker:** the PWA's background helper that saves files so the app works offline
  (a different thing from our Web Worker).
- **Deploy:** putting the app on the internet so it has a real address.
