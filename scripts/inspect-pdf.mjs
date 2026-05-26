import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";

const pdfjs = await import(pathToFileURL(path.resolve("scripts/pdfjs/pdf.mjs")).href);
pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(
  path.resolve("scripts/pdfjs/pdf.worker.mjs")
).href;

const data = new Uint8Array(fs.readFileSync("my watch/my watch.pdf"));
const doc = await pdfjs.getDocument({ data }).promise;
const page = await doc.getPage(1);
const viewport = page.getViewport({ scale: 1 });
console.log("pages:", doc.numPages);
console.log("size:", viewport.width, "x", viewport.height);

const ops = await page.getOperatorList();
let images = 0;
for (const fn of ops.fnArray) {
  if (fn === pdfjs.OPS.paintImageXObject || fn === pdfjs.OPS.paintJpegXObject) images++;
}
console.log("image ops:", images);
