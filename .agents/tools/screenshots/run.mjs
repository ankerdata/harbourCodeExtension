// Screenshots of the documentation, end to end. See README.md.
//
//   node run.mjs all                 setup + start VS Code + every scene + stop + diagram + insert in docs/
//   node run.mjs setup               working folder, profile, fresh sample project, install the VSIX
//   node run.mjs start | stop        the test VS Code
//   node run.mjs shots [scene...]    run scenes (default: all) on the running test VS Code
//   node run.mjs diagram             the Contributing diagram (one SVG per language)
//   node run.mjs insert [image...]   copy the images to docs/public/images and place them in the pages
//   node run.mjs list                list the scenes
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { cfg, HERE, toLocal } from './config.mjs';
import { setup, start, stop, connect, reset, shot } from './vscode.mjs';
import { annotate } from './annotate.mjs';
import { scenes as editorScenes } from './scenes/editor.mjs';
import { scenes as designerScenes } from './scenes/designer.mjs';
import { scenes as firstComponentScenes } from './scenes/first-component.mjs';

const SCENES = { ...editorScenes, ...designerScenes, ...firstComponentScenes };
const [cmd = 'help', ...args] = process.argv.slice(2);

async function shots(names) {
  const chosen = names.length ? names : Object.keys(SCENES);
  for (const n of chosen) if (!SCENES[n]) { console.error(`Unknown scene: ${n} (node run.mjs list)`); process.exit(1); }
  // the designer scenes need the screen CLIENTS drawn first
  const screen = path.join(toLocal(cfg.workDir), 'project', 'src', 'CLIENTS.rc');
  const needsScreen = chosen.some((n) => (n.startsWith('designer-') || (n.startsWith('first-component-') && n !== 'first-component-ch')) && n !== 'designer-new-screen' && n !== 'designer-build' && n !== 'designer-library-command');
  if (needsScreen && !fs.existsSync(screen)) for (const pre of ['designer-new-screen', 'designer-build']) if (!chosen.includes(pre)) chosen.unshift(pre);
  if (chosen.includes('designer-build') && chosen.includes('designer-new-screen')) {
    // keep the order: create, then draw
    chosen.splice(chosen.indexOf('designer-build'), 1); chosen.splice(chosen.indexOf('designer-new-screen') + 1, 0, 'designer-build');
  }
  fs.mkdirSync(path.join(cfg.outDir, 'raw'), { recursive: true });
  const { browser, page } = await connect();
  const save = async (name, marks, zoom) => {
    const raw = path.join(cfg.outDir, 'raw', `${name}.png`);
    await shot(page, raw);
    await annotate(raw, path.join(cfg.outDir, `${name}.png`), marks, zoom);
  };
  let failed = 0;
  for (const n of chosen) {
    try { await reset(page); await SCENES[n]({ page, save }); console.log(`ok     ${n}`); }
    catch (e) { failed++; console.log(`FAILED ${n}: ${e.message.split('\n')[0]}`); }
  }
  await reset(page);
  browser.disconnect();
  console.log(`Images in ${cfg.outDir}${failed ? ` (${failed} scene(s) failed)` : ''}`);
}

const node = (script, extra = []) => execSync(`node ${JSON.stringify(path.join(HERE, script))} ${extra.map((a) => JSON.stringify(a)).join(' ')}`, { stdio: 'inherit' });

switch (cmd) {
  case 'setup': setup(); console.log(`Ready: ${cfg.workDir}`); break;
  case 'start': await start(); console.log('Test VS Code running'); break;
  case 'stop': stop(); break;
  case 'shots': await shots(args); break;
  case 'diagram': node('diagram-contributing.mjs'); break;
  case 'insert': node('insert-images.mjs', args); break;
  case 'list': console.log(Object.keys(SCENES).join('\n')); break;
  case 'all':
    stop(); setup(); await start(); await shots([]); stop();
    node('diagram-contributing.mjs'); node('insert-images.mjs');
    break;
  default:
    console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
}
