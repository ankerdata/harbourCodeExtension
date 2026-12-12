import { Info, Provider, reference } from "./provider";

// Unused-variable analysis for the language server's own diagnostics.
//
// Works on the parser output alone (`Provider.funcList` declarations and
// `Provider.references` occurrences, both of which already skip strings and
// comments), plus the text of the lines to tell reads from writes. Kept free
// of the LSP connection so it can be unit tested against parsed fixtures.
//
// Only symbols whose every use is visible in the file are checked: LOCAL and
// STATIC variables and routine parameters. PRIVATE, PUBLIC and MEMVAR are
// dynamically scoped (another routine, or a macro, can use them), so they are
// never reported.

/** What was found wrong with a variable. */
export type UnusedProblem =
  /** declared and never referenced again */
  | "unused"
  /** only ever assigned (`x := ...`), never read */
  | "neverRead";

export interface UnusedVariable {
  name: string;
  /** `local`, `static` or `param`, as the parser names them */
  kind: string;
  problem: UnusedProblem;
  /** zero-based position of the declaration */
  line: number;
  col: number;
}

/**
 * A plain assignment to the identifier on its left. Compound assignments
 * (`+=`, `++`...) read the old value, so they count as reads here.
 */
const PLAIN_ASSIGNMENT_AFTER = /^\s*:=(?!=)/;

/**
 * Text before an assignment that turns it into a read of the variable:
 * - `FOR i := 1 TO n`, the loop compares and increments `i`;
 * - `DEFAULT x := v` (std.ch), which expands to `IF x == NIL; x := v; ENDIF`.
 */
const READS_BEFORE_ASSIGNMENT = /\b(?:for|default)\s+$/i;

const CHECKED_KINDS = new Set(["local", "static", "param"]);

/**
 * Whether an occurrence only writes the variable: `x := value`, not part of a
 * `FOR` or `DEFAULT` that also reads it.
 */
export function isPlainWrite(
  lineText: string,
  col: number,
  wordLength: number,
): boolean {
  if (!PLAIN_ASSIGNMENT_AFTER.test(lineText.slice(col + wordLength)))
    return false;
  return !READS_BEFORE_ASSIGNMENT.test(lineText.slice(0, col));
}

/** A routine declared inside CLASS ... ENDCLASS: its parameters belong to the implementation. */
function isClassBodyDeclaration(routine: Info): boolean {
  const owner = routine.parent;
  if (!owner || owner.kind !== "class") return false;
  return (
    routine.startLine >= owner.startLine &&
    (owner.endLine === undefined || routine.startLine <= owner.endLine)
  );
}

function isInside(line: number, routine: Info): boolean {
  return (
    line >= routine.startLine &&
    (routine.endLine === undefined || line <= routine.endLine)
  );
}

/**
 * The occurrences of a declared variable that belong to it: inside its
 * routine for a routine-level symbol; anywhere in the file for a file-level
 * STATIC, except inside routines that declare their own variable with the
 * same name (which shadows it).
 */
function occurrencesOf(provider: Provider, declaration: Info): reference[] {
  const all = (provider.references[declaration.nameCmp] ?? []).filter(
    (ref) => ref.type === "variable",
  );
  const routine = declaration.parent;
  if (routine) return all.filter((ref) => isInside(ref.line, routine));
  const shadowingRoutines = provider.funcList
    .filter(
      (info) =>
        info !== declaration &&
        info.nameCmp === declaration.nameCmp &&
        CHECKED_KINDS.has(info.kind) &&
        info.parent !== undefined,
    )
    .map((info) => info.parent as Info);
  return all.filter(
    (ref) => !shadowingRoutines.some((owner) => isInside(ref.line, owner)),
  );
}

/**
 * Finds the LOCAL, STATIC and parameter declarations of a parsed file that
 * are never used, or only ever assigned.
 *
 * @param provider The parsed file.
 * @param getLine Returns the text of a zero-based line of the same file.
 */
