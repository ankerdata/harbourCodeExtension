// Draws the marks of a screenshot: red outlines (with an optional label) and an enlarged copy of a
// small area, joined to the mark by a dashed line. Uses a Chrome with a debugging port (cfg.chromeUrl).
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import { cfg } from './config.mjs';

/**
 * @param {string} srcPng screenshot
 * @param {string} outPng image with the marks
 * @param {{x:number,y:number,w:number,h:number,label?:string}[]} marks boxes in pixels of the screenshot
 * @param {{x:number,y:number,w:number,h:number,scale?:number,left?:number,top?:number}} [zoom] area to enlarge, and where to put it
 */
export async function annotate(srcPng, outPng, marks, zoom) {
  const buf = fs.readFileSync(srcPng);
  const W = buf.readUInt32BE(16), H = buf.readUInt32BE(20), pad = 6;
  const img = 'data:image/png;base64,' + buf.toString('base64');
  marks = marks.filter(Boolean);
  let html = `<div style="position:relative;width:${W}px;height:${H}px;overflow:hidden;background:url(${img})">`;
  for (const m of marks) {
    html += `<div style="position:absolute;left:${m.x - pad}px;top:${m.y - pad}px;width:${m.w + pad * 2}px;height:${m.h + pad * 2}px;border:3px solid #ff3b30;border-radius:6px;box-shadow:0 0 0 2px rgba(0,0,0,.35)"></div>`;
    if (m.label) {
      const lx = Math.min(W - 40, Math.max(4, m.x - pad)), ly = m.y - pad - 30 < 2 ? m.y + m.h + pad + 4 : m.y - pad - 30;
      html += `<div style="position:absolute;left:${lx}px;top:${ly}px;background:#ff3b30;color:#fff;font:700 15px 'Segoe UI',sans-serif;padding:3px 10px;border-radius:12px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.4)">${m.label}</div>`;
    }
  }
  if (zoom) {
    const s = zoom.scale || 3, zw = zoom.w * s, zh = zoom.h * s;
    const zx = zoom.left ?? (W - zw - 40), zy = zoom.top ?? (H - zh - 120);
    html += `<div style="position:absolute;left:${zx}px;top:${zy}px;width:${zw}px;height:${zh}px;border:3px solid #ff3b30;border-radius:8px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.6);background:url(${img}) -${zoom.x * s}px -${zoom.y * s}px / ${W * s}px ${H * s}px"></div>`;
    for (const m of marks) {
      const ix = zx + (m.x - zoom.x) * s, iy = zy + (m.y - zoom.y) * s;
      html += `<div style="position:absolute;left:${ix - 4}px;top:${iy - 4}px;width:${m.w * s + 8}px;height:${m.h * s + 8}px;border:3px solid #ff3b30;border-radius:8px"></div>`;
    }
    const m = marks[0];
    if (m) html += `<svg style="position:absolute;left:0;top:0" width="${W}" height="${H}"><line x1="${m.x + m.w / 2}" y1="${m.y - pad}" x2="${zx + zw / 2}" y2="${zy + zh}" stroke="#ff3b30" stroke-width="3" stroke-dasharray="6 5"/></svg>`;
  }
  html += '</div>';
  await render(html, W, H, outPng);
}

/**
 * Covers areas of an image with a neutral name on a yellow label (for names that must not be public).
 * @param {{x:number,y:number,w:number,h:number,text:string,size?:number}[]} boxes
 */
export async function coverNames(srcPng, outPng, boxes) {
  const buf = fs.readFileSync(srcPng);
  const W = buf.readUInt32BE(16), H = buf.readUInt32BE(20);
  let html = `<div style="position:relative;width:${W}px;height:${H}px;background:url(data:image/png;base64,${buf.toString('base64')})">`;
  for (const b of boxes)
    html += `<div style="position:absolute;left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;background:#ffe58a;color:#1b1b1b;border:1px dashed #b88a00;border-radius:3px;font:${b.size || 13}px 'Segoe UI',sans-serif;display:flex;align-items:center;padding:0 5px;box-sizing:border-box;white-space:nowrap;overflow:hidden">${b.text}</div>`;
  await render(html + '</div>', W, H, outPng);
}

/** Renders HTML to a PNG of the given size. */
export async function render(html, W, H, outPng) {
  const b = await puppeteer.connect({ browserURL: cfg.chromeUrl });
  const p = await b.newPage(); await p.setViewport({ width: W, height: H });
  await p.setContent(`<html><body style="margin:0;overflow:hidden">${html}</body></html>`);
  await p.screenshot({ path: outPng }); await p.close(); b.disconnect();
}
