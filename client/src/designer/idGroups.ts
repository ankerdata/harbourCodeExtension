/**
 * Groups of control ids of the screen designer (`harbour.designer.idGroups`):
 * each kind of control (input fields, buttons, labels...) takes its ids from
 * its own sequence, which starts at a number of its own or follows the
 * sequence of another group.
 *
 * Kept free of the `vscode` module so it can be unit tested. The webview
 * (`designer/designer.js`) has a copy of `idGroupIndex` and `nextControlId`:
 * both must stay the same.
 */

/** One group as written in the setting. */
export interface IdGroupSetting {
  /** Shown in the settings, and used by `follows` and by `idGroup` of a library component. */
  name: string;
  /** First id of the group. Ignored when `follows` names another group. */
  start?: number;
  /** Name of the group whose sequence this one shares. */
  follows?: string;
  /** Components of the group, by name (`EXGET`, `BUTTON`...). */
  components?: string[];
  /** Window classes of the group (`Edit`, `Button`...), for components not listed by name. */
  classes?: string[];
}

/** A group ready for the webview: names in lower case and the sequence resolved. */
export interface IdGroup {
  name: string;
  /** First id of the sequence of the group. */
  start: number;
  /** Index of the group that owns the sequence (itself, or the one it follows). */
  sequence: number;
  /** Components of the group, lower case. */
  components: string[];
  /** Window classes of the group, lower case. */
  classes: string[];
}

/** Start of a group without `start` (and of every control when there are no groups). */
export const DEFAULT_ID_START = 101;

/** How ids are numbered: one sequence for the whole screen, or one per window. */
export type IdNumbering = "screen" | "window";

/** The `harbour.designer.idNumbering` setting, `screen` when not valid. */
export function idNumbering(setting: unknown): IdNumbering {
  return setting === "window" ? "window" : "screen";
}

const strings = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string" && v.trim() !== "").map((v) => v.trim().toLowerCase())
    : [];

/**
 * Reads `harbour.designer.idGroups`. Entries without a name are skipped (and
 * so is a second entry with a name already used); a `start` that is not a
 * positive whole number is taken as {@link DEFAULT_ID_START}; a `follows`
 * that names no group, or that goes round in a circle, is ignored and the
 * group uses its own `start`.
 */
export function normalizeIdGroups(setting: unknown): IdGroup[] {
  if (!Array.isArray(setting)) return [];
  const entries: IdGroupSetting[] = [];
  for (const item of setting) {
    if (!item || typeof item !== "object") continue;
    const entry = item as IdGroupSetting;
    if (typeof entry.name !== "string" || entry.name.trim() === "") continue;
    const name = entry.name.trim();
    if (entries.some((e) => e.name.toLowerCase() === name.toLowerCase())) continue;
    entries.push({ ...entry, name });
  }
  const indexOf = (name: unknown) =>
    typeof name === "string" ? entries.findIndex((e) => e.name.toLowerCase() === name.trim().toLowerCase()) : -1;
  const startOf = (entry: IdGroupSetting) =>
    typeof entry.start === "number" && Number.isInteger(entry.start) && entry.start > 0
      ? entry.start
      : DEFAULT_ID_START;
  return entries.map((entry, index) => {
    // the group that owns the sequence: follow `follows` while it leads somewhere new
    let sequence = index;
    const seen = new Set([index]);
    for (let next = indexOf(entries[sequence].follows); next >= 0; next = indexOf(entries[sequence].follows)) {
      if (seen.has(next)) {
        // a circle: the group keeps its own sequence
        sequence = index;
        break;
      }
      seen.add(next);
      sequence = next;
    }
    return {
      name: entry.name,
      start: startOf(entries[sequence]),
      sequence,
      components: strings(entry.components),
      classes: strings(entry.classes),
    };
  });
}

/** What decides the group of a control: its component and its window class. */
export interface IdTarget {
  /** Name of the component (`EXGET`), when the control has one. */
  component?: string;
  /** `idGroup` of the component in its library, when it has one. */
  idGroup?: string;
  /** Window class of the control (`Edit`). */
  className?: string;
}

/**
 * Group of a control: the `idGroup` of its component in the library, then
 * the group that lists the component, then the group that lists its window
 * class, and the first group when none does. -1 when there are no groups.
 */
export function idGroupIndex(groups: IdGroup[], target: IdTarget): number {
  if (groups.length === 0) return -1;
  const byName = (name: string | undefined, pick: (g: IdGroup) => string[] | string) => {
    if (!name) return -1;
    const wanted = name.toLowerCase();
    return groups.findIndex((g) => {
      const value = pick(g);
      return Array.isArray(value) ? value.includes(wanted) : value.toLowerCase() === wanted;
    });
  };
  for (const index of [
    byName(target.idGroup, (g) => g.name),
    byName(target.component, (g) => g.components),
    byName(target.className, (g) => g.classes),
  ])
    if (index >= 0) return index;
  return 0;
}

/** A control already in the screen (or window) where the new id goes. */
export interface IdHolder extends IdTarget {
  id: string;
}

/**
 * Next id for a control: one more than the highest id of its sequence in
 * `scope` (the controls of the whole screen, or of the window), or the start
 * of the sequence; an id already used in `scope` by any control is skipped.
 * Ids that are not plain numbers (`IDOK`, `-1`...) are not counted.
 *
 * Without groups, the rule of the first versions: labels (`Static`) from
 * 4001, every other control from 101.
 */
export function nextControlId(groups: IdGroup[], target: IdTarget, scope: IdHolder[]): string {
  const numberOf = (c: IdHolder) => {
    const n = parseInt(c.id, 10);
    return isNaN(n) || String(n) !== String(c.id).trim() || n <= 0 ? undefined : n;
  };
  let start: number;
  let sameSequence: (c: IdHolder, n: number) => boolean;
  if (groups.length === 0) {
    const label = (c: IdTarget) => (c.className || "").toLowerCase() === "static";
    const isLabel = label(target);
    start = isLabel ? 4001 : DEFAULT_ID_START;
    sameSequence = (_c, n) => (isLabel ? n > 4000 : n < 4000);
  } else {
    const sequence = groups[idGroupIndex(groups, target)].sequence;
    start = groups[sequence].start;
    sameSequence = (c) => groups[idGroupIndex(groups, c)].sequence === sequence;
  }
  const used = new Set<number>();
  let highest = start - 1;
  for (const c of scope) {
    const n = numberOf(c);
    if (n === undefined) continue;
    used.add(n);
    if (sameSequence(c, n)) highest = Math.max(highest, n);
  }
  let id = highest + 1;
  while (used.has(id)) id++;
  return String(id);
}
