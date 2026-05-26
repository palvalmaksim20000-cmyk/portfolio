import fs from "fs";
import path from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdfjsLib = require("pdfjs-dist/legacy/build/pdf.js");
const { createCanvas } = require("@napi-rs/canvas");

const pdfPath = path.resolve("my watch/my watch.pdf");
const outDir = path.resolve("my watch/pages");

const data = new Uint8Array(fs.readFileSync(pdfPath));
const doc = await pdfjsLib.getDocument({ data, verbosity: 0 }).promise;

fs.mkdirSync(outDir, { recursive: true });

for (let i = 1; i <= doc.numPages; i++) {
  const page = await doc.getPage(i);
  const scale = 2;
  const viewport = page.getViewport({ scale });
  const canvas = createCanvas(viewport.width, viewport.height);
  const ctx = canvas.getContext("2d");
  await page.render({ canvasContext: ctx, viewport }).promise;
  const out = path.join(outDir, `page-${String(i).padStart(2, "0")}.png`);
  fs.writeFileSync(out, canvas.toBuffer("image/png"));
  console.log(`Wrote ${out} (${viewport.width}x${viewport.height})`);
}

console.log(`Total pages: ${doc.numPages}`);
