/**
 * Finds the class of the object before `:` so that completion can offer
 * only the members of that class and of its parents.
 */
import { ClassInfo, ClassMember, FunctionInfo, cleanLine } from "./classes";

/** Finds a class by its name in lower case. */
export type ClassLookup = (nameCmp: string) => ClassInfo | undefined;

/** Finds a function by its name in lower case. */
export type FunctionLookup = (nameCmp: string) => FunctionInfo | undefined;

/**
 * Commands that create an object, from the `#xcommand` rules of the
 * includes: `"define dialog"` → `"tdialog"`.
 */
export type CommandObjects = Map<string, string>;

export interface InferenceContext {
  /** logical lines of the routine, from its first line to the cursor */
  lines: string[];
  /** class of `Self` and `::` (inside a METHOD) */
  selfClass?: string;
  lookup: ClassLookup;
  commandObjects?: CommandObjects;
  /** to follow calls of functions that give back an object */
  functions?: FunctionLookup;
}

/** Limit for following variables, calls and members (and for cycles). */
const MAX_DEPTH = 12;

/** Members of a class and of its parents; the nearest one wins. */
export function allMembers(
  cls: ClassInfo,
  lookup: ClassLookup,
): ClassMember[] {
  const result = new Map<string, ClassMember>();
  const visited = new Set<string>();
  const queue: ClassInfo[] = [cls];
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current.nameCmp)) continue;
    visited.add(current.nameCmp);
    for (const [key, member] of current.members)
      if (!result.has(key)) result.set(key, member);
    for (const p of current.parents) {
      const parent = lookup(p);
      if (parent) queue.push(parent);
    }
  }
  return [...result.values()];
}

/** A member of a class, looking in the parents too. */
export function findMember(
  cls: ClassInfo,
  name: string,
  lookup: ClassLookup,
): { member: ClassMember; owner: ClassInfo } | undefined {
  const key = name.toLowerCase();
  const visited = new Set<string>();
  const queue: ClassInfo[] = [cls];
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current.nameCmp)) continue;
    visited.add(current.nameCmp);
    const member = current.members.get(key);
    if (member) return { member, owner: current };
    for (const p of current.parents) {
      const parent = lookup(p);
      if (parent) queue.push(parent);
    }
  }
  return undefined;
}

/**
 * Takes the expression that ends at the end of `text`: names, `::`, calls
 * `(...)`, indexes `[...]` and `:` between them.
 * `"x := oBrw:AddColuna( 'a' )"` → `"oBrw:AddColuna( 'a' )"`.
 */
export function trailingExpression(text: string): string {
  let i = text.length - 1;
  while (i >= 0 && /\s/.test(text[i])) i--;
  const end = i + 1;
  let depth = 0;
  for (; i >= 0; i--) {
    const c = text[i];
    if (c === ")" || c === "]") {
      depth++;
      continue;
    }
    if (c === "(" || c === "[") {
      if (depth === 0) break;
      depth--;
      continue;
    }
    if (depth > 0) continue;
    if (/[\w:]/.test(c)) continue;
    if (/\s/.test(c)) {
      // spaces are allowed only before "(" of a call: Foo ( x )
      let k = i;
      while (k >= 0 && /\s/.test(text[k])) k--;
      if (text[i + 1] === "(" && k >= 0 && /\w/.test(text[k])) {
        i = k + 1;
        continue;
      }
      break;
    }
    break;
  }
  return text.substring(i + 1, end).trim();
}

interface Segment {
  name: string;
  call: boolean;
  index: boolean;
}

/** Splits `oBrw:AddColuna( x ):Header` in its parts. */
function splitChain(
  expression: string,
): { selfStart: boolean; segments: Segment[] } | undefined {
  let rest = expression.trim();
  let selfStart = false;
  if (rest.startsWith("::")) {
    selfStart = true;
    rest = rest.substring(2);
  }
  const segments: Segment[] = [];
  while (rest.length > 0) {
    const m = /^\s*(\w+)\s*/.exec(rest);
    if (!m) return undefined;
    rest = rest.substring(m[0].length);
    const segment: Segment = { name: m[1], call: false, index: false };
    while (rest[0] === "(" || rest[0] === "[") {
      const open = rest[0];
      const close = open === "(" ? ")" : "]";
      let depth = 0;
      let k = 0;
      for (; k < rest.length; k++) {
        if (rest[k] === open) depth++;
        else if (rest[k] === close && --depth === 0) break;
      }
      if (k >= rest.length) return undefined;
      if (open === "(") segment.call = true;
      else segment.index = true;
      rest = rest.substring(k + 1).trimStart();
    }
    segments.push(segment);
    if (rest.length === 0) break;
    if (rest[0] !== ":") return undefined;
    rest = rest.substring(1);
  }
  return { selfStart, segments };
}

