// Motion scenes for the README/site hero video. Each scene receives { page, lang, start }:
// run any setup (opening files, reaching the designer) first, then call `await start()` to
// begin screencasting. Caption times are relative to that start() call, so a scene that
// opens a file does not have 3 seconds of "opening file" at the beginning.
//
// Scenes must return the array of captions: [{ from: seconds, to: seconds, text: string }].
// record.mjs offsets them when concatenating.
import { openFile, sleep, keys, command, textRect, clickText, hoverText, waitRect, escape } from '../vscode.mjs';
import { designerFrame, openDesigner, dRect, paletteAdd, selected, propRow, setProp, center } from '../designer.mjs';

const pick = (lang, en, pt) => (lang === 'pt' ? pt : en);
const hold = (s) => new Promise((r) => setTimeout(r, s * 1000));

// Waits until the language server has decorated the editor with "unused" fades or any
// squiggle. The first analysis pass of demo.prg is normally ~1-3s on a cold workspace.
async function waitForSquiggle(page, timeout = 8000) {
  return waitRect(page, '.monaco-editor .squiggly-inline-unnecessary, .monaco-editor .squiggly-warning, .monaco-editor .squiggly-info, .monaco-editor .squiggly-error', timeout);
}

// Opens the suggestion popup and waits for it to actually render, so the recording
// captures it. Typing alone doesn't always open it, and `.suggest-widget` always exists
// in the DOM — only `.suggest-widget.visible` means it's drawn.
async function openSuggest(page) {
  await page.evaluate(() => {
    const ta = [...document.querySelectorAll('.monaco-editor .inputarea')].find((e) => e.offsetParent);
    if (ta) ta.focus();
  });
  await keys(page, 'Control+Space');
  await waitRect(page, '.monaco-editor .suggest-widget.visible', 1500);
  // wait for the "Loading…" message to go away and real suggestion rows to render
  const t0 = Date.now();
  while (Date.now() - t0 < 8000) {
    const state = await page.evaluate(() => {
      const w = document.querySelector('.monaco-editor .suggest-widget.visible');
      if (!w) return { visible: false };
      const loading = !!w.querySelector('.message');
      const rows = w.querySelectorAll('.monaco-list-row').length;
      return { visible: true, loading, rows };
    });
    if (state.visible && !state.loading && state.rows > 0) return state;
    await sleep(150);
  }
  return null;
}

