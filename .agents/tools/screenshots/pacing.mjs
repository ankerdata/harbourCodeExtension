// Makes each caption last as long as it takes to read it and to see what happens: the still time
// of a recording is cut, and a caption that is too short holds its last frame.

/** A screen that stays still is shown for this long, enough to see the result of an action. */
const HOLD = 1.2;
/** Time to read a caption, or to say it aloud: about 14 characters a second. */
export const readingTime = (...texts) => Math.max(2.5, Math.max(...texts.map((t) => t.length)) / 14 + 0.8);

/**
 * True when two gray frames differ in more than the text cursor: the cursor is a bar a few pixels
 * wide, so a change that narrow is only its blinking. A typed letter is wider and counts.
 */
export function moved(a, b, width) {
  let left = width;
  let right = -1;
  for (let i = 0; i < a.length; i++) {
    if (Math.abs(a[i] - b[i]) <= 40) continue;
    const x = i % width;
    if (x < left) left = x;
    if (x > right) right = x;
    if (right - left >= 4) return true;
  }
  return false;
}

/**
 * Chooses the frames of the fitted video.
 * @param changed changed[i] is true when frame i differs from the one before it
 * @param captions [{ from, to, ... }] in seconds of the recording
 * @returns frames (indexes of the recording, in order, repeated to hold) and the new captions
 */
export function fit(changed, captions, fps) {
  const hold = Math.round(HOLD * fps);
  const frames = [];
  const fitted = captions.map((caption, n) => {
    const first = n === 0 ? 0 : Math.round(caption.from * fps);
    const end = n === captions.length - 1 ? changed.length : Math.round(captions[n + 1].from * fps);
    const keep = [];
    const cut = [];
    let still = 0;
    for (let i = first; i < end; i++) {
      still = changed[i] ? 0 : still + 1;
      (still > hold ? cut : keep).push(i);
    }
    const need = Math.ceil(readingTime(caption.en, caption.pt) * fps);
    // too short to read: give back still time first, then repeat the last frame
    keep.push(...cut.splice(0, Math.max(0, need - keep.length)));
    keep.sort((a, b) => a - b);
    while (keep.length < need) keep.push(keep.at(-1));
    const from = frames.length / fps;
    frames.push(...keep);
    return { ...caption, from, to: frames.length / fps };
  });
  return { frames, captions: fitted };
}
