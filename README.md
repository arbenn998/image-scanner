# Image Scanner

A free document scanner that runs in the browser. Take a photo of a paper or import one,
and the app finds the page edges, straightens it and lets you download it as a PDF or JPG.

No ads, no account and no server: photos never leave your device.

**Status:** work in progress. I'm building it step by step as a learning and portfolio
project. See [PROGRESS.md](PROGRESS.md) for where it stands.

## Planned features

- Take a photo or import up to 5 images per scan
- Automatic page edge detection with OpenCV.js, running in a Web Worker
- Drag the 4 corners to correct the detection by hand
- Perspective correction, so the photo looks like a real scan
- Filters: original, grayscale, black and white
- Export as PDF or JPG
- Installable and usable offline (PWA)

## Tech

React, TypeScript, Vite, OpenCV.js, pdf-lib, JSZip

## Run it locally

```bash
npm install
npm run dev
```

## Docs

- [ARCHITECTURE.md](ARCHITECTURE.md): how the app is built
- [DECISIONS.md](DECISIONS.md): what I chose and why
