// Settings of the screenshot tools: environment variables, or config.local.json next to this file
// (ignored by git). Every path to a Windows program is a Windows path; the tools run on Windows or
// inside WSL and convert paths when needed.
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));

const local = fs.existsSync(path.join(HERE, 'config.local.json'))
  ? JSON.parse(fs.readFileSync(path.join(HERE, 'config.local.json'), 'utf8'))
  : {};
const pick = (name, fallback) => process.env[name] ?? local[name] ?? fallback;

/** Repository whose docs/ receives the images (default: the one that holds these tools). */
export const REPO = path.resolve(pick('SHOTS_REPO', path.resolve(HERE, '../../..')));

export const IS_WSL = process.platform === 'linux' && (
  !!process.env.WSL_DISTRO_NAME
  || /microsoft/i.test(fs.existsSync('/proc/version') ? fs.readFileSync('/proc/version', 'utf8') : '')
);
export const POWERSHELL = process.platform === 'win32' ? 'powershell' : 'powershell.exe';

/** A Windows path as this process sees it (C:\x → /mnt/c/x inside WSL). */
export function toLocal(winPath) {
  if (!IS_WSL) return winPath;
  return execSync(`wslpath -u '${winPath.replace(/'/g, "'\\''")}'`).toString().trim();
}

export const cfg = {
  /** Code.exe of VS Code (Windows path) */
  vscodeExe: pick('VSCODE_EXE', ''),
  /** Working folder (Windows path): profile, extensions and the copy of the sample project */
  workDir: pick('SHOTS_WORK_DIR', 'C:\\Temp\\harbour-shots'),
  /** VSIX to test; default: harbour-extension.vsix at the root of the repository */
  vsix: pick('SHOTS_VSIX', path.join(REPO, 'harbour-extension.vsix')),
  /** Harbour or xHarbour compiler (Windows path), used by validation */
  harbourExe: pick('HARBOUR_EXE', ''),
  /** Include folders (Windows paths, separated by ;): the compiler's include folder, FiveWin's... */
  includePaths: pick('HARBOUR_INCLUDES', '').split(';').filter(Boolean),
  /** Debugging port of the test VS Code */
  vscodePort: Number(pick('VSCODE_DEBUG_PORT', 9334)),
  /** A Chrome with --remote-debugging-port, used to draw the marks (see README) */
  chromeUrl: pick('CHROME_DEBUG_URL', 'http://127.0.0.1:9333'),
  /** Where the images are written */
  outDir: pick('SHOTS_OUT_DIR', path.join(HERE, 'out')),
  /** Size of the VS Code window in the images */
  width: 1280,
  height: 800,
};

export function check(...names) {
  const missing = names.filter((n) => !cfg[n] || (Array.isArray(cfg[n]) && !cfg[n].length));
  if (missing.length) {
    console.error(`Missing settings: ${missing.join(', ')}. See README.md (environment variables or config.local.json).`);
    process.exit(1);
  }
}
