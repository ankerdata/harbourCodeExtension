// node pacing.check.mjs
import assert from 'assert';
import { fit, moved, readingTime } from './pacing.mjs';

const frame = (...lit) => { const f = new Uint8Array(100); for (const i of lit) f[i] = 255; return f; };
assert(!moved(frame(), frame(3, 13, 23), 10), 'the text cursor is not movement');
assert(moved(frame(), frame(2, 3, 4, 5, 6, 7), 10), 'a letter is movement');

const text = 'F2 renames it everywhere';
const still = fit(Array(150).fill(false), [{ from: 0, to: 15, en: text, pt: text }], 10);
assert(Math.abs(still.captions[0].to - readingTime(text)) <= 0.1, 'a still caption lasts its reading time');

const busy = fit(Array(150).fill(true), [{ from: 0, to: 15, en: text, pt: text }], 10);
assert.strictEqual(busy.frames.length, 150, 'nothing that moves is cut');

const short = fit(Array(10).fill(true), [{ from: 0, to: 1, en: text, pt: text }], 10);
assert.strictEqual(short.captions[0].to, Math.ceil(readingTime(text) * 10) / 10, 'a short caption is held');
console.log('pacing ok');
