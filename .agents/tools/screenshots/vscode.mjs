// Drives an isolated VS Code (its own profile and extensions) through its debugging port.
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { cfg, HERE, POWERSHELL, toLocal, check } from './config.mjs';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const win = (...parts) => [cfg.workDir, ...parts].join('\\');
const local = (...parts) => path.join(toLocal(cfg.workDir), ...parts);
const ps = (script) => execSync(`${POWERSHELL} -NoProfile -ExecutionPolicy Bypass -File "${win(script)}"`, { cwd: toLocal(cfg.workDir) }).toString();

/** Settings of the isolated profile: clean screen, menus and dialogs drawn by VS Code (visible to the screenshots). */
function profileSettings() {
  return {
    'workbench.startupEditor': 'none',
    'workbench.tips.enabled': false,
    'workbench.enableExperiments': false,
    'workbench.colorTheme': 'Default Dark Modern',
    'workbench.layoutControl.enabled': false,
    'workbench.secondarySideBar.defaultVisibility': 'hidden',
    'workbench.editor.enablePreview': false,
    'update.mode': 'none',
    'telemetry.telemetryLevel': 'off',
    'extensions.ignoreRecommendations': true,
    'extensions.autoUpdate': false,
    'window.restoreWindows': 'none',
    'window.commandCenter': false,
    'window.menuStyle': 'custom',
    'window.titleBarStyle': 'custom',
    'window.dialogStyle': 'custom',
    'files.simpleDialog.enable': true,
    'security.workspace.trust.enabled': false,
    'chat.disableAIFeatures': true,
    'chat.commandCenter.enabled': false,
    'editor.minimap.enabled': false,
    'editor.fontSize': 15,
    'editor.hover.delay': 200,
    'git.enabled': false,
    'harbour.compilerExecutable': cfg.harbourExe,
    'harbour.extraIncludePaths': [win('project', 'include'), ...cfg.includePaths],
    'harbour.warningLevel': 3,
    // the sample project keeps its sources in subfolders
    'harbour.workspaceDepth': 3,
  };
}

const RESIZE_PS1 = `param([int]$Width, [int]$Height)
# Moves and resizes only the window of the test VS Code (the one started with this profile)
Add-Type @"
using System; using System.Runtime.InteropServices;
public class ShotsWin { [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr h, int x, int y, int w, int hh, bool r);
                        [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c); }
"@
$procs = Get-CimInstance Win32_Process -Filter "Name='Code.exe'" | Where-Object { $_.CommandLine -like '*${cfg.workDir}*' -and $_.CommandLine -notlike '*--type=*' }
foreach ($p in $procs) {
  $h = (Get-Process -Id $p.ProcessId).MainWindowHandle
  if ($h -ne 0) { [ShotsWin]::ShowWindow($h, 9) | Out-Null; [ShotsWin]::MoveWindow($h, 40, 40, $Width, $Height, $true) | Out-Null }
}
`;
const STOP_PS1 = `# Closes only the test VS Code (the one started with this profile)
Get-CimInstance Win32_Process -Filter "Name='Code.exe'" | Where-Object { $_.CommandLine -like '*${cfg.workDir}*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
`;

/** Creates the working folder: profile, a fresh copy of the sample project, the helper scripts, and installs the VSIX. */
export function setup({ installVsix = true } = {}) {
  check('vscodeExe', 'harbourExe');
  fs.mkdirSync(local('profile', 'User'), { recursive: true });
  fs.mkdirSync(local('extensions'), { recursive: true });
  fs.writeFileSync(local('profile', 'User', 'settings.json'), JSON.stringify(profileSettings(), null, 2));
  fs.writeFileSync(local('resize.ps1'), RESIZE_PS1);
  fs.writeFileSync(local('stop.ps1'), STOP_PS1);
  fs.rmSync(local('project'), { recursive: true, force: true });
  fs.cpSync(path.join(HERE, 'sample-project'), local('project'), { recursive: true });
  if (installVsix) {
    if (!fs.existsSync(cfg.vsix)) { console.error(`VSIX not found: ${cfg.vsix}. Run "npm run package" at the root, or set SHOTS_VSIX.`); process.exit(1); }
    const vsixWin = fs.existsSync(cfg.vsix) && cfg.vsix.startsWith('/') ? execSync(`wslpath -w '${cfg.vsix}'`).toString().trim() : cfg.vsix;
    const cli = path.win32.join(path.win32.dirname(cfg.vscodeExe), 'bin', 'code.cmd');
    execSync(`${POWERSHELL} -NoProfile -Command "& '${cli}' --user-data-dir '${win('profile')}' --extensions-dir '${win('extensions')}' --install-extension '${vsixWin}' --force"`, { cwd: toLocal(cfg.workDir), stdio: 'ignore' });
  }
}

