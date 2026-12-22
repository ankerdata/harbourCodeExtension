// Draws "The path of a change" (Contributing page), one SVG per language, into the output folder.
import fs from 'fs';
import path from 'path';
import { cfg } from './config.mjs';

const T = {
  en: ['Open an issue', 'Fork and clone', 'Create a branch', 'Write the change', 'Update the docs', 'Open a pull request', 'CI and review', 'Merged',
    ['describe the idea', 'on GitHub', 'bugfix/80-...', 'with tests', 'docs/ and CHANGELOG', 'to master', 'Linux, Windows, macOS', 'Closes #80']],
  'pt-br': ['Abra uma issue', 'Fork e clone', 'Crie uma branch', 'Escreva a mudança', 'Atualize a doc', 'Abra o pull request', 'CI e revisão', 'Aceito',
    ['descreva a ideia', 'no GitHub', 'bugfix/80-...', 'com testes', 'docs/ e CHANGELOG', 'para a master', 'Linux, Windows, macOS', 'Closes #80']],
  es: ['Abre un issue', 'Fork y clona', 'Crea una rama', 'Escribe el cambio', 'Actualiza la doc', 'Abre el pull request', 'CI y revisión', 'Aceptado',
    ['describe la idea', 'en GitHub', 'bugfix/80-...', 'con pruebas', 'docs/ y CHANGELOG', 'hacia master', 'Linux, Windows, macOS', 'Closes #80']],
  it: ['Apri una issue', 'Fork e clona', 'Crea un branch', 'Scrivi la modifica', 'Aggiorna la doc', 'Apri la pull request', 'CI e revisione', 'Accettata',
    ['descrivi l\'idea', 'su GitHub', 'bugfix/80-...', 'con i test', 'docs/ e CHANGELOG', 'verso master', 'Linux, Windows, macOS', 'Closes #80']],
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&#39;');
const W = 1030, BW = 222, BH = 92, GAP = 34, H = 30 + 2 * BH + 70 + 30;

fs.mkdirSync(cfg.outDir, { recursive: true });
for (const [lang, t] of Object.entries(T)) {
  const titles = t.slice(0, 8), subs = t[8];
  const pos = [];
  let body = '';
  for (let i = 0; i < 8; i++) {
    const row = Math.floor(i / 4); let col = i % 4; if (row === 1) col = 3 - col; // the second row comes back from right to left
    const x = 30 + col * (BW + GAP), y = 30 + row * (BH + 70); pos.push([x, y]);
    const last = i === 7;
    body += `<rect x='${x}' y='${y}' width='${BW}' height='${BH}' rx='14' fill='${last ? '#1a7f37' : '#ffffff'}' stroke='${last ? '#1a7f37' : '#1d74ba'}' stroke-width='2.5'/>`;
    body += `<circle cx='${x + 26}' cy='${y + 28}' r='15' fill='${last ? '#ffffff' : '#1d74ba'}'/><text x='${x + 26}' y='${y + 34}' font-size='16' font-weight='700' text-anchor='middle' fill='${last ? '#1a7f37' : '#ffffff'}'>${last ? '✓' : i + 1}</text>`;
    body += `<text x='${x + 50}' y='${y + 35}' font-size='16' font-weight='700' fill='${last ? '#ffffff' : '#0b2545'}'>${esc(titles[i])}</text>`;
    body += `<text x='${x + 18}' y='${y + 70}' font-size='14.5' fill='${last ? '#e6ffec' : '#4a5a6a'}' font-family='Consolas, monospace'>${esc(subs[i])}</text>`;
  }
  for (let i = 0; i < 7; i++) {
    const [x1, y1] = pos[i], [x2, y2] = pos[i + 1];
    if (y1 === y2) {
      const [a, b] = x2 > x1 ? [[x1 + BW + 6, y1 + BH / 2], [x2 - 8, y2 + BH / 2]] : [[x1 - 6, y1 + BH / 2], [x2 + BW + 8, y2 + BH / 2]];
      body += `<line x1='${a[0]}' y1='${a[1]}' x2='${b[0]}' y2='${b[1]}' stroke='#1d74ba' stroke-width='3' marker-end='url(#arrow)'/>`;
    } else body += `<line x1='${x1 + BW / 2}' y1='${y1 + BH + 6}' x2='${x2 + BW / 2}' y2='${y2 - 8}' stroke='#1d74ba' stroke-width='3' marker-end='url(#arrow)'/>`;
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' width='${W}' height='${H}' font-family='Segoe UI, Helvetica, Arial, sans-serif' role='img' aria-label='${esc(titles.join(' → '))}'>`
    + `<defs><marker id='arrow' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='6' markerHeight='6' orient='auto'><path d='M0,0 L10,5 L0,10 z' fill='#1d74ba'/></marker></defs>`
    + `<rect width='${W}' height='${H}' rx='16' fill='#f3f7fc'/>${body}</svg>`;
  fs.writeFileSync(path.join(cfg.outDir, `contributing-path-${lang}.svg`), svg);
}
console.log('contributing-path-<lang>.svg written to', cfg.outDir);
