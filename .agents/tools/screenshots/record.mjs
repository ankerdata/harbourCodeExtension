// Motion captures for the README/site. Drives the running test VS Code through puppeteer,
// recording a WebM via page.screencast, then composes a subtitled MP4 and a GIF with ffmpeg.
//
//   node run.mjs start                           # keep the test VS Code running
//   node record.mjs list                         # list the motion scenes
//   node record.mjs scene <name> [--lang en]     # record one scene to out/motion/<name>.<lang>.{webm,mp4,gif}
//   node record.mjs all [--lang en]              # record every scene and concatenate into presentation.<lang>.{mp4,gif}
//
import fs from 'fs';
import path from 'path';
import { spawn, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { cfg } from './config.mjs';
import { connect, reset } from './vscode.mjs';
import { scenes as motionScenes } from './scenes/motion.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FFMPEG = path.join(HERE, 'node_modules', 'ffmpeg-static', 'ffmpeg');
const OUT = path.join(cfg.outDir, 'motion');

function parseArgs(argv) {
  const out = { _: [], lang: 'en', fps: 15, width: 1280, height: 800 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--lang') out.lang = argv[++i];
    else if (a === '--fps') out.fps = Number(argv[++i]);
    else if (a === '--width') out.width = Number(argv[++i]);
    else if (a === '--height') out.height = Number(argv[++i]);
    else out._.push(a);
  }
  return out;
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

/** Converts a WebM to an MP4 (H.264, faststart), burning ASS subtitles if any. */
function webmToMp4(webm, mp4, captions, size) {
  const args = ['-y', '-i', webm];
  if (captions && captions.length) {
    const assPath = mp4 + '.ass';
    writeAss(captions, assPath, size);
    // libass reads the file; escape colons in the path with backslash for ffmpeg filter graphs
    const escaped = assPath.replace(/\\/g, '/').replace(/:/g, '\\:');
    const fontsdir = (fs.existsSync('/mnt/c/Windows/Fonts') ? '/mnt/c/Windows/Fonts' : '/usr/share/fonts').replace(/:/g, '\\:');
    args.push('-vf', `ass=filename='${escaped}':fontsdir='${fontsdir}'`);
  }
  args.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', '20',
    '-movflags', '+faststart', mp4);
  const r = spawnSync(FFMPEG, args, { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${r.status}`);
  if (captions && captions.length) fs.rmSync(mp4 + '.ass', { force: true });
}

/** Builds a GIF palette and encodes with paletteuse for better colors; 12 fps keeps the file small. */
function webmToGif(webm, gif, captions, size) {
  const palette = gif + '.palette.png';
  const gifHeight = Math.round(720 * size.height / size.width);
  let assPath = null;
  let prefix = 'fps=12,scale=720:-2:flags=lanczos';
  if (captions && captions.length) {
    assPath = gif + '.ass';
    writeAss(captions, assPath, { width: 720, height: gifHeight });
    const escaped = assPath.replace(/\\/g, '/').replace(/:/g, '\\:');
    const fontsdir = (fs.existsSync('/mnt/c/Windows/Fonts') ? '/mnt/c/Windows/Fonts' : '/usr/share/fonts').replace(/:/g, '\\:');
    prefix = `${prefix},ass=filename='${escaped}':fontsdir='${fontsdir}'`;
  }
  // Pass 1: palette
  let r = spawnSync(FFMPEG, ['-y', '-i', webm, '-vf', `${prefix},palettegen=stats_mode=diff`, palette], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`ffmpeg palette failed: ${r.status}`);
  // Pass 2: encode
  r = spawnSync(FFMPEG, ['-y', '-i', webm, '-i', palette, '-lavfi',
    `${prefix} [x]; [x][1:v] paletteuse=dither=bayer:bayer_scale=5`, gif], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`ffmpeg gif failed: ${r.status}`);
  fs.rmSync(palette, { force: true });
  if (assPath) fs.rmSync(assPath, { force: true });
}

/** Concatenates WebM files into a single MP4, burning captions whose times span the whole timeline. */
function concatToMp4(webms, mp4, captions, size) {
  const listFile = path.join(OUT, 'concat.txt');
  fs.writeFileSync(listFile, webms.map((w) => `file '${path.resolve(w)}'`).join('\n'));
  const tempWebm = mp4 + '.temp.webm';
  let r = spawnSync(FFMPEG, ['-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', tempWebm], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`ffmpeg concat failed: ${r.status}`);
  webmToMp4(tempWebm, mp4, captions, size);
  fs.rmSync(tempWebm, { force: true });
  fs.rmSync(listFile, { force: true });
}

/** Records one scene by polling Page.captureScreenshot into a temp folder of PNG frames,
 * then composing them into a WebM at the scene's end. A self-scheduling setTimeout guards
 * against overlapping captures when a frame takes longer than 1/fps, so no frame is ever
 * dropped silently. The scene's `start()` begins capturing; before that, setup is free to
 * open files and reach whatever state the demo needs.
 */
async function recordScene(page, sceneName, lang, options) {
  const scene = motionScenes[sceneName];
  if (!scene) throw new Error(`Unknown motion scene: ${sceneName}`);
  fs.mkdirSync(OUT, { recursive: true });
  const framesDir = path.join(OUT, `${sceneName}.${lang}.frames`);
  fs.rmSync(framesDir, { recursive: true, force: true });
  fs.mkdirSync(framesDir, { recursive: true });
  const webm = path.join(OUT, `${sceneName}.${lang}.webm`);
  await reset(page);
  await new Promise((r) => setTimeout(r, 400));
  const cdp = await page.createCDPSession();
  let t0 = null;
  let stopped = false;
  let frameIndex = 0;
  const start = async () => {
    if (t0) return;
    t0 = Date.now();
    const periodMs = Math.round(1000 / options.fps);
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
  try {
    const captions = await scene({ page, lang, start });
    if (!t0) throw new Error(`Scene ${sceneName} never called start()`);
    const duration = (Date.now() - t0) / 1000;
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
    return { webm, captions, duration };
  } catch (e) {
    stopped = true;
    try { await cdp.detach(); } catch { /* already */ }
    throw e;
  }
}

async function runOne(name, lang, options) {
  const { browser, page } = await connect();
  try {
    const r = await recordScene(page, name, lang, options);
    const mp4 = path.join(OUT, `${name}.${lang}.mp4`);
    const gif = path.join(OUT, `${name}.${lang}.gif`);
    webmToMp4(r.webm, mp4, r.captions, { width: options.width, height: options.height });
    webmToGif(r.webm, gif, r.captions, { width: options.width, height: options.height });
    console.log(`ok     ${name} (${r.duration.toFixed(1)}s) → ${path.relative(process.cwd(), mp4)} + .gif`);
  } finally {
    browser.disconnect();
  }
}

async function runAll(lang, options) {
  const { browser, page } = await connect();
  const results = [];
  try {
    for (const name of Object.keys(motionScenes)) {
      try {
        const r = await recordScene(page, name, lang, options);
        results.push({ name, ...r });
        console.log(`ok     ${name} (${r.duration.toFixed(1)}s)`);
      } catch (e) {
        console.log(`FAILED ${name}: ${e.message.split('\n')[0]}`);
      }
    }
  } finally {
    browser.disconnect();
  }
  if (!results.length) return;
  // Offset each scene's captions by the running total of the previous scenes.
  let offset = 0;
  const captions = [];
  for (const r of results) {
    for (const c of r.captions || []) captions.push({ from: c.from + offset, to: c.to + offset, text: c.text });
    offset += r.duration;
  }
  const mp4 = path.join(OUT, `presentation.${lang}.mp4`);
  const gif = path.join(OUT, `presentation.${lang}.gif`);
  concatToMp4(results.map((r) => r.webm), mp4, captions, { width: options.width, height: options.height });
  // GIF from the composed MP4 (faster than concatenating WebMs twice).
  webmToGif(mp4, gif, null, { width: options.width, height: options.height });
  console.log(`\npresentation → ${path.relative(process.cwd(), mp4)} + .gif`);
}

const [cmd = 'help', ...rest] = process.argv.slice(2);
const opts = parseArgs(rest);

switch (cmd) {
  case 'list': console.log(Object.keys(motionScenes).join('\n')); break;
  case 'scene':
    if (!opts._[0]) { console.error('Usage: node record.mjs scene <name> [--lang en]'); process.exit(1); }
    await runOne(opts._[0], opts.lang, opts); break;
  case 'all': await runAll(opts.lang, opts); break;
  default:
    console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
}
