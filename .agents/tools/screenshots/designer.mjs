// Helpers for the screen designer: its page runs in a webview (a nested frame of the VS Code window).
import { sleep, keys, command, openFile } from './vscode.mjs';

/** The frame of the designer page (it has #palette); older webviews may not answer, hence the timeout. */
export async function designerFrame(page, timeout = 10000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    for (const f of page.frames()) {
      if (!f.url().includes('fake.html')) continue;
      try {
        const ok = await Promise.race([f.evaluate(() => !!document.getElementById('palette') && document.visibilityState === 'visible'), sleep(1500).then(() => false)]);
        if (ok) return f;
      } catch { /* detached */ }
    }
    await sleep(300);
  }
  return null;
}

/** Opens a .rc in the designer and returns its frame. */
export async function openDesigner(page, rcName) {
  await openFile(page, rcName);
  let f = await designerFrame(page, 5000);
  if (!f) { await command(page, 'Harbour: Open in screen designer'); f = await designerFrame(page); }
  await sleep(1200);
  return f;
}

/** Offset of the content of the frame in the VS Code window. */
export async function frameOffset(frame) {
  let x = 0, y = 0, f = frame;
  while (f.parentFrame()) {
    const r = await (await f.frameElement()).evaluate((e) => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y }; });
    x += r.x; y += r.y; f = f.parentFrame();
  }
  return { x, y };
}

/** Box (in window pixels) of the first element of a selector inside the designer, optionally by its text. */
export async function dRect(frame, selector, text) {
  const off = await frameOffset(frame);
  const r = await frame.evaluate((s, tm) => {
    const all = [...document.querySelectorAll(s)];
    const e = tm ? all.find((x) => x.textContent.trim() === tm || x.textContent.trim().startsWith(tm)) : all.find((x) => x.getBoundingClientRect().width > 0);
    if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height };
  }, selector, text || null);
  return r && { x: r.x + off.x, y: r.y + off.y, w: r.w, h: r.h };
}

export const center = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

/** Adds a component by double-clicking its item of the palette (scrolled into view first), and checks it arrived. */
export async function paletteAdd(page, frame, label) {
  const count = () => frame.evaluate(() => document.querySelectorAll('#canvas .ctl').length + document.querySelectorAll('.tray .nonvisual, .tray [data-index], .tray .item').length + (document.querySelector('.tray')?.innerText.split('\n').length ?? 0));
  const before = await count();
  for (let attempt = 0; attempt < 3; attempt++) {
    await frame.evaluate((l) => { const e = [...document.querySelectorAll('#palette .item')].find((x) => x.textContent.trim() === l); e && e.scrollIntoView({ block: 'center' }); }, label);
    await sleep(300);
    const r = await dRect(frame, '#palette .item', label);
    if (!r) throw new Error(`component not in the palette: ${label}`);
    const c = center(r);
    await page.mouse.up().catch(() => {}); // a click interrupted before may have left the button down
    await page.mouse.click(c.x, c.y, { count: 2 }); await sleep(900);
    if ((await count()) > before) return;
  }
  throw new Error(`the component was not added: ${label}`);
}

/** The selected control of the canvas. */
export const selected = (frame) => dRect(frame, '#canvas .ctl.primary');

/** Row of a property (label without the required mark " *"), scrolled into view. */
export async function propRow(frame, label) {
  const off = await frameOffset(frame);
  const r = await frame.evaluate((label) => {
    const row = [...document.querySelectorAll('#properties .prop')].find((x) => { const l = x.querySelector('label'); return l && l.childNodes[0] && l.childNodes[0].textContent.replace(/\s*\*\s*$/, '').trim() === label; });
    if (!row) return null; row.scrollIntoView({ block: 'center' });
    const i = row.querySelector('input,select,textarea'); const b = row.getBoundingClientRect(), bi = i.getBoundingClientRect();
    return { row: { x: b.x, y: b.y, w: b.width, h: b.height }, input: { x: bi.x + Math.min(30, bi.width / 2), y: bi.y + bi.height / 2 }, type: i.type };
  }, label);
  if (!r) return null;
  return { row: { ...r.row, x: r.row.x + off.x, y: r.row.y + off.y }, input: { x: r.input.x + off.x, y: r.input.y + off.y }, type: r.type };
}

/** Fills a property: clicks its field, selects the old text, types the value and Enter (a check box is just clicked). */
export async function setProp(page, frame, label, value) {
  // right after a component is added the panel is rebuilt: try again when the value did not stay
  for (let attempt = 0; attempt < 3; attempt++) {
    const p = await propRow(frame, label);
    if (!p) throw new Error(`property not found: ${label}`);
    await page.mouse.up().catch(() => {});
    await page.mouse.click(p.input.x, p.input.y); await sleep(200);
    if (p.type === 'checkbox') return;
    await keys(page, 'Control+A'); await page.keyboard.type(value, { delay: 15 }); await page.keyboard.press('Enter'); await sleep(500);
    const now = await frame.evaluate((label) => {
      const row = [...document.querySelectorAll('#properties .prop')].find((x) => { const l = x.querySelector('label'); return l && l.childNodes[0] && l.childNodes[0].textContent.replace(/\s*\*\s*$/, '').trim() === label; });
      return row ? row.querySelector('input,select,textarea').value : null;
    }, label);
    if (now === null || now.trim() === value) return;
    await sleep(500);
  }
  throw new Error(`property ${label} did not keep the value ${value}`);
}