/** Class (lower case) of the value of a member, when it can be known. */
export function memberClass(
  member: ClassMember,
  lookup: ClassLookup,
  commandObjects: CommandObjects | undefined,
  depth: number,
  functions?: FunctionLookup,
): string | undefined {
  if (depth > MAX_DEPTH) return undefined;
  if (member.valueClass && lookup(member.valueClass)) return member.valueClass;
  if (member.returnsSelf) return member.className;
  const owner = lookup(member.className);
  if (member.kind === "method" && member.returnExpressions && member.body) {
    for (const expression of member.returnExpressions) {
      const found = inferExpression(
        expression,
        {
          lines: member.body,
          selfClass: member.className,
          lookup,
          commandObjects,
          functions,
        },
        depth + 1,
      );
      if (found) return found;
    }
  }
  if (member.kind === "data" && owner) {
    for (const a of owner.assignments.get(member.name.toLowerCase()) ?? []) {
      const found = inferExpression(
        a.expression,
        {
          lines: a.body,
          selfClass: owner.nameCmp,
          lookup,
          commandObjects,
          functions,
        },
        depth + 1,
      );
      if (found) return found;
    }
  }
  return undefined;
}

/**
 * Class (lower case) of the value of an expression like `oBrw`,
 * `TFoo():New()`, `::oDlg` or `oBrw:AddColuna()`.
 */
export function inferExpression(
  expression: string,
  ctx: InferenceContext,
  depth = 0,
): string | undefined {
  if (depth > MAX_DEPTH) return undefined;
  const chain = splitChain(expression);
  if (!chain || (chain.segments.length === 0 && !chain.selfStart))
    return undefined;
  let current: string | undefined;
  let rest = chain.segments;
  if (chain.selfStart) {
    current = ctx.selfClass;
  } else {
    const first = rest[0];
    rest = rest.slice(1);
    if (first.index) return undefined;
    const firstCmp = first.name.toLowerCase();
    if (firstCmp === "self" && !first.call) current = ctx.selfClass;
    else if (first.call && ctx.lookup(firstCmp)) current = firstCmp;
    else if (first.call) current = functionClass(firstCmp, ctx, depth + 1);
    else current = inferVariable(first.name, ctx, depth + 1);
  }
  for (const segment of rest) {
    if (!current) return undefined;
    const cls = ctx.lookup(current);
    if (!cls) return undefined;
    if (segment.name.toLowerCase() === "super" && !segment.call) {
      // ::Super is the parent class
      current = cls.parents[0];
      continue;
    }
    const found = findMember(cls, segment.name, ctx.lookup);
    if (!found && segment.name.toLowerCase() === "new" && !segment.index) {
      // New() not declared in the class (inherited from the base object)
      continue;
    }
    if (!found || segment.index) return undefined;
    current = memberClass(
      found.member,
      ctx.lookup,
      ctx.commandObjects,
      depth + 1,
      ctx.functions,
    );
  }
  return current && ctx.lookup(current) ? current : undefined;
}

/** Class of the value a function gives back, from its RETURN statements. */
function functionClass(
  nameCmp: string,
  ctx: InferenceContext,
  depth: number,
): string | undefined {
  const fn = ctx.functions?.(nameCmp);
  if (!fn || depth > MAX_DEPTH) return undefined;
  for (const expression of fn.returnExpressions) {
    const found = inferExpression(
      expression,
      { ...ctx, lines: fn.body, selfClass: undefined },
      depth + 1,
    );
    if (found) return found;
  }
  return undefined;
}

