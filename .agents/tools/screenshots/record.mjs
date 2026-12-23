// Videos of the features for the README (Marketplace) and the site. Drives the running test VS Code
// through puppeteer, records each scene once and writes, in out/motion:
//   <name>.en.mp4 and <name>.pt.mp4   subtitled videos
//   <name>.en.gif                     what the README shows (the Marketplace does not play <video>)
//   <name>.card.jpg                   the image of the feature, with a play button
//
//   node run.mjs start                      keep the test VS Code running
//   node record.mjs prepare                 settings of the recordings (bigger font, hidden build/)
//   node record.mjs list                    list the scenes
//   node record.mjs scene <name...>         record some scenes
//   node record.mjs all                     record every scene and join them into presentation
//   node record.mjs join                    only join the scenes already recorded
//   node record.mjs pace <name...|all>      fit the timing of recorded scenes again, without recording
//   node record.mjs publish                 copy the results to docs/public/motion
//
import fs from 'fs';
import path from 'path';
import { spawn, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { cfg, REPO, toLocal } from './config.mjs';
import { connect, reset, shot } from './vscode.mjs';
import { scenes as motionScenes } from './scenes/motion.mjs';
import { fit, moved } from './pacing.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FFMPEG = path.join(HERE, 'node_modules', 'ffmpeg-static', 'ffmpeg');
const OUT = path.join(cfg.outDir, 'motion');

const SIZE = { width: 1280, height: 800 };
const FPS = 15;
const GIF_WIDTH = 960;
const LANGS = ['en', 'pt'];
const file = (name) => path.join(OUT, name);

function ffmpeg(args) {
  const r = spawnSync(FFMPEG, ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${r.status}`);
}

/** Formats a timestamp for ASS: H:MM:SS.cc */
function assTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const cs = Math.round((seconds - Math.floor(seconds)) * 100);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

/** Builds an ASS subtitle file with timed captions, white text on a 65%-black box. */
function writeAss(captions, assPath, { width, height }) {
  const fontSize = Math.round(height / 22);
  const marginV = Math.round(height / 14);
  // BorderStyle 3 = opaque box. BackColour's alpha is &HAA (65% opaque) in ABGR hex.
  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,Arial,${fontSize},&H00FFFFFF,&H00FFFFFF,&H00000000,&H55000000,1,0,0,0,100,100,0,0,3,2,0,2,40,40,${marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
  // Commas are safe in the Text field (it's the last format field, parsed to end of line).
  const lines = (captions || []).map(({ from, to, text }) =>
    `Dialogue: 0,${assTime(from)},${assTime(to)},Caption,,0,0,0,,${text.replace(/\n/g, '\\N')}`
  ).join('\n');
  fs.writeFileSync(assPath, header + lines + '\n');
}

/** ffmpeg filter that burns the captions of one language; returns the filter and its temporary file. */
function assFilter(captions, lang, target, size) {
  const assPath = `${target}.ass`;
  writeAss(captions.map((c) => ({ from: c.from, to: c.to, text: c[lang] })), assPath, size);
  const escape = (p) => p.replace(/\\/g, '/').replace(/:/g, '\\:');
  const fonts = fs.existsSync('/mnt/c/Windows/Fonts') ? '/mnt/c/Windows/Fonts' : '/usr/share/fonts';
  return { assPath, filter: `ass=filename='${escape(assPath)}':fontsdir='${escape(fonts)}'` };
}

/** H.264 MP4 with the captions of one language. */
function toMp4(webm, mp4, captions, lang) {
  const { assPath, filter } = assFilter(captions, lang, mp4, SIZE);
  ffmpeg(['-i', webm, '-vf', filter, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-crf', '23',
    '-movflags', '+faststart', mp4]);
  fs.rmSync(assPath, { force: true });
}

/** GIF with its own palette; 8 fps and only the changed area of each frame keep it small. */
function toGif(webm, gif, captions, lang) {
  const size = { width: GIF_WIDTH, height: Math.round(GIF_WIDTH * SIZE.height / SIZE.width) };
  const { assPath, filter } = assFilter(captions, lang, gif, size);
  ffmpeg(['-i', webm, '-filter_complex',
    `fps=8,scale=${size.width}:${size.height}:flags=lanczos,${filter},split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle`,
    gif]);
  fs.rmSync(assPath, { force: true });
}

/** The image of a feature: a frame of its video with its title and a play button. */
async function card(png, jpg, title) {
  const browser = await puppeteer.connect({ browserURL: cfg.chromeUrl, defaultViewport: null });
  const page = await browser.newPage();
  await page.setViewport(SIZE);
  const data = fs.readFileSync(png).toString('base64');
  await page.setContent(`<body style="margin:0;width:1280px;height:800px;overflow:hidden;font-family:Segoe UI,Arial,sans-serif">
    <img src="data:image/png;base64,${data}" style="width:1280px;height:800px">
    <div style="position:absolute;left:570px;top:330px;width:140px;height:140px;border-radius:50%;background:rgba(0,0,0,.65);border:4px solid #fff">
      <div style="position:absolute;left:52px;top:36px;border-left:56px solid #fff;border-top:34px solid transparent;border-bottom:34px solid transparent"></div></div>
    <div style="position:absolute;left:0;bottom:0;width:100%;padding:22px 0;background:rgba(9,30,66,.94);color:#fff;font-size:52px;font-weight:600;text-align:center">${title}</div></body>`);
  await page.screenshot({ path: jpg, type: 'jpeg', quality: 82 });
  await page.close();
  browser.disconnect();
}

/** Records one scene by polling Page.captureScreenshot into a temp folder of PNG frames,
 * then composing them into a WebM at the scene's end. A self-scheduling setTimeout guards
 * against overlapping captures when a frame takes longer than 1/fps, so no frame is ever
 * dropped silently. The scene's `start()` begins capturing; before that, setup is free to
 * open files and reach whatever state the demo needs.
 */
async function recordScene(page, sceneName) {
  const scene = motionScenes[sceneName];
  if (!scene) throw new Error(`Unknown motion scene: ${sceneName}`);
  fs.mkdirSync(OUT, { recursive: true });
  const framesDir = file(`${sceneName}.frames`);
  fs.rmSync(framesDir, { recursive: true, force: true });
  fs.mkdirSync(framesDir, { recursive: true });
  const webm = file(`${sceneName}.webm`);
  const still = file(`${sceneName}.still.png`);
  fs.rmSync(still, { force: true });
  await reset(page);
  await new Promise((r) => setTimeout(r, 400));
  const cdp = await page.createCDPSession();
  let t0 = null;
  let stopped = false;
  let frameIndex = 0;
  const start = async () => {
    if (t0) return;
    t0 = Date.now();
    const periodMs = Math.round(1000 / FPS);
    // self-scheduling loop: never two captures at once, never a silently-skipped tick.
    const loop = async () => {
      if (stopped) return;
      const started = Date.now();
      try {
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 88, fromSurface: true });
        if (!stopped) {
          const p = path.join(framesDir, `f${String(frameIndex++).padStart(6, '0')}.jpg`);
          fs.writeFileSync(p, Buffer.from(data, 'base64'));
        }
      } catch (e) { process.stderr.write(`[capture@${((Date.now() - t0) / 1000).toFixed(1)}s] ${e.message.split('\n')[0]}\n`); }
      if (stopped) return;
      const wait = Math.max(0, periodMs - (Date.now() - started));
      setTimeout(loop, wait);
    };
    loop();
  };
  /** Captions: say(en, pt) closes the previous one; poster() keeps the frame of the feature's image. */
  const captions = [];
  const say = (en, pt) => {
    const at = (Date.now() - t0) / 1000;
    if (captions.length) captions.at(-1).to = at;
    captions.push({ from: at, to: at, en, pt });
  };
  const poster = () => shot(page, still);
  /** Stops the recording, so the cleanup of a scene is not part of its video. */
  let endedAt = null;
  const end = () => { endedAt = Date.now(); stopped = true; };
  try {
    await scene.run({ page, start, say, poster, end });
    if (!t0) throw new Error(`Scene ${sceneName} never called start()`);
    const duration = ((endedAt ?? Date.now()) - t0) / 1000;
    if (captions.length) captions.at(-1).to = duration;
    stopped = true;
    // give the in-flight capture time to finish writing
    await new Promise((r) => setTimeout(r, 300));
    try { await cdp.detach(); } catch { /* already detached */ }
    // compose the frames into a WebM at the configured fps
    if (frameIndex === 0) throw new Error(`${sceneName}: no frames captured`);
    // Real fps the screenshot loop managed. Feed that as input rate so the output plays
    // at real wall-clock speed even when capture is slower than the nominal fps.
    const realFps = frameIndex / duration;
    process.stderr.write(`[scene] ${sceneName}: ${frameIndex} frames / ${duration.toFixed(1)}s = ${realFps.toFixed(1)} fps\n`);
    const r = spawnSync(FFMPEG, [
      '-y', '-loglevel', 'error',
      '-framerate', realFps.toFixed(3),
      '-i', path.join(framesDir, 'f%06d.jpg'),
      '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '34', '-pix_fmt', 'yuv420p',
      '-row-mt', '1', '-deadline', 'realtime', '-cpu-used', '5',
      webm,
    ], { stdio: 'inherit' });
    if (r.status !== 0) throw new Error(`ffmpeg compose failed: ${r.status}`);
    fs.rmSync(framesDir, { recursive: true, force: true });
    if (!fs.existsSync(still)) throw new Error(`${sceneName}: no poster()`);
    fs.writeFileSync(file(`${sceneName}.json`), JSON.stringify({ captions, duration }, null, 2));
    return duration;
  } catch (e) {
    stopped = true;
    try { await cdp.detach(); } catch { /* already */ }
    throw e;
  }
}

/** For each frame of the video, whether the screen moved since the one before. */
async function movement(webm) {
  const decoder = spawn(FFMPEG, ['-loglevel', 'error', '-i', webm, '-vf', `fps=${FPS}`, '-f', 'rawvideo', '-pix_fmt', 'gray', '-']);
  const size = SIZE.width * SIZE.height;
  const changed = [];
  let previous = null;
  let pending = Buffer.alloc(0);
  for await (const chunk of decoder.stdout) {
    pending = Buffer.concat([pending, chunk]);
    while (pending.length >= size) {
      const frame = pending.subarray(0, size);
      changed.push(!previous || moved(previous, frame, SIZE.width));
      previous = Buffer.from(frame);
      pending = pending.subarray(size);
    }
  }
  if (!changed.length) throw new Error(`no frames in ${webm}`);
  return changed;
}

/**
 * Encodes the videos of a recorded scene with the timing fitted to its captions. The recording
 * (<name>.webm and <name>.json) is left as it is, so the timing can be fitted again.
 */
async function encode(name) {
  const { captions } = JSON.parse(fs.readFileSync(file(`${name}.json`), 'utf8'));
  const plan = fit(await movement(file(`${name}.webm`)), captions, FPS);
  const dir = file(`${name}.frames`);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  ffmpeg(['-i', file(`${name}.webm`), '-vf', `fps=${FPS}`, '-q:v', '2', path.join(dir, 'in%06d.jpg')]);
  const pad = (n) => String(n).padStart(6, '0');
  plan.frames.forEach((source, i) => fs.linkSync(path.join(dir, `in${pad(source + 1)}.jpg`), path.join(dir, `out${pad(i)}.jpg`)));
  const paced = file(`${name}.paced.mp4`);
  ffmpeg(['-framerate', String(FPS), '-i', path.join(dir, 'out%06d.jpg'), '-c:v', 'libx264', '-qp', '0', '-pix_fmt', 'yuv420p', paced]);
  for (const lang of LANGS) toMp4(paced, file(`${name}.${lang}.mp4`), plan.captions, lang);
  toGif(paced, file(`${name}.en.gif`), plan.captions, 'en');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(paced);
  return plan.frames.length / FPS;
}

/** Records scenes one by one, then encodes each. Returns false if one failed. */
async function record(names) {
  for (const n of names) if (!motionScenes[n]) throw new Error(`Unknown scene: ${n} (node record.mjs list)`);
  let ok = true;
  for (const name of names) {
    const { browser, page } = await connect();
    try {
      await recordScene(page, name);
      const duration = await encode(name);
      await card(file(`${name}.still.png`), file(`${name}.card.jpg`), motionScenes[name].title);
      console.log(`ok     ${name} (${duration.toFixed(1)}s)`);
    } catch (e) {
      ok = false;
      console.log(`FAILED ${name}: ${e.message.split('\n')[0]}`);
    } finally {
      await reset(page).catch(() => {});
      browser.disconnect();
    }
  }
  return ok;
}

/** presentation.<lang>.mp4: every scene, one after the other, for the home page of the site. */
function join() {
  for (const lang of LANGS) {
    const list = file('concat.txt');
    fs.writeFileSync(list, Object.keys(motionScenes).map((n) => `file '${file(`${n}.${lang}.mp4`)}'`).join('\n'));
    ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-vf', 'fps=15', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '25',
      '-movflags', '+faststart', file(`presentation.${lang}.mp4`)]);
    ffmpeg(['-i', file(`${Object.keys(motionScenes)[0]}.still.png`), '-q:v', '4', file(`presentation.${lang}.poster.jpg`)]);
    fs.rmSync(list);
  }
}

/** Copies what the README and the site use to docs/public/motion. */
function publish() {
  const dir = path.join(REPO, 'docs', 'public', 'motion');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const names = Object.keys(motionScenes).flatMap((n) => [`${n}.en.mp4`, `${n}.en.gif`, `${n}.card.jpg`]);
  for (const lang of LANGS) names.push(`presentation.${lang}.mp4`, `presentation.${lang}.poster.jpg`);
  for (const n of names) fs.copyFileSync(file(n), path.join(dir, n));
  console.log(`${names.length} files in ${dir}`);
}

/** Bigger text than in the screenshots of the site, so the videos stay readable when scaled down. */
function prepare() {
  const settings = path.join(toLocal(cfg.workDir), 'profile', 'User', 'settings.json');
  const value = JSON.parse(fs.readFileSync(settings, 'utf8'));
  Object.assign(value, {
    'editor.fontSize': 18,
    'editor.stickyScroll.enabled': false,
    'files.exclude': { build: true },
    'debug.toolBarLocation': 'floating',
    'task.saveBeforeRun': 'never',
  });
  fs.writeFileSync(settings, JSON.stringify(value, null, 2));
}

const [cmd = 'help', ...rest] = process.argv.slice(2);

switch (cmd) {
  case 'list': console.log(Object.keys(motionScenes).join('\n')); break;
  case 'prepare': prepare(); break;
  case 'scene': process.exitCode = (await record(rest)) ? 0 : 1; break;
  case 'all': if (await record(Object.keys(motionScenes))) join(); else process.exitCode = 1; break;
  case 'join': join(); break;
  case 'pace':
    for (const name of rest[0] === 'all' ? Object.keys(motionScenes) : rest) console.log(`paced  ${name} (${(await encode(name)).toFixed(1)}s)`);
    break;
  case 'publish': publish(); break;
  default:
    console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
}
