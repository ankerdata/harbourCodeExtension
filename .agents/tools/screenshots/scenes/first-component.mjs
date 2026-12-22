// Scenes of the "Your first component" tutorial. They reuse the CLIENTS.rc screen that the
// designer-* scenes create and draw on, and the EX components library that the sample project
// ships with (include/ex.ch, include/ex-components.harbour-designer.json). ctx: { page, save }.
import { openFile, sleep, keys, textRect, waitRect } from '../vscode.mjs';
import { designerFrame, openDesigner, dRect, paletteAdd, selected, propRow, setProp, center } from '../designer.mjs';

export const scenes = {
  // The .ch with the EXGET command highlighted. No designer needed.
  async 'first-component-ch'({ page, save }) {
    await openFile(page, 'ex.ch');
    await sleep(800);
    const start = await textRect(page, 'REDEFINE EXGET');
    const end = await textRect(page, 'TExGet():ReDefine');
    if (!start || !end) throw new Error('could not find the EXGET command in ex.ch');
    await save('first-component-ch', [{ x: start.x - 4, y: start.y - 2, w: Math.max(start.w, 460), h: (end.y + end.h) - start.y + 4, label: 'REDEFINE EXGET' }]);
  },
  // The palette with the EX components group and the EXGET item highlighted.
  async 'first-component-palette'({ page, save }) {
    const F = await openDesigner(page, 'CLIENTS.rc');
    // make sure the palette tab is visible and EX components is in view
    await F.evaluate(() => {
      const g = [...document.querySelectorAll('#palette .group')].find((x) => x.textContent.trim() === 'EX components');
      g && g.scrollIntoView({ block: 'center' });
    });
    await sleep(400);
    const group = await dRect(F, '#palette .group', 'EX components');
    const item = await dRect(F, '#palette .item', 'Field with label (EXGET)');
    if (!group || !item) throw new Error('EX components group or EXGET item not in the palette');
    await save('first-component-palette', [{ ...group, label: 'EX components' }, { ...item, label: 'EXGET' }]);
  },
  // EXGET dropped on the canvas with its property panel showing LABEL and REQUIRED filled in.
  async 'first-component-drop'({ page, save }) {
    const F = await openDesigner(page, 'CLIENTS.rc');
    await paletteAdd(page, F, 'Field with label (EXGET)');
    await setProp(page, F, 'Left', '20');
    await setProp(page, F, 'Top', '110');
    await setProp(page, F, 'LABEL', 'Name:');
    try { await setProp(page, F, 'REQUIRED', true); } catch { /* checkbox: setProp already clicks and returns */ }
    await sleep(300);
    const ctl = await selected(F);
    const lbl = await propRow(F, 'LABEL');
    const req = await propRow(F, 'REQUIRED');
    if (!ctl || !lbl || !req) throw new Error('could not find the EXGET control or its properties');
    await save('first-component-drop', [
      { ...ctl, label: 'EXGET on the canvas' },
      { x: Math.min(lbl.row.x, req.row.x), y: lbl.row.y, w: Math.max(lbl.row.w, req.row.w), h: (req.row.y + req.row.h) - lbl.row.y, label: 'LABEL and REQUIRED' },
    ]);
    // undo the EXGET so other scenes find a clean CLIENTS.rc
    await page.mouse.click(ctl.x + ctl.w / 2, ctl.y + ctl.h / 2); await sleep(200);
    await keys(page, 'Control+Z'); await sleep(400);
  },
  // The whole designer window labeled with its parts (toolbar, canvas, palette, properties, tray).
  async 'first-component-overview'({ page, save }) {
    const F = await openDesigner(page, 'CLIENTS.rc');
    await save('first-component-overview', [
      { ...(await dRect(F, '#palette')), label: 'Palette (your components)' },
      { ...(await dRect(F, '#client')), label: 'Canvas' },
      { ...(await dRect(F, '#properties')), label: 'Properties' },
      { ...(await dRect(F, '.tray')), label: 'Non-visual components' },
    ]);
  },
};