/** Splits at the commas that are not inside brackets. */
function splitTopLevel(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if ("([{".includes(c)) depth++;
    else if (")]}".includes(c)) depth--;
    else if (c === "," && depth === 0) {
      parts.push(text.substring(start, i));
      start = i + 1;
    }
  }
  parts.push(text.substring(start));
  return parts;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Class (lower case) of a variable: the last assignment, `AS CLASS` in its
 * declaration or a command that creates it (`DEFINE DIALOG oDlg`), looking
 * from the cursor up to the start of the routine.
 */
export function inferVariable(
  name: string,
  ctx: InferenceContext,
  depth = 0,
): string | undefined {
  if (depth > MAX_DEPTH) return undefined;
  const n = escapeRegExp(name);
  const declaration = new RegExp(
    `^\\s*(?:local|static|private|public)\\b.*\\b${n}\\s+as\\s+(?:object\\s+)?class\\s+(\\w+)`,
    "i",
  );
  const assignment = new RegExp(`(?:^|[\\s,(;])${n}\\s*:?=\\s*(.+)$`, "i");
  for (let l = ctx.lines.length - 1; l >= 0; l--) {
    const line = ctx.lines[l];
    if (!new RegExp(`\\b${n}\\b`, "i").test(line)) continue;
    const decl = declaration.exec(line);
    if (decl && ctx.lookup(decl[1].toLowerCase()))
      return decl[1].toLowerCase();
    const a = assignment.exec(line);
    if (a) {
      // the value ends at the first comma outside brackets (LOCAL a := 1, b)
      const value = splitTopLevel(a[1])[0].trim();
      if (trailingExpression(value) === value) {
        const found = inferExpression(value, ctx, depth + 1);
        if (found) return found;
      }
    }
    if (ctx.commandObjects) {
      const cmd = /^\s*(\w+)\s+(\w+)\s+(\w+)\b/.exec(line);
      if (cmd && cmd[3].toLowerCase() === name.toLowerCase()) {
        const cls = ctx.commandObjects.get(
          (cmd[1] + " " + cmd[2]).toLowerCase(),
        );
        if (cls && ctx.lookup(cls)) return cls;
      }
    }
  }
  return undefined;
}

/**
 * Where the routine around a line starts and, for a METHOD, its class.
 * Inside `CLASS ... ENDCLASS` (INLINE methods) the class is that one.
 */
export function enclosingRoutine(
  lines: string[],
  lineNr: number,
): { start: number; selfClass?: string } {
  for (let l = lineNr; l >= 0; l--) {
    const code = cleanLine(lines[l] ?? "");
    const method = /^\s*method\s+\w+\b.*?\bclass\s+(\w+)/i.exec(code);
    if (method) return { start: l, selfClass: method[1].toLowerCase() };
    if (/^\s*(?:static\s+)?(?:function|procedure)\s+\w+/i.test(code))
      return { start: l };
    const cls =
      /^\s*(?:create\s+)?class\s+(?!method\b|data\b|var\b)(\w+)/i.exec(code);
    if (cls) return { start: l, selfClass: cls[1].toLowerCase() };
    if (/^\s*(?:endclass|end\s+class)\b/i.test(code)) return { start: l + 1 };
  }
  return { start: 0 };
}

/**
 * Reads the `#xcommand` / `#command` rules that create an object:
 * `DEFINE DIALOG <oDlg> ... => <oDlg> := TDialog():New(...)`.
 */
export function parseCommandObjects(
  text: string,
  target: CommandObjects,
): void {
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*#\s*x?command\b/i.test(lines[i])) continue;
    let rule = lines[i];
    while (rule.trimEnd().endsWith(";") && i + 1 < lines.length)
      rule = rule.trimEnd().slice(0, -1) + " " + lines[++i];
    const arrow = rule.indexOf("=>");
    if (arrow < 0) continue;
    const left = rule.substring(0, arrow).replace(/^\s*#\s*x?command\s+/i, "");
    const right = rule.substring(arrow + 2);
    const head = /^(\w+)\s+(\w+)\s+\[?\s*<(\w+)>/.exec(left);
    if (!head) continue;
    const created = new RegExp(
      `<${escapeRegExp(head[3])}>\\s*:?=\\s*\\]?\\s*(\\w+)\\s*\\(\\s*\\)\\s*:`,
      "i",
    ).exec(right);
    if (!created) continue;
    const key = (head[1] + " " + head[2]).toLowerCase();
    if (!target.has(key)) target.set(key, created[1].toLowerCase());
  }
}
