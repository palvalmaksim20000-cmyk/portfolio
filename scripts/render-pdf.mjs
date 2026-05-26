import fs from "fs";
import path from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdfjsLib = require("./pdfjs/pdf.legacy.js");
const { createCanvas } = require("@napi-rs/canvas");

pdfjsLib.GlobalWorkerOptions.workerSrc = path.resolve("scripts/pdfjs/pdf.worker.js");

class NodeCanvasFactory {
  create(width, height) {
    const canvas = createCanvas(width, height);
    const context = canvas.getContext("2d");
    return { canvas, context };
  }
  reset(canvasAndContext, width, height) {
    canvasAndContext.canvas.width = width;
    canvasAndContext.canvas.height = height;
  }
  destroy(canvasAndContext) {
    canvasAndContext.canvas.width = 0;
    canvasAndContext.canvas.height = 0;
  }
}

const pdfPath = path.resolve("my watch/my watch.pdf");
const outPath = path.resolve("my watch/pages/full-page.png");

const data = new Uint8Array(fs.readFileSync(pdfPath));
const doc = await pdfjsLib.getDocument({ data, verbosity: 0 }).promise;
const page = await doc.getPage(1);
const scale = 1;
const viewport = page.getViewport({ scale });
const canvasFactory = new NodeCanvasFactory();
const { canvas, context } = canvasFactory.create(viewport.width, viewport.height);
await page.render({ canvasContext: context, viewport, canvasFactory }).promise;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, canvas.toBuffer("image/png"));
console.log(`Wrote ${outPath} ${viewport.width}x${viewport.height}`);
