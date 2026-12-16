import * as fs from "fs";
import * as path from "path";
import { ClassInfo, FunctionInfo, scanSource } from "./classes";
import { CommandRule, parseCommandRules } from "./commandClauses";
import { CommandObjects, parseCommandObjects } from "./typeInference";

interface CachedFile<T> {
  mtimeMs: number;
  value: T;
}

function mtime(file: string): number | undefined {
  try {
    const st = fs.statSync(file);
    return st.isFile() ? st.mtimeMs : undefined;
  } catch {
    return undefined;
  }
}

/** Sources are read as latin1: classes and names are plain ASCII. */
function readText(file: string): string | undefined {
  try {
    return fs.readFileSync(file, "latin1");
  } catch {
    return undefined;
  }
}

/** Classes and functions of single files, read again when the file changes. */
export class FileSourceCache {
  private files = new Map<
    string,
    CachedFile<{ classes: ClassInfo[]; functions: FunctionInfo[] }>
  >();

  get(file: string): { classes: ClassInfo[]; functions: FunctionInfo[] } {
    const m = mtime(file);
    if (m === undefined) return { classes: [], functions: [] };
    const cached = this.files.get(file);
    if (cached && cached.mtimeMs === m) return cached.value;
    const value = scanSource(readText(file) ?? "", file);
    this.files.set(file, { mtimeMs: m, value });
    return value;
  }
}

/** How long the library is read before other requests get a turn. */
const SLICE_MS = 250;

/**
 * Classes and functions of the library folders (`harbour.libraryPaths`),
 * like the FiveWin sources. The folders are read once, in the background.
 */
export class LibraryIndex {
  classes = new Map<string, ClassInfo>();
  functions = new Map<string, FunctionInfo>();
  private folders: string[] = [];

  /** Reads the folders again when the list changed. */
  async load(folders: string[]): Promise<void> {
    const key = folders.join("|");
    if (key === this.folders.join("|")) return;
    this.folders = folders;
    const classes = new Map<string, ClassInfo>();
    const functions = new Map<string, FunctionInfo>();
    let sliceStart = Date.now();
    for (const folder of folders) {
      for (const file of listSources(folder)) {
        // synchronous reads in slices of time: asynchronous reads (or a pause
        // every few files) wait behind the workspace scan, which can take
        // minutes in a large workspace
        if (Date.now() - sliceStart > SLICE_MS) {
          await new Promise((r) => setImmediate(r));
          sliceStart = Date.now();
          if (key !== this.folders.join("|")) return;
        }
        const found = scanSource(readText(file) ?? "", file);
        for (const c of found.classes)
          if (!classes.has(c.nameCmp)) classes.set(c.nameCmp, c);
        for (const f of found.functions) {
          if (f.isStatic) continue;
          const k = f.name.toLowerCase();
          if (!functions.has(k)) functions.set(k, f);
        }
      }
      if (key !== this.folders.join("|")) return;
    }
    this.classes = classes;
    this.functions = functions;
  }
}

/** `.prg` files of a folder and its subfolders. */
function listSources(folder: string): string[] {
  const result: string[] = [];
  const pending = [folder];
  while (pending.length > 0) {
    const dir = pending.pop()!;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (!e.name.startsWith(".")) pending.push(full);
      } else if (/\.prg$/i.test(e.name)) result.push(full);
    }
  }
  return result;
}

interface IncludeEntry {
  objects: CommandObjects;
  rules: CommandRule[];
  includes: string[];
}

/**
 * What the `#xcommand` rules of the includes of a document say (following
 * nested includes): the commands that create objects, and the clauses of
 * each command.
 */
export class CommandObjectsCache {
  private files = new Map<string, CachedFile<IncludeEntry>>();

  collect(
    names: string[],
    documentDir: string,
    searchDirs: string[],
  ): CommandObjects {
    const result: CommandObjects = new Map();
    for (const entry of this.walk(names, documentDir, searchDirs))
      for (const [k, v] of entry.objects) if (!result.has(k)) result.set(k, v);
    return result;
  }

  /** The command rules of the includes, with their clauses. */
  collectRules(
    names: string[],
    documentDir: string,
    searchDirs: string[],
  ): CommandRule[] {
    return this.walk(names, documentDir, searchDirs).flatMap((entry) => entry.rules);
  }

  private walk(names: string[], documentDir: string, searchDirs: string[]): IncludeEntry[] {
    const entries: IncludeEntry[] = [];
    const visited = new Set<string>();
    const pending = names.map((name) => ({ name, dir: documentDir }));
    while (pending.length > 0) {
      const { name, dir } = pending.shift()!;
      const file = resolveInclude(name, dir, searchDirs);
      if (!file || visited.has(file)) continue;
      visited.add(file);
      const entry = this.read(file);
      if (!entry) continue;
      entries.push(entry);
      for (const inc of entry.includes)
        pending.push({ name: inc, dir: path.dirname(file) });
    }
    return entries;
  }

  private read(file: string): IncludeEntry | undefined {
    const m = mtime(file);
    if (m === undefined) return undefined;
    const cached = this.files.get(file);
    if (cached && cached.mtimeMs === m) return cached.value;
    const text = readText(file) ?? "";
    const objects: CommandObjects = new Map();
    parseCommandObjects(text, objects);
    const includes: string[] = [];
    for (const line of text.split(/\r?\n/)) {
      const inc = /^\s*#\s*include\s+["<]([^">]+)[">]/i.exec(line);
      if (inc) includes.push(inc[1].trim());
    }
    const value = { objects, rules: parseCommandRules(text), includes };
    this.files.set(file, { mtimeMs: m, value });
    return value;
  }
}

function resolveInclude(
  name: string,
  fromDir: string,
  searchDirs: string[],
): string | undefined {
  const candidates = path.isAbsolute(name)
    ? [name]
    : [fromDir, ...searchDirs].map((d) => path.join(d, name));
  for (const c of candidates)
    if (mtime(c) !== undefined) return path.normalize(c);
  return undefined;
}
