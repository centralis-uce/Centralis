// Prints the size of every JavaScript chunk in dist/assets as a Markdown table.
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const dir = new URL('../dist/assets/', import.meta.url);
const kb = (bytes) => (bytes / 1024).toFixed(1);

const rows = readdirSync(dir)
  .filter((file) => file.endsWith('.js'))
  .map((file) => {
    const content = readFileSync(new URL(file, dir));
    return { file: file.replace(/-[\w-]{8}\.js$/, '.js'), raw: content.length, gzip: gzipSync(content).length };
  })
  .sort((a, b) => b.gzip - a.gzip);

console.log('| Chunk | Raw (KB) | Gzip (KB) |');
console.log('|---|---:|---:|');
rows.forEach((row) => console.log(`| ${row.file} | ${kb(row.raw)} | ${kb(row.gzip)} |`));
