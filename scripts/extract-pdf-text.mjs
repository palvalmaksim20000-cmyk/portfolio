import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";

const pdfjs = await import(pathToFileURL(path.resolve("scripts/pdfjs/pdf.mjs")).href);
pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(
  path.resolve("scripts/pdfjs/pdf.worker.mjs")
).href;

const data = new Uint8Array(fs.readFileSync("my watch/my watch.pdf"));
const doc = await pdfjs.getDocument({ data }).promise;

const out = { numPages: doc.numPages, pages: [] };

for (let i = 1; i <= doc.numPages; i++) {
  const page = await doc.getPage(i);
  const tc = await page.getTextContent();
  const items = tc.items.map((item) => ({
    str: item.str,
    x: Math.round(item.transform[4]),
    y: Math.round(item.transform[5]),
    font: item.fontName,
  }));
  const text = items.map((x) => x.str).join(" ").replace(/\s+/g, " ").trim();
  out.pages.push({ page: i, text, items });
  console.log(`\n=== PAGE ${i} ===\n${text}\n`);
}

fs.writeFileSync("my watch/pdf-text.json", JSON.stringify(out, null, 2));
console.log(`\nSaved my watch/pdf-text.json (${doc.numPages} pages)`);
