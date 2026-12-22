import { DesignerLibrary } from "./library";
import { clauseValues, statementsWithLines } from "./prgSync";
import { clauseKey, uniqueClauseGroups } from "./screenChecks";

/**
 * Check of the `.prg`, with the same `uniqueClauses` rules of the libraries
 * used by the designer: inside one routine, two controls (`REDEFINE` or `@`)
 * with the same values of a group of clauses (`DATASET oDs FIELD 'nome'`)
 * are an error, since they would share the same column of the dataset. Pure
 * code (no `vscode`); the diagnostics are made by the caller.
 */

export interface PrgClauseProblem {
  /** line (0-based) where the statement starts */
  line: number;
  /** the clauses and their values, as written (`DATASET oDs FIELD 'nome'`) */
  clauses: string;
  /** lines (1-based, for the message) of the other statements with the same values */
  otherLines: number[];
}

const ROUTINE = /^\s*(?:static\s+|init\s+|exit\s+)?(?:function|procedure|method)\b/i;

/** Words that end the value of a clause besides the clauses of the components. */
const COMMON_STOPS = ["ID", "OF", "WINDOW", "DIALOG", "VAR", "PROMPT", "PROMPTS", "ITEMS", "SIZE", "PIXEL"];

/** Names of all the clauses known by the libraries: they end the value of the one before. */
function clauseNames(libraries: DesignerLibrary[]): string[] {
  const names = new Set<string>(COMMON_STOPS);
  for (const lib of libraries)
    for (const c of lib.components) for (const p of c.properties ?? []) {
      if (p.kind === "choice") for (const v of p.values ?? []) names.add(v.toUpperCase());
      else if (p.kind !== "raw") names.add(p.name.toUpperCase());
    }
  return [...names];
}

/** Problems of the text of a `.prg`; nothing when no library has `uniqueClauses`. */
export function checkPrg(text: string, libraries: DesignerLibrary[]): PrgClauseProblem[] {
  const groups = uniqueClauseGroups(libraries);
  if (groups.length === 0) return [];
  const lines = text.split(/\r?\n/);
  const names = clauseNames(libraries);
  const problems: PrgClauseProblem[] = [];
  // routines: the lines where each one starts (the code before the first is one more)
  const starts = [0, ...lines.map((l, i) => (ROUTINE.test(l) ? i : -1)).filter((i) => i > 0)];
  const statements = statementsWithLines(lines).filter((s) => /^(REDEFINE\b|@)/i.test(s.text));
  starts.forEach((start, r) => {
    const end = r + 1 < starts.length ? starts[r + 1] : lines.length;
    const inRoutine = statements.filter((s) => s.line >= start && s.line < end);
    for (const group of groups) {
      const props = group.map((name) => ({ name }));
      const stops = names.filter((n) => !group.includes(n));
      const seen = new Map<string, { line: number; clauses: string }[]>();
      for (const s of inRoutine) {
        const values = clauseValues(s.text, props, stops);
        const key = clauseKey((name) => values.get(name), group);
        if (key === undefined) continue;
        const clauses = group.map((n) => `${n} ${values.get(n)}`).join(" ");
        seen.set(key, [...(seen.get(key) ?? []), { line: s.line, clauses }]);
      }
      for (const same of seen.values()) {
        if (same.length < 2) continue;
        for (const x of same)
          problems.push({
            line: x.line,
            clauses: x.clauses,
            otherLines: same.filter((o) => o !== x).map((o) => o.line + 1),
          });
      }
    }
  });
  return problems;
}
