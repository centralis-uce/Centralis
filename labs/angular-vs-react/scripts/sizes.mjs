// Prints the size of every JavaScript file of a build as a Markdown table.
// Angular (default): node scripts/sizes.mjs
// React:             node scripts/sizes.mjs ../../apps/web/dist/assets
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const dir = new URL(`file:///${process.cwd().replace(/\\/g, '/')}/${process.argv[2] ?? 'dist/angular-vs-react/browser'}/`);
const kb = (bytes) => (bytes / 1024).toFixed(1);

const rows = readdirSync(dir)
  .filter((file) => file.endsWith('.js'))
  .map((file) => {
    const content = readFileSync(new URL(file, dir));
    return { file, raw: content.length, gzip: gzipSync(content).length };
  })
  .sort((a, b) => b.gzip - a.gzip);

const total = rows.reduce((sum, row) => ({ raw: sum.raw + row.raw, gzip: sum.gzip + row.gzip }), { raw: 0, gzip: 0 });

console.log('| File | Raw (KB) | Gzip (KB) |');
console.log('|---|---:|---:|');
rows.forEach((row) => console.log(`| ${row.file} | ${kb(row.raw)} | ${kb(row.gzip)} |`));
console.log(`| **Total** | **${kb(total.raw)}** | **${kb(total.gzip)}** |`);