export function stop() {
  if (fs.existsSync(local('stop.ps1'))) ps('stop.ps1');
}

/** Starts the test VS Code with the sample project and waits for its debugging port. */
export async function start() {
  const args = ['--user-data-dir', win('profile'), '--extensions-dir', win('extensions'), `--remote-debugging-port=${cfg.vscodePort}`, '--new-window', win('project')]
    .map((a) => `'${a}'`).join(',');
  execSync(`${POWERSHELL} -NoProfile -Command "Start-Process -FilePath '${cfg.vscodeExe}' -ArgumentList ${args}"`, { cwd: toLocal(cfg.workDir) });
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${cfg.vscodePort}/json/list`)).json();
      if (list.some((t) => t.url.includes('workbench'))) { await sleep(6000); return; }
    } catch { /* not yet */ }
    await sleep(1000);
  }
  throw new Error('The test VS Code did not open its debugging port');
}

/** Connects to the test VS Code and sets its window so that the page is exactly width × height. */
export async function connect() {
  const browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${cfg.vscodePort}`, defaultViewport: null });
  // VS Code may open an empty window next to the one of the project: use the project's, close the others
  const windows = (await browser.pages()).filter((p) => p.url().includes('workbench'));
  const titles = await Promise.all(windows.map((p) => p.title()));
  const page = windows[titles.findIndex((x) => x.includes('project'))] ?? windows[0];
  for (const [i, w] of windows.entries()) if (w !== page && !titles[i].includes('project')) await w.close().catch(() => {});
  await sleep(800);
  const cdp = await page.createCDPSession();
  await cdp.send('Emulation.clearDeviceMetricsOverride');
  let ow = cfg.width + 16, oh = cfg.height + 39;
  for (let i = 0; i < 5; i++) {
    execSync(`${POWERSHELL} -NoProfile -ExecutionPolicy Bypass -File "${win('resize.ps1')}" -Width ${ow} -Height ${oh}`, { cwd: toLocal(cfg.workDir) });
    await sleep(700);
    const inner = await page.evaluate(() => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio }));
    if (inner.w === cfg.width && inner.h === cfg.height) break;
    ow += Math.round((cfg.width - inner.w) * inner.dpr); oh += Math.round((cfg.height - inner.h) * inner.dpr);
  }
  // the secondary side bar (chat) stays out of the images
  if (await page.evaluate(() => { const e = document.querySelector('.part.auxiliarybar'); return !!e && e.offsetWidth > 0; })) await keys(page, 'Control+Alt+B');
  return { browser, page };
}

/** A shortcut such as 'Control+Shift+P'. */
export async function keys(page, combo) {
  const parts = combo.split('+');
  for (const k of parts) await page.keyboard.down(k);
  for (const k of parts.reverse()) await page.keyboard.up(k);
  await sleep(250);
}

/** Runs a command of the Command Palette, choosing the row whose label starts with the text. */
export async function command(page, label, { quiet = false } = {}) {
  await keys(page, 'Control+Shift+P'); await sleep(300);
  await page.keyboard.type(label, { delay: 15 }); await sleep(900);
  const found = await page.evaluate((label) => {
    const norm = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase();
    const row = [...document.querySelectorAll('.quick-input-list .monaco-list-row')]
      .find((r) => norm(r.querySelector('.label-name')?.textContent || r.getAttribute('aria-label') || '').startsWith(norm(label)));
    if (!row) return null; const b = row.getBoundingClientRect(); return { x: b.x + 20, y: b.y + b.height / 2 };
  }, label);
  if (!found) { if (!quiet) console.log(`  command not found in the palette: ${label}`); await page.keyboard.press('Escape'); await sleep(300); return false; }
  await page.mouse.click(found.x, found.y); await sleep(1200);
  return true;
}

export async function openFile(page, name) {
  await keys(page, 'Control+P'); await sleep(300);
  await page.keyboard.type(name, { delay: 20 }); await sleep(800);
  await page.keyboard.press('Enter'); await sleep(1500);
}

export async function rect(page, selector) {
  return page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, selector);
}

/** Waits for a visible element (fixed-position widgets included) and returns its box. */
export async function waitRect(page, selector, timeout = 8000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const r = await page.evaluate((s) => {
      const e = [...document.querySelectorAll(s)].find((x) => { const b = x.getBoundingClientRect(), st = getComputedStyle(x); return b.width > 0 && b.height > 0 && st.visibility !== 'hidden' && st.display !== 'none' && b.top < innerHeight; });
      if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height };
    }, selector);
    if (r) return r;
    await sleep(200);
  }
  return null;
}

