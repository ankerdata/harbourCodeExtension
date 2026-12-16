/**
 * Reads classes from Harbour source text: their parents, their members and
 * what is needed to find the class of the value a member gives back.
 *
 * It works on text only (no parser state), so it can read library folders
 * (FiveWin sources, for example) as well as the files of the workspace.
 */

export interface ClassMember {
  name: string;
  kind: "method" | "data";
  /** class (lower case) that declares the member */
  className: string;
  /** class of the value, when it is written in the declaration */
  valueClass?: string;
  /** the method gives back the object itself (RETURN Self, CONSTRUCTOR) */
  returnsSelf?: boolean;
  /** expressions after the RETURN statements of the method body */
  returnExpressions?: string[];
  /** logical lines of the method body, to find the class of variables */
  body?: string[];
}

export interface ClassInfo {
  name: string;
  nameCmp: string;
  /** parent classes, lower case */
  parents: string[];
  members: Map<string, ClassMember>;
  /**
   * `::member := expression` found in the methods of the class, with the
   * body of the method, to find the class of DATA without `AS CLASS`
   */
  assignments: Map<string, { expression: string; body: string[] }[]>;
  file?: string;
  line: number;
}

export interface FunctionInfo {
  name: string;
  params: string;
  /** STATIC FUNCTION: visible only in its own file */
  isStatic: boolean;
  /** expressions after the RETURN statements */
  returnExpressions: string[];
  /** logical lines of the body, to find the class of variables */
  body: string[];
  file?: string;
  line: number;
}

export interface LogicalLine {
  text: string;
  line: number;
}

/**
 * Removes comments and the content of strings (the quotes stay), so that
 * words inside them are not read as code.
 */
export function cleanLine(line: string): string {
  let out = "";
  let i = 0;
  while (i < line.length) {
    const c = line[i];
    const next = line[i + 1];
    if ((c === "/" && next === "/") || (c === "&" && next === "&")) break;
    if (c === "/" && next === "*") {
      const end = line.indexOf("*/", i + 2);
      if (end < 0) break;
      out += " ";
      i = end + 2;
      continue;
    }
    if (c === '"' || c === "'") {
      const end = line.indexOf(c, i + 1);
      if (end < 0) break;
      out += c + c;
      i = end + 1;
      continue;
    }
    out += c;
    i++;
  }
  if (/^\s*(\*|note\b)/i.test(out)) return "";
  return out;
}

/**
 * Lines of code with the statements that continue on the next line (`;` at
 * the end) joined, comments removed and strings emptied.
 */
export function logicalLines(text: string): LogicalLine[] {
  const raw = text.split(/\r?\n/);
  const result: LogicalLine[] = [];
  let inBlockComment = false;
  for (let i = 0; i < raw.length; i++) {
    let line = raw[i];
    if (inBlockComment) {
      const end = line.indexOf("*/");
      if (end < 0) continue;
      line = line.substring(end + 2);
      inBlockComment = false;
    }
    const start = i;
    let code = cleanLine(line);
    if (/\/\*(?!.*\*\/)/.test(line) && !/\/\/.*\/\*/.test(line))
      inBlockComment = true;
    while (code.trimEnd().endsWith(";") && i + 1 < raw.length) {
      code = code.trimEnd().slice(0, -1) + " " + cleanLine(raw[++i]);
    }
    result.push({ text: code, line: start });
  }
  return result;
}

const CLASS_START =
  /^\s*(?:create\s+)?class\s+(?!method\b|data\b|var\b)(\w+)(?:\s+(?:from|inherit)\s+(\w+(?:\s*,\s*\w+)*))?/i;
const CLASS_END = /^\s*(?:endclass|end\s+class)\b/i;
const DATA_DECL = /^\s*(?:class\s*)?(?:data|var|classdata|classvar)\s+(.+)$/i;
const METHOD_DECL = /^\s*(?:class\s+)?(?:method|message|access)\s+(\w+)(.*)$/i;
const METHOD_DEF = /^\s*method\s+(\w+)\b.*?\bclass\s+(\w+)/i;
const ROUTINE_DEF =
  /^\s*(static\s+|init\s+|exit\s+)?(?:function|procedure)\s+(\w+)\s*(\([^)]*\))?/i;
const RETURN_STMT = /^\s*return\b\s*(.*)$/i;
const DATA_OPTIONS =
  /\s(as|init|exported|export|hidden|protected|readonly|ro|visible|persistent|property|instantiate|shared|is|in)\b/i;

/** Class created by an expression like `TFoo()` or `TFoo():New( ... )`. */
function constructorClass(expression: string): string | undefined {
  const m = /^(\w+)\s*\(\s*\)\s*(?::\s*\w+\s*(?:\(.*\))?)?$/.exec(
    expression.trim(),
  );
  return m ? m[1].toLowerCase() : undefined;
}

function dataValueClass(options: string): string | undefined {
  const asClass = /\bas\s+(?:object\s+)?class\s+(\w+)/i.exec(options);
  if (asClass) return asClass[1].toLowerCase();
  const init = /\binit\s+(.+)$/i.exec(options);
  if (init) return constructorClass(init[1]);
  return undefined;
}

