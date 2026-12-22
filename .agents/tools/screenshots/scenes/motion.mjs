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

export const scenes = {
  // 1) Syntax highlighting: show the open .prg briefly, then type FOR to open the snippet list.
  async syntax({ page, lang, start }) {
    await openFile(page, 'invoice.prg');
    await sleep(800);
    await start();
    const captions = [];
    captions.push({ from: 0.2, to: 3.0, text: pick(lang, 'Syntax highlighting for Harbour and xHarbour', 'Realce de sintaxe para Harbour e xHarbour') });
    await hold(3.0);
    await keys(page, 'Control+End'); await sleep(300);
    await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
    await page.keyboard.type('FOR', { delay: 120 });
    await sleep(1200);
    captions.push({ from: 3.2, to: 6.5, text: pick(lang, 'Snippets for FOR, IF, WHILE, CLASS and more', 'Snippets de FOR, IF, WHILE, CLASS e mais') });
    await hold(2.5);
    await keys(page, 'Escape');
    for (let i = 0; i < 4; i++) { await keys(page, 'Control+Z'); await sleep(100); }
    return captions;
  },

  // 2) Completion: in texget.prg, type `::` to open the class-members popup.
  async completion({ page, lang, start }) {
    await openFile(page, 'texget.prg');
    await sleep(800);
    await keys(page, 'Control+End');
    await sleep(300);
    await start();
    const captions = [];
    captions.push({ from: 0.2, to: 3.5, text: pick(lang, 'Completion of class members, following the parents', 'Autocompletar membros de classe, seguindo os pais') });
    await hold(1.0);
    await page.keyboard.press('Enter');
    await page.keyboard.type('::', { delay: 150 });
    await sleep(2000);
    captions.push({ from: 3.5, to: 7.5, text: pick(lang, 'TExGet inherits TGet — both are listed', 'TExGet herda de TGet — os dois aparecem') });
    await hold(3.0);
    await keys(page, 'Escape');
    for (let i = 0; i < 3; i++) { await keys(page, 'Control+Z'); await sleep(100); }
    return captions;
  },

  // 3) Unused variables faded: LOCAL cUnused shown greyed out in demo.prg.
  async 'unused-vars'({ page, lang, start }) {
    await openFile(page, 'demo.prg');
    await sleep(1500); // let the language server analyse
    // scroll so the LOCAL declarations are visible
    await keys(page, 'Control+Home');
    await sleep(400);
    await start();
    const captions = [];
    captions.push({ from: 0.2, to: 4.0, text: pick(lang, 'Unused variables faded while you type, no compile needed', 'Variáveis não usadas esmaecidas em tempo real, sem compilar') });
    await hold(3.5);
    // hover over the unused variable name
    try { await hoverText(page, 'cUnused'); } catch { /* text may be out of view */ }
    captions.push({ from: 4.0, to: 7.5, text: pick(lang, 'Hover explains what the language server found', 'Passe o mouse para ver o que o language server encontrou') });
    await hold(3.0);
    return captions;
  },

  // 4) Unused static routine: NeverCalled() shown faded in demo.prg.
  async 'unused-statics'({ page, lang, start }) {
    await openFile(page, 'demo.prg');
    await sleep(1200);
    await keys(page, 'Control+End'); // the STATIC FUNCTION NeverCalled sits near the bottom
    await sleep(400);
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
