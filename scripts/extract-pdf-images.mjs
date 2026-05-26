import fs from "fs";
import path from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdfjsLib = require("./pdfjs/pdf.legacy.js");

pdfjsLib.GlobalWorkerOptions.workerSrc = path.resolve("scripts/pdfjs/pdf.worker.js");

const outDir = path.resolve("my watch/pages/images");
fs.mkdirSync(outDir, { recursive: true });

const data = new Uint8Array(fs.readFileSync("my watch/my watch.pdf"));
const doc = await pdfjsLib.getDocument({ data, verbosity: 0 }).promise;
const page = await doc.getPage(1);
const objs = await page.objs;

const ids = objs._objs ? Object.keys(objs._objs) : [];
let saved = 0;

for (const id of ids) {
  const obj = objs._objs[id];
  if (!obj || !obj.data) continue;
  const isJpeg = obj.filter === "DCTDecode" || obj.mime === "image/jpeg";
  const ext = isJpeg ? "jpg" : "png";
  const buf = Buffer.from(obj.data);
  if (buf.length < 5000) continue;
  saved += 1;
  fs.writeFileSync(path.join(outDir, `img-${String(saved).padStart(2, "0")}.${ext}`), buf);
}

console.log("saved", saved, "to", outDir);