function newClass(name: string, parents: string, line: number, file?: string) {
  const info: ClassInfo = {
    name,
    nameCmp: name.toLowerCase(),
    parents: parents
      ? parents
          .split(",")
          .map((p) => p.trim().toLowerCase())
          .filter((p) => p.length > 0)
      : [],
    members: new Map(),
    assignments: new Map(),
    file,
    line,
  };
  return info;
}

function addMember(cls: ClassInfo, member: ClassMember) {
  const key = member.name.toLowerCase();
  const old = cls.members.get(key);
  if (!old) cls.members.set(key, member);
  else {
    old.valueClass ??= member.valueClass;
    old.returnsSelf ||= member.returnsSelf;
  }
}

/**
 * Reads the classes and the public functions of a source.
 */
export function scanSource(
  text: string,
  file?: string,
): { classes: ClassInfo[]; functions: FunctionInfo[] } {
  const classes = new Map<string, ClassInfo>();
  const functions: FunctionInfo[] = [];
  let inClass: ClassInfo | undefined;
  let method: { cls: string; name: string; body: string[] } | undefined;
  let routine: FunctionInfo | undefined;

  const finishMethod = () => {
    if (routine) {
      for (const l of routine.body) {
        const r = RETURN_STMT.exec(l);
        if (r && r[1].trim().length > 0)
          routine.returnExpressions.push(r[1].trim());
      }
      routine = undefined;
    }
    if (!method) return;
    const cls = classes.get(method.cls);
    if (cls) {
      const returns: string[] = [];
      for (const l of method.body) {
        const r = RETURN_STMT.exec(l);
        if (r && r[1].trim().length > 0) returns.push(r[1].trim());
      }
      const member: ClassMember = {
        name: method.name,
        kind: "method",
        className: cls.nameCmp,
      };
      if (returns.length > 0 && returns.every((r) => /^self$/i.test(r)))
        member.returnsSelf = true;
      addMember(cls, member);
      const stored = cls.members.get(method.name.toLowerCase())!;
      if (!stored.returnsSelf && returns.length > 0) {
        stored.returnExpressions = returns;
        stored.body = method.body;
      }
      for (const l of method.body) {
        const a = /^\s*::\s*(\w+)\s*:=\s*(.+)$/.exec(l);
        if (!a) continue;
        const key = a[1].toLowerCase();
        if (!cls.assignments.has(key)) cls.assignments.set(key, []);
        cls.assignments
          .get(key)!
          .push({ expression: a[2].trim(), body: method.body });
      }
    }
    method = undefined;
  };

  for (const { text: code, line } of logicalLines(text)) {
    if (inClass) {
      if (CLASS_END.test(code)) {
        inClass = undefined;
        continue;
      }
      const data = DATA_DECL.exec(code);
      if (data) {
        const rest = data[1];
        const cut = rest.search(DATA_OPTIONS);
        const names = cut < 0 ? rest : rest.substring(0, cut);
        const valueClass = cut < 0 ? undefined : dataValueClass(rest.substring(cut));
        for (const n of names.split(",")) {
          const name = n.trim();
          if (/^\w+$/.test(name))
            addMember(inClass, {
              name,
              kind: "data",
              className: inClass.nameCmp,
              valueClass,
            });
        }
        continue;
      }
      const decl = METHOD_DECL.exec(code);
      if (decl) {
        const options = decl[2];
        const isAccess = /^\s*access\b/i.test(code);
        const inline = /\binline\b(.*)$/i.exec(options);
        addMember(inClass, {
          name: decl[1],
          kind: isAccess ? "data" : "method",
          className: inClass.nameCmp,
          returnsSelf:
            /\bconstructor\b/i.test(options) ||
            decl[1].toLowerCase() === "new" ||
            (inline !== null && /(^|[\s,(])self\s*\)?\s*$/i.test(inline[1])),
          valueClass: inline ? constructorClass(inline[1]) : undefined,
        });
      }
      continue;
    }
    const cls = CLASS_START.exec(code);
    if (cls) {
      finishMethod();
      inClass = newClass(cls[1], cls[2] ?? "", line, file);
      classes.set(inClass.nameCmp, inClass);
      continue;
    }
    const def = METHOD_DEF.exec(code);
    if (def) {
      finishMethod();
      method = { cls: def[2].toLowerCase(), name: def[1], body: [] };
      continue;
    }
    const def2 = ROUTINE_DEF.exec(code);
    if (def2) {
      finishMethod();
      if (!def2[1] || /^static/i.test(def2[1])) {
        routine = {
          name: def2[2],
          params: def2[3] ?? "()",
          isStatic: !!def2[1],
          returnExpressions: [],
          body: [],
          file,
          line,
        };
        functions.push(routine);
      }
      continue;
    }
    if (method) method.body.push(code);
    else if (routine) routine.body.push(code);
  }
  finishMethod();
  return { classes: [...classes.values()], functions };
}
