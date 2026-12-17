// Scenes of the screen designer. They run in this order: the first one creates the screen CLIENTS
// (src/CLIENTS.rc and src/Clients.prg) with "New screen", the second one draws it, the others take
// the images. ctx: { page, save(name, marks, zoom) }.
import { openFile, sleep, command, keys, textRect, waitRect, escape, explorerRow, menuItem, clickNotificationButton, union } from '../vscode.mjs';
import { designerFrame, openDesigner, frameOffset, dRect, paletteAdd, selected, propRow, setProp, center } from '../designer.mjs';

const quickInput = (page) => page.evaluate(() => { const w = document.querySelector('.quick-input-widget'); return w && w.offsetHeight ? w.innerText : null; });
async function answer(page, text) { await page.keyboard.type(text, { delay: 30 }); await page.keyboard.press('Enter'); await sleep(1500); }
async function saveScreen(page) {
  await keys(page, 'Control+S'); await sleep(1500);
  // the designer asks whether to update the .prg when the .rc is saved
  await clickNotificationButton(page, 'Update'); await sleep(1500);
}

export const scenes = {
  async 'designer-new-screen'({ page, save }) {
    const r = await explorerRow(page, 'src'); await page.mouse.click(r.x + 40, r.y + r.h / 2, { button: 'right' }); await sleep(1000);
    const item = await menuItem(page, /New screen/);
    await save('designer-new-screen-menu', [r, item]);
    await page.mouse.click(item.x + 20, item.y + item.h / 2); await sleep(1500);
    await answer(page, 'CLIENTS');                      // name of the dialog
    await answer(page, 'Clients');                      // title
    await page.keyboard.press('Enter'); await sleep(4000); // where to save (simple dialog, default folder)
    await clickNotificationButton(page, 'Yes'); await sleep(2000); // create the .prg too
    if (await quickInput(page)) await answer(page, 'Clients'); // file of the .prg
    await sleep(2000);
  },
  async 'designer-build'({ page }) {
    const F = await openDesigner(page, 'CLIENTS.rc');
    await paletteAdd(page, F, 'Dataset (DATASET)');
    await setProp(page, F, 'Name', 'oDsClient'); await setProp(page, F, 'TABLE', 'clients'); await setProp(page, F, 'KEY', 'id');
    await paletteAdd(page, F, 'Field of a column (DBGET)');
    await setProp(page, F, 'Left', '20'); await setProp(page, F, 'Top', '30');
    await setProp(page, F, 'DATASET', 'oDsClient'); await setProp(page, F, 'FIELD', 'name'); await setProp(page, F, 'LABEL', 'Name:');
    await paletteAdd(page, F, 'Field of a column (DBGET)');
    await setProp(page, F, 'Left', '20'); await setProp(page, F, 'Top', '64');
    await setProp(page, F, 'DATASET', 'oDsClient'); await setProp(page, F, 'FIELD', 'email'); await setProp(page, F, 'LABEL', 'E-mail:');
    await paletteAdd(page, F, 'Save button (SAVEBUTTON)');
    await setProp(page, F, 'Left', '250'); await setProp(page, F, 'Top', '170');
    await setProp(page, F, 'Text', 'Save'); await setProp(page, F, 'DATASET', 'oDsClient');
    await saveScreen(page); await keys(page, 'Control+Shift+E');
  },
  async 'designer-open-existing-menu'({ page, save }) {
    const r = await explorerRow(page, 'CLIENTS.rc'); await page.mouse.click(r.x + 60, r.y + r.h / 2, { button: 'right' }); await sleep(1000);
    await save('designer-open-existing-menu', [r, await menuItem(page, /Open in screen designer/)]);
    await escape(page);
  },
  async 'designer-library-command'({ page, save }) {
    await keys(page, 'Control+Shift+P'); await sleep(300);
    await page.keyboard.type('Harbour: Generate designer library', { delay: 15 }); await sleep(1200);
    await save('designer-library-command', [await waitRect(page, '.quick-input-list .monaco-list-row.focused')]);
    await escape(page);
  },
  async 'designer-parts'({ page, save }) {
    const F = await openDesigner(page, 'CLIENTS.rc');
    await save('designer-parts', [
      { ...(await dRect(F, '#toolbar')), label: 'Toolbar' },
      { ...(await dRect(F, '#client')), label: 'Dialog' },
      { ...(await dRect(F, '#palette')), label: 'Components' },
      { ...(await dRect(F, '#properties')), label: 'Properties' },
      { ...(await dRect(F, '.tray')), label: 'Non-visual components' },
    ]);
  },
  async 'designer-properties'({ page, save }) {
    const F = await openDesigner(page, 'CLIENTS.rc');
    const f = await dRect(F, '#canvas .ctl');
    await page.mouse.click(f.x + f.w / 2, f.y + f.h / 2); await sleep(600);
    const ds = await propRow(F, 'DATASET'), fl = await propRow(F, 'FIELD');
    await save('designer-properties', [await selected(F), ds && fl && union(ds.row, fl.row)]);
  },
  async 'designer-measurements'({ page, save }) {
    const F = await openDesigner(page, 'CLIENTS.rc');
    const c0 = center(await dRect(F, '#canvas .ctl'));
    await page.mouse.click(c0.x, c0.y); await sleep(300);
    await page.mouse.move(c0.x, c0.y); await page.mouse.down();
    for (let i = 1; i <= 10; i++) { await page.mouse.move(c0.x + i * 3, c0.y + i * 2); await sleep(40); }
    await sleep(400);
    await save('designer-measurements', [{ ...(await selected(F)), label: 'Distances to the neighbours' }]);
    await page.mouse.up(); await sleep(300); await keys(page, 'Control+Z'); await sleep(300);
  },
  async 'designer-tab-order'({ page, save }) {
    const F = await openDesigner(page, 'CLIENTS.rc');
    await F.evaluate(() => document.querySelector('#canvasArea').focus()); await page.keyboard.press('t'); await sleep(900);
    await save('designer-tab-order', [{ ...(await dRect(F, '#client')), label: 'Tab order numbers' }, await dRect(F, '#side .tab-order, #taborder, .taborder')]);
    await page.keyboard.press('Escape'); await page.keyboard.press('t'); await sleep(300);
  },
  async 'designer-tray-dataset'({ page, save }) {
    const F = await openDesigner(page, 'CLIENTS.rc');
    const off = await frameOffset(F);
    const ir = await F.evaluate(() => { const e = [...document.querySelectorAll('.tray *')].find((x) => x.children.length <= 2 && x.textContent.trim() === 'oDsClient' && x.getBoundingClientRect().height > 10); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
    const item = ir && { x: ir.x + off.x, y: ir.y + off.y, w: ir.w, h: ir.h };
    if (item) { await page.mouse.click(item.x + item.w / 2, item.y + item.h / 2); await sleep(600); }
    const tb = await propRow(F, 'TABLE'), k = await propRow(F, 'KEY');
    await save('designer-tray-dataset', [item, tb && k && union(tb.row, k.row)]);
  },
  async 'designer-generate-prg'({ page, save }) {
    const F = await openDesigner(page, 'CLIENTS.rc');
    const off = await frameOffset(F);
    const btn = await F.evaluate(() => { const e = [...document.querySelectorAll('#toolbar button')].find((b) => /Generate/.test(b.title)); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    const b = { x: btn.x + off.x, y: btn.y + off.y, w: btn.w, h: btn.h };
    await page.mouse.move(b.x + b.w / 2, b.y + b.h / 2); await sleep(1200);
    await save('designer-generate-prg', [b], { x: b.x - 120, y: b.y - 8, w: 220, h: b.h + 16, scale: 2.6, left: 640, top: 260 });
    await page.mouse.click(b.x + b.w / 2, b.y + b.h / 2); await sleep(2500);
    await openFile(page, 'Clients.prg'); await sleep(1500);
    const begin = await textRect(page, '// designer:begin'), end = await textRect(page, '// designer:end');
    await save('designer-prg-code', [begin && end && union(begin, { ...end, w: 820 - (end.x - begin.x) })]);
  },
  async 'designer-folder-tabs'({ page, save }) {
    const F = await openDesigner(page, 'CLIENTS.rc');
    await paletteAdd(page, F, 'Folder (FOLDEREX)'); await sleep(600);
    const off = await frameOffset(F);
    const tabs = await F.evaluate(() => { const h = [...document.querySelectorAll('#properties *')].find((e) => e.children.length === 0 && /^Tabs$/i.test(e.textContent.trim())); if (!h) return null; h.scrollIntoView({ block: 'start' }); const box = h.closest('.section, .group, div'); const r = (box || h).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: Math.min(r.height, 220) }; });
    await save('designer-folder-tabs', [await selected(F), tabs && { ...tabs, x: tabs.x + off.x, y: tabs.y + off.y }]);
    // the folder is not kept
    await keys(page, 'Control+Z'); await sleep(400); await saveScreen(page);
  },
};
