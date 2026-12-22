// Scenes of the code editor: each one prepares the screen, takes the screenshot and marks it.
// ctx: { page, save(name, marks, zoom) }. Every scene leaves the files of the project unchanged.
import { openFile, sleep, command, keys, rect, textRect, clickText, hoverText, waitRect, escape, hidePanel } from '../vscode.mjs';

async function newLineAfter(page, text) {
  await clickText(page, text, 0, 1); await page.keyboard.press('End'); await page.keyboard.press('Enter'); await sleep(200);
}
async function revert(page) { await escape(page, 3); await command(page, 'File: Revert File'); await sleep(400); }

export const scenes = {
  async 'editing-language-mode'({ page, save }) {
    await openFile(page, 'invoice.prg'); await sleep(1500);
    const lang = await rect(page, '[id="status.editor.mode"]');
    await save('editing-language-mode', [lang], { x: lang.x - 250, y: lang.y - 2, w: 330, h: lang.h + 4, scale: 2.6, top: 600 });
  },
  async 'editing-snippet'({ page, save }) {
    await openFile(page, 'main.prg'); await sleep(1200);
    await newLineAfter(page, 'nTotal := oInvoice:Total()');
    await page.keyboard.type('    for', { delay: 60 }); await sleep(400);
    await keys(page, 'Control+Space'); await waitRect(page, '.suggest-widget'); await sleep(600);
    await save('editing-snippet', [await waitRect(page, '.suggest-widget')]);
    await revert(page);
  },
  async 'editing-matching-blocks'({ page, save }) {
    await openFile(page, 'main.prg'); await sleep(1200);
    await clickText(page, 'IF nTotal', 0, 0.08); await sleep(1200);
    await save('editing-matching-blocks', [await textRect(page, 'IF', 0), await textRect(page, 'ELSE'), await textRect(page, 'ENDIF')]);
  },
  async 'install-from-vsix'({ page, save }) {
    await keys(page, 'Control+Shift+X'); await sleep(1500);
    const more = await waitRect(page, '.part.sidebar .title-actions .action-label[aria-label^="Views and More Actions"]');
    await page.mouse.click(more.x + more.w / 2, more.y + more.h / 2); await sleep(800);
    const item = await page.evaluate(() => {
      const e = [...document.querySelectorAll('.monaco-menu .action-label')].find((x) => x.textContent.trim().startsWith('Install from VSIX'));
      if (!e) return null; const b = e.closest('.action-item').getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height };
    });
    await save('install-from-vsix', [more, item]);
    await escape(page); await keys(page, 'Control+Shift+E');
  },
  async 'problems-error'({ page, save }) {
    await openFile(page, 'main.prg'); await sleep(1200);
    await newLineAfter(page, 'LOCAL nTotal');
    await page.keyboard.type('    x := ', { delay: 40 });
    await keys(page, 'Control+S'); await sleep(4000);
    await keys(page, 'Control+Shift+M'); await sleep(1500);
    await save('problems-error', [await waitRect(page, '.squiggly-error'), await waitRect(page, '.part.panel .markers-panel-container, .part.panel .markers-panel')]);
    await hidePanel(page);
    // remove the wrong line and save again
    await clickText(page, 'x :=', 0, 0.5); await keys(page, 'Control+Shift+K'); await keys(page, 'Control+S'); await sleep(800);
  },
  async 'validation-warnings'({ page, save }) {
    await openFile(page, 'report.prg'); await sleep(1000);
    await keys(page, 'Control+S'); await sleep(4000);
    await keys(page, 'Control+Shift+M'); await sleep(1500);
    await save('validation-warnings', [await waitRect(page, '.squiggly-warning'), await waitRect(page, '.part.panel .markers-panel-container, .part.panel .markers-panel')]);
    await hidePanel(page);
  },
  async 'validation-settings'({ page, save }) {
    await keys(page, 'Control+,'); await sleep(1500);
    const tab = await page.evaluate(() => { const e = [...document.querySelectorAll('.settings-tabs-widget .action-label')].find((x) => x.textContent.trim() === 'Workspace'); if (!e) return null; e.click(); const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
    await sleep(600);
    await page.keyboard.type('harbour.compilerExecutable', { delay: 20 }); await sleep(1800);
    await save('validation-settings', [tab, await waitRect(page, '.settings-editor .setting-item-contents')]);
    await page.keyboard.press('Escape'); await keys(page, 'Control+F4');
  },
  async 'compiler-message-hover'({ page, save }) {
    await openFile(page, 'report.prg'); await sleep(1000); await keys(page, 'Control+S'); await sleep(3500);
    const t = await hoverText(page, 'cHeader');
    await save('compiler-message-hover', [await waitRect(page, '.monaco-hover:not(.hidden)'), t]);
    await page.mouse.move(640, 760); await sleep(400);
  },
  async 'compiler-message-quick-fix'({ page, save }) {
    await openFile(page, 'report.prg'); await sleep(1000); await keys(page, 'Control+S'); await sleep(3500);
    await clickText(page, 'cHeader', 0, 0.5); await sleep(1200);
    await keys(page, 'Control+.'); await sleep(1500);
    await save('compiler-message-quick-fix', [await waitRect(page, '.action-widget')]);
    await escape(page);
  },
  async 'completion-members'({ page, save }) {
    await openFile(page, 'main.prg'); await sleep(1500);
    await newLineAfter(page, 'nTotal := oInvoice:Total()');
    await page.keyboard.type('    oInvoice:', { delay: 60 }); await sleep(800);
    await keys(page, 'Control+Space'); await waitRect(page, '.suggest-widget'); await sleep(800);
    await save('completion-members', [await waitRect(page, '.suggest-widget')]);
    await revert(page);
  },
  async 'completion-clauses'({ page, save }) {
    await openFile(page, 'main.prg'); await sleep(1500);
    await newLineAfter(page, 'LOCAL nTotal');
    await page.keyboard.type('    DEFINE INVOICE oCopy ', { delay: 30 }); await sleep(600);
    await keys(page, 'Control+Space'); await waitRect(page, '.suggest-widget'); await sleep(900);
    await save('completion-clauses', [await waitRect(page, '.suggest-widget')]);
    await revert(page);
  },
  async 'navigation-references'({ page, save }) {
    await openFile(page, 'invoice.prg'); await sleep(1500);
    await clickText(page, 'InvoiceTotal', 0, 0.5); await sleep(500);
    await keys(page, 'Shift+F12'); await sleep(3500);
    await save('navigation-references', [await waitRect(page, '.zone-widget, .peekview-widget')]);
    await escape(page);
  },
  async 'navigation-rename'({ page, save }) {
    await openFile(page, 'invoice.prg'); await sleep(1200);
    await clickText(page, 'InvoiceTotal', 0, 0.5); await sleep(400);
    await page.keyboard.press('F2'); await sleep(1500);
    await save('navigation-rename', [await waitRect(page, '.rename-box')]);
    await escape(page);
  },
  async 'formatting-setup-code-style'({ page, save }) {
    await openFile(page, 'invoice.prg'); await sleep(800);
    await keys(page, 'Control+Shift+P'); await sleep(400);
    await page.keyboard.type('Harbour: setup code style', { delay: 20 }); await sleep(1200);
    await save('formatting-setup-code-style', [await waitRect(page, '.quick-input-list .monaco-list-row.focused')]);
    await escape(page);
  },
  async 'unused-variable'({ page, save }) {
    await openFile(page, 'report.prg'); await sleep(2000);
    const t = await hoverText(page, 'nPage');
    await save('unused-variable', [t, await waitRect(page, '.monaco-hover:not(.hidden)')]);
    await page.mouse.move(640, 760); await sleep(400);
  },
  async 'unused-static-function'({ page, save }) {
    await openFile(page, 'report.prg'); await sleep(1500);
    const t = await hoverText(page, 'FormatPage');
    await save('unused-static-function', [t, await waitRect(page, '.monaco-hover:not(.hidden)')]);
    await page.mouse.move(640, 760); await sleep(400);
  },
  async 'debugger-get-code'({ page, save }) {
    await keys(page, 'Control+Shift+P'); await sleep(300);
    await page.keyboard.type('Harbour: Get debugger code', { delay: 20 }); await sleep(1200);
    await save('debugger-get-code', [await waitRect(page, '.quick-input-list .monaco-list-row.focused')]);
    await escape(page);
  },
  async 'debugger-launch-and-breakpoint'({ page, save }) {
    await openFile(page, 'main.prg'); await sleep(1200);
    await clickText(page, 'nTotal := oInvoice:Total()', 0, 0.1); await page.keyboard.press('F9'); await sleep(600);
    await keys(page, 'Control+Shift+D'); await sleep(1500);
    const link = await page.evaluate(() => { const e = [...document.querySelectorAll('.part.sidebar a, .part.sidebar .monaco-button')].find((x) => /launch\.json/.test(x.textContent)); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
    await save('debugger-launch-and-breakpoint', [link, await waitRect(page, '.codicon-debug-breakpoint')]);
    await page.keyboard.press('F9'); await sleep(300);
    await keys(page, 'Control+Shift+E');
  },
  async 'tasks-configure'({ page, save }) {
    await openFile(page, 'main.prg'); await sleep(1500);
    await command(page, 'Tasks: Configure Task');
    // wait for the tasks of the extension to join the list
    for (let i = 0; i < 40; i++) {
      const n = await page.evaluate(() => [...document.querySelectorAll('.quick-input-list .monaco-list-row')].filter((r) => /Harbour|HBMK2/.test(r.textContent)).length);
      if (n >= 2) break; await sleep(250);
    }
    await sleep(500);
    await save('tasks-configure', [await waitRect(page, '.quick-input-widget')]);
    await escape(page);
  },
};