export const scenes = {
  // 1) Syntax highlighting: show an open .prg so the keywords, strings, numbers and
  // comments appear in their colors. The LS's own completion popup is unreliable to
  // capture in the headless VS Code, so we keep this scene to what renders every time.
  async syntax({ page, lang, start }) {
    await openFile(page, 'invoice.prg');
    await sleep(800);
    await start();
    const captions = [];
    captions.push({ from: 0.2, to: 3.5, text: pick(lang, 'Syntax highlighting for Harbour and xHarbour', 'Realce de sintaxe para Harbour e xHarbour') });
    await hold(3.5);
    captions.push({ from: 3.5, to: 7.0, text: pick(lang, 'Plus snippets for FOR, IF, WHILE, CLASS and more', 'E snippets de FOR, IF, WHILE, CLASS e mais') });
    await hold(3.5);
    return captions;
  },

  // 2) Problems panel: show the Problems view with the unused-variable warnings the LS
  // already emitted for demo.prg. Everything the squiggles show, in one list.
  async problems({ page, lang, start }) {
    await openFile(page, 'demo.prg');
    await waitForSquiggle(page);
    await sleep(400);
    await start();
    const captions = [];
    captions.push({ from: 0.2, to: 3.5, text: pick(lang, 'Every warning in one panel', 'Todos os avisos em um só painel') });
    await hold(1.0);
    await command(page, 'View: Toggle Problems');
    await waitRect(page, '.markers-panel, .panel .panel-title-badge', 3000);
    captions.push({ from: 3.5, to: 7.5, text: pick(lang, 'Click a warning to jump to the line', 'Clique em um aviso para pular para a linha') });
    await hold(4.0);
    await command(page, 'View: Toggle Problems');
    return captions;
  },

  // 3) Unused variables faded: LOCAL cUnused shown greyed out in demo.prg.
  async 'unused-vars'({ page, lang, start }) {
    await openFile(page, 'demo.prg');
    await keys(page, 'Control+Home');
    await waitForSquiggle(page); // wait until the LS has decorated the file
    await sleep(600);
    await start();
    const captions = [];
    captions.push({ from: 0.2, to: 4.0, text: pick(lang, 'Unused variables faded while you type, no compile needed', 'Variáveis não usadas esmaecidas em tempo real, sem compilar') });
    await hold(3.5);
    try { await hoverText(page, 'cUnused'); } catch { /* text may be out of view */ }
    captions.push({ from: 4.0, to: 7.5, text: pick(lang, 'Hover explains what the language server found', 'Passe o mouse para ver o que o language server encontrou') });
    await hold(3.0);
    return captions;
  },

  // 4) Unused static routine: NeverCalled() shown faded in demo.prg.
  async 'unused-statics'({ page, lang, start }) {
    await openFile(page, 'demo.prg');
    await waitForSquiggle(page);
    await keys(page, 'Control+End'); // the STATIC FUNCTION NeverCalled sits near the bottom
    await sleep(600);
    await start();
    const captions = [];
    captions.push({ from: 0.2, to: 4.0, text: pick(lang, 'Unused static routines flagged, same instant', 'Rotinas STATIC sem chamadas também, no mesmo instante') });
    await hold(3.5);
    try { await hoverText(page, 'NeverCalled'); } catch { /* ignore */ }
    captions.push({ from: 4.0, to: 7.5, text: pick(lang, "Static function 'NeverCalled' is never called", "A função STATIC 'NeverCalled' nunca é chamada") });
    await hold(3.0);
    return captions;
  },

  // 5) Go to definition: in demo.prg, F12 on InvoiceTotal to jump to the function.
  async 'goto-definition'({ page, lang, start }) {
    await openFile(page, 'demo.prg');
    await sleep(1200);
    // place the cursor on the InvoiceTotal call
    try { await clickText(page, 'InvoiceTotal', 0); } catch { /* ignore */ }
    await sleep(400);
    await start();
    const captions = [];
    captions.push({ from: 0.2, to: 3.5, text: pick(lang, 'Go to definition, Find all references, Rename', 'Ir para definição, Encontrar referências, Renomear') });
    await hold(3.0);
    await keys(page, 'F12');
    await sleep(1500);
    captions.push({ from: 3.5, to: 7.0, text: pick(lang, 'F12 jumps straight to the function', 'F12 pula direto para a função') });
    await hold(3.0);
    return captions;
  },

  // 6) Formatter: run Format Document on messy.prg.
  async formatter({ page, lang, start }) {
    await openFile(page, 'messy.prg');
    await sleep(1200);
    await start();
    const captions = [];
    captions.push({ from: 0.2, to: 3.5, text: pick(lang, 'Formatter with the style of your team', 'Formatador com o estilo do seu time') });
    await hold(2.5);
    await command(page, 'Format Document');
    await sleep(1500);
    captions.push({ from: 3.5, to: 7.0, text: pick(lang, 'One command, every file consistent', 'Um comando, todos os arquivos consistentes') });
    await hold(3.0);
    await keys(page, 'Control+Z'); await sleep(300);
    return captions;
  },

  // 7) Compiler-message explanation: hover over the squiggle of a saved file to see the hover.
  // No validation setup needed on the sample project — we lean on the explanation page itself.
  async 'explanation-page'({ page, lang, start }) {
    await openFile(page, 'ex.ch');
    await sleep(800);
    await start();
    const captions = [];
    captions.push({ from: 0.2, to: 4.0, text: pick(lang, 'Your own commands: #xcommand REDEFINE', 'Seus próprios comandos: #xcommand REDEFINE') });
    await hold(3.5);
    captions.push({ from: 4.0, to: 8.0, text: pick(lang, 'The designer reads them and builds a library', 'O designer lê e monta uma biblioteca de componentes') });
    await hold(4.0);
    return captions;
  },

  // 8) Designer: drop EXGET, see property panel update.
  async designer({ page, lang, start }) {
    const F = await openDesigner(page, 'CLIENTS.rc');
    await sleep(600);
    await start();
    const captions = [];
    captions.push({ from: 0.2, to: 3.5, text: pick(lang, 'Visual screen designer for .rc dialogs', 'Editor visual de telas para diálogos .rc') });
    await hold(3.2);
    await paletteAdd(page, F, 'Field with label (EXGET)');
    await setProp(page, F, 'Left', '20');
    await setProp(page, F, 'Top', '110');
    await setProp(page, F, 'LABEL', 'Name:');
    captions.push({ from: 3.5, to: 8.5, text: pick(lang, 'Drop your own components from the palette', 'Arraste seus próprios componentes da paleta') });
    await hold(2.5);
    const ctl = await selected(F);
    if (ctl) { await page.mouse.click(ctl.x + ctl.w / 2, ctl.y + ctl.h / 2); await sleep(200); await keys(page, 'Control+Z'); await sleep(400); }
    return captions;
  },
};