/** Box of the n-th occurrence of a text in the visible lines of the active editor. */
export async function textRect(page, text, nth = 0) {
  return page.evaluate((text, nth) => {
    const root = [...document.querySelectorAll('.editor-instance .monaco-editor .view-lines')].find((e) => e.offsetParent);
    if (!root) return null;
    const lines = [...root.querySelectorAll('.view-line')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    let count = 0;
    for (const line of lines) {
      const full = line.textContent.replace(/ /g, ' ');
      for (let idx = full.indexOf(text); idx >= 0; idx = full.indexOf(text, idx + 1)) {
        if (count++ !== nth) continue;
        const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
        let pos = 0, node, start = null, end = null;
        while ((node = walker.nextNode())) {
          const len = node.textContent.length;
          if (start === null && idx < pos + len) start = [node, idx - pos];
          if (start && idx + text.length <= pos + len) { end = [node, idx + text.length - pos]; break; }
          pos += len;
        }
        const range = document.createRange(); range.setStart(...start); range.setEnd(...end);
        const r = range.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height };
      }
    }
    return null;
  }, text, nth);
}

/** Clicks on a text of the editor (puts the cursor there); offset 0..1 inside the text. */
export async function clickText(page, text, nth = 0, offset = 0.5) {
  const r = await textRect(page, text, nth);
  if (!r) throw new Error(`text not visible in the editor: ${text}`);
  await page.mouse.click(r.x + r.w * offset, r.y + r.h / 2); await sleep(300);
  return r;
}

/** Moves the mouse over a text of the editor until its hover appears. */
export async function hoverText(page, text, nth = 0) {
  const t = await textRect(page, text, nth);
  await page.mouse.move(t.x + t.w / 2, t.y + t.h / 2); await sleep(300); await page.mouse.move(t.x + t.w / 2 + 1, t.y + t.h / 2);
  await waitRect(page, '.monaco-hover:not(.hidden)'); await sleep(1000);
  return t;
}

export async function escape(page, n = 2) { for (let i = 0; i < n; i++) { await page.keyboard.press('Escape'); await sleep(150); } }

export async function hidePanel(page) {
  if (await page.evaluate(() => { const e = document.querySelector('.part.panel'); return !!e && e.getBoundingClientRect().height > 0 && getComputedStyle(e).display !== 'none'; })) await keys(page, 'Control+J');
  await sleep(300);
}

/** Clean screen: no editors (changes discarded), no panel, no notifications, no breakpoints, Explorer visible. */
export async function reset(page) {
  await page.mouse.up().catch(() => {});
  await escape(page, 3);
  await command(page, 'View: Close All Editors', { quiet: true });
  for (let i = 0; i < 5; i++) {
    const clicked = await page.evaluate(() => { const b = [...document.querySelectorAll('.monaco-dialog-box .monaco-button')].find((x) => /Don.t Save/.test(x.textContent)); if (!b) return false; b.click(); return true; });
    if (!clicked) break; await sleep(600);
  }
  await command(page, 'Remove All Breakpoints', { quiet: true });
  await command(page, 'Terminal: Kill All Terminals', { quiet: true });
  await hidePanel(page);
  await command(page, 'Notifications: Clear All Notifications', { quiet: true });
  await keys(page, 'Control+Shift+E');
}

/** Screenshot of the whole window (the CDP call avoids the scrollbars a clipped screenshot adds). */
export async function shot(page, file) {
  const cdp = await page.createCDPSession();
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  await cdp.detach();
  fs.writeFileSync(file, Buffer.from(data, 'base64'));
}

/** Box of a row of the Explorer by its label. */
export async function explorerRow(page, name) {
  return page.evaluate((n) => { const e = [...document.querySelectorAll('.explorer-folders-view .monaco-list-row')].find((r) => r.textContent.trim() === n); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }, name);
}

/** Box of an item of an open context menu, by a regular expression on its label. */
export async function menuItem(page, re) {
  return page.evaluate((src) => { const e = [...document.querySelectorAll('.monaco-menu .action-label')].find((x) => new RegExp(src).test(x.textContent)); if (!e) return null; const b = e.closest('.action-item').getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }, re.source);
}

/** Clicks a button of a notification by its label. */
export async function clickNotificationButton(page, label) {
  return page.evaluate((l) => { const b = [...document.querySelectorAll('.notifications-toasts .monaco-button')].find((x) => x.textContent.trim() === l); if (!b) return false; b.click(); return true; }, label);
}

export const union = (...r) => { r = r.filter(Boolean); if (!r.length) return null; const x = Math.min(...r.map((a) => a.x)), y = Math.min(...r.map((a) => a.y)); return { x, y, w: Math.max(...r.map((a) => a.x + a.w)) - x, h: Math.max(...r.map((a) => a.y + a.h)) - y }; };
