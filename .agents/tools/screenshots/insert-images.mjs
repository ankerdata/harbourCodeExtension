// Copies the images to docs/public/images and places them in the pages of the 4 languages, as
// listed in images.json. An image already in a page is left as it is (running again is safe).
// Usage: node insert-images.mjs [image names...]   (default: every image of images.json)
import fs from 'fs';
import path from 'path';
import { cfg, HERE, REPO } from './config.mjs';

const DOCS = path.join(REPO, 'docs');
const LANGS = { en: '', 'pt-br': 'pt-br/', es: 'es/', it: 'it/' };
const spec = JSON.parse(fs.readFileSync(path.join(HERE, 'images.json'), 'utf8')).images;
const only = process.argv.slice(2);

/** Blocks of lines [a, b): separated by blank lines, keeping code fences, containers and indented continuations whole. */
function blocks(lines, a, b) {
  const out = []; let start = null, fence = false;
  for (let i = a; i < b; i++) {
    const t = lines[i].trim();
    if (t.startsWith('```') || t.startsWith(':::')) { if (start === null) start = i; if (t.startsWith('```')) fence = !fence; continue; }
    if (!t && !fence) {
      let next = i + 1; while (next < b && !lines[next].trim()) next++;
      const continues = start !== null && next < b && /^[ \t]/.test(lines[next]);
      if (start !== null && !continues) { out.push([start, i]); start = null; }
    } else if (start === null) start = i;
  }
  if (start !== null) out.push([start, b]);
  return out;
}

/** Line where an image goes: section = index of its "## " heading (-1: before the first). */
function place(lines, section, position) {
  const heads = lines.map((l, i) => (l.startsWith('## ') ? i : -1)).filter((i) => i >= 0);
  const title = lines.findIndex((l) => l.startsWith('# '));
  const a = section >= 0 ? heads[section] + 1 : title + 1;
  const b = section + 1 < heads.length ? heads[section + 1] : lines.length;
  const bl = blocks(lines, a, section === -1 ? (heads[0] ?? lines.length) : b);
  if (!bl.length) throw new Error(`empty section ${section}`);
  if (position === 'start') return bl[0][0];
  if (position === 'end') return bl[bl.length - 1][1];
  const n = Number(/^after-block-(\d+)$/.exec(position)?.[1]);
  if (Number.isNaN(n) || !bl[n]) throw new Error(`bad position ${position}`);
  return bl[n][1];
}

fs.mkdirSync(path.join(DOCS, 'public', 'images'), { recursive: true });
const byFile = new Map();
for (const item of spec) {
  if (only.length && !only.some((o) => item.image.startsWith(o))) continue;
  for (const [lang, prefix] of Object.entries(LANGS)) {
    const file = item.image.replace('{lang}', lang);
    const src = path.join(cfg.outDir, file);
    if (!fs.existsSync(src)) { console.log(`  missing ${file} in ${cfg.outDir} (run the scenes first)`); continue; }
    fs.copyFileSync(src, path.join(DOCS, 'public', 'images', file));
    const page = path.join(DOCS, `${prefix}${item.page}.md`);
    if (!item.alt[lang] || !fs.existsSync(page)) continue;
    if (!byFile.has(page)) byFile.set(page, []);
    byFile.get(page).push({ ...item, file, alt: item.alt[lang] });
  }
}
for (const [page, items] of byFile) {
  let lines = fs.readFileSync(page, 'utf8').split('\n');
  const spots = items
    .filter((it) => !lines.some((l) => l.includes(`(/images/${it.file})`)))
    .map((it, k) => ({ at: place(lines, it.section, it.position), k, it }));
  // from the bottom up, so earlier positions stay valid; same position keeps the order of images.json
  for (const { at, it } of spots.sort((x, y) => y.at - x.at || y.k - x.k)) {
    const md = `[![${it.alt}](/images/${it.file})](/images/${it.file})`;
    lines.splice(at, 0, '', md);
  }
  // a blank line after every image (a table glued to it would stop being a table)
  lines = lines.flatMap((l, i) => (l.startsWith('[![') && l.includes('](/images/') && lines[i + 1]?.trim() ? [l, ''] : [l]));
  fs.writeFileSync(page, lines.join('\n'));
  if (spots.length) console.log(`${path.relative(REPO, page)}: ${spots.length} image(s)`);
}