export function findUnusedVariables(
  provider: Provider,
  getLine: (line: number) => string,
): UnusedVariable[] {
  const found: UnusedVariable[] = [];
  for (const declaration of provider.funcList) {
    if (declaration.foundLike !== "definition") continue;
    if (!CHECKED_KINDS.has(declaration.kind)) continue;
    if (
      declaration.kind === "param" &&
      declaration.parent &&
      isClassBodyDeclaration(declaration.parent)
    )
      continue;

    const uses = occurrencesOf(provider, declaration).filter(
      (ref) =>
        !(ref.line === declaration.startLine && ref.col === declaration.startCol),
    );
    let problem: UnusedProblem | undefined;
    if (uses.length === 0) {
      // `LOCAL x := value` with no other use: the value is never read.
      problem = isPlainWrite(
        getLine(declaration.startLine),
        declaration.startCol,
        declaration.name.length,
      )
        ? "neverRead"
        : "unused";
    } else if (
      // A parameter that is only assigned may be an output parameter, passed
      // by reference (`Foo( @x )`); that is not visible from inside the
      // routine, so parameters are reported only when never used at all.
      declaration.kind !== "param" &&
      uses.every((ref) =>
        isPlainWrite(getLine(ref.line), ref.col, declaration.name.length),
      )
    )
      problem = "neverRead";
    if (!problem) continue;

    found.push({
      name: declaration.name,
      kind: declaration.kind,
      problem,
      line: declaration.startLine,
      col: declaration.startCol,
    });
  }
  return found;
}

/** Values of `harbour.diagnostics.unusedVariables`. */
export type UnusedVariablesSetting = "off" | "hint" | "warning";

/** Default of `harbour.diagnostics.unusedVariables`. */
export const DEFAULT_UNUSED_VARIABLES_SETTING: UnusedVariablesSetting = "hint";

/** Diagnostic codes, also used by the client to recognise these diagnostics. */
export const UNUSED_VARIABLE_CODE = "unused-variable";
export const UNREAD_VARIABLE_CODE = "unread-variable";

/**
 * Reads `harbour.diagnostics.unusedVariables`; anything unknown (or missing)
 * gives the default.
 */
export function parseUnusedVariablesSetting(
  value: unknown,
): UnusedVariablesSetting {
  return value === "off" || value === "hint" || value === "warning"
    ? value
    : DEFAULT_UNUSED_VARIABLES_SETTING;
}

/** LSP DiagnosticSeverity / DiagnosticTag values, kept local to stay free of the LSP package. */
const SEVERITY_WARNING = 2;
const SEVERITY_HINT = 4;
const TAG_UNNECESSARY = 1;

const KIND_LABEL: Record<string, string> = {
  local: "Local variable",
  static: "Static variable",
  param: "Parameter",
};

export interface UnusedDiagnostic {
  range: {
    start: { line: number; character: number };
    end: { line: number; character: number };
  };
  severity: number;
  code: string;
  source: string;
  message: string;
  tags: number[];
}

/**
 * Turns the unused variables of a file into LSP diagnostics on each
 * declaration's name, tagged Unnecessary (rendered faded). Returns no
 * diagnostics when the setting is `off`.
 */
export function unusedVariableDiagnostics(
  variables: UnusedVariable[],
  setting: UnusedVariablesSetting,
): UnusedDiagnostic[] {
  if (setting === "off") return [];
  const severity = setting === "warning" ? SEVERITY_WARNING : SEVERITY_HINT;
  return variables.map((variable) => {
    const label = KIND_LABEL[variable.kind] ?? "Variable";
    const unused = variable.problem === "unused";
    return {
      range: {
        start: { line: variable.line, character: variable.col },
        end: { line: variable.line, character: variable.col + variable.name.length },
      },
      severity,
      code: unused ? UNUSED_VARIABLE_CODE : UNREAD_VARIABLE_CODE,
      source: "harbour",
      message: unused
        ? `${label} '${variable.name}' is declared but never used.`
        : `${label} '${variable.name}' is assigned but its value is never read.`,
      tags: [TAG_UNNECESSARY],
    };
  });
}
