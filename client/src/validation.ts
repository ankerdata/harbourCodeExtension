import * as vscode from "vscode";
import * as cp from "child_process";
import * as path from "path";
import * as readline from "readline";
import { localize } from "./messageBundle";
import {
  isSamePath,
  resolveCompilerExecutable,
  resolveReportedFile,
  resolveSettingPath,
} from "./validationPaths";
import {
  findMessageSubject,
  isUnusedWarning,
  isUnusedWarningForGeneratedCode,
} from "./validationMatch";
import { ignoredWarningCodes, isIgnoredWarning } from "./validationFilter";
import { identifierKey, isServerUnusedDiagnostic } from "./validationDedup";
import {
  compilerMessageCode,
  diagnosticDocPath,
  explanationLanguage,
} from "./diagnosticDocs";

/** Language of the explanation pages: the setting, or the VS Code display language. */
const pageLanguage = (): string =>
  explanationLanguage(
    vscode.workspace
      .getConfiguration("harbour")
      .get("diagnostics.explanationLanguage"),
    vscode.env.language,
  );

let diagnosticCollection: vscode.DiagnosticCollection;

// Where the explanation pages are installed (`docs/diagnostics`).
let extensionPath = "";

export function activate(context: vscode.ExtensionContext): void {
  extensionPath = context.extensionPath;
  diagnosticCollection = vscode.languages.createDiagnosticCollection("harbour");
  context.subscriptions.push(diagnosticCollection);

  vscode.workspace.onDidOpenTextDocument(
    validate,
    undefined,
    context.subscriptions,
  );
  vscode.workspace.onDidSaveTextDocument(
    validate,
    undefined,
    context.subscriptions,
  );
  vscode.workspace.onDidCloseTextDocument(
    removeValidation,
    undefined,
    context.subscriptions,
  );
  // A changed setting (hidden warnings, warning level, include paths...) is
  // applied to the open files at once, not only on their next save.
  vscode.workspace.onDidChangeConfiguration(
    revalidateOnSettingChange,
    undefined,
    context.subscriptions,
  );
  if (
    vscode.window.activeTextEditor &&
    vscode.window.activeTextEditor.document
  ) {
    validate(vscode.window.activeTextEditor.document);
  }
}

/** Settings that change what validation reports. */
const VALIDATION_SETTINGS = [
  "harbour.validating",
  "harbour.warningLevel",
  "harbour.validation",
  "harbour.extraIncludePaths",
  "harbour.extraOptions",
  "harbour.compilerExecutable",
  "harbour.diagnostics.explanationLanguage",
];

/**
 * Validates the open Harbour files again when a validation setting changes.
 * Turning `harbour.validating` off clears what was reported.
 */
function revalidateOnSettingChange(
  event: vscode.ConfigurationChangeEvent,
): void {
  if (
    !VALIDATION_SETTINGS.some((setting) => event.affectsConfiguration(setting))
  )
    return;
  if (
    !vscode.workspace.getConfiguration("harbour").get<boolean>("validating")
  ) {
    diagnosticCollection.clear();
    return;
  }
  for (const document of vscode.workspace.textDocuments) validate(document);
}

export function deactivate(): void {
  diagnosticCollection.dispose();
}

const valRegEx = /^\r?(?:([^\(]*)\((\d+)\)\s+)?(Warning|Error)\s+([^\r\n]*)/;

function validate(textDocument: vscode.TextDocument): void {
  if (textDocument.languageId !== "harbour") return;
  const section = vscode.workspace.getConfiguration("harbour");
  if (!section.get<boolean>("validating")) return;
  const warningLevel = section.get<number>("warningLevel", 1);
  const ignoredCodes = ignoredWarningCodes(
    section.get<unknown>("validation.ignoreWarnings", []),
  );
  const args: string[] = [
    "-s",
    "-q0",
    "-m",
    "-n0",
    "-w" + warningLevel,
    textDocument.fileName,
  ];
  const file_cwd = path.dirname(textDocument.fileName);
  // `${workspaceFolder}` and relative paths are taken from the workspace
  // folder that holds the document; a file opened outside any workspace
  // falls back to its own folder.
  const workspaceFolder =
    vscode.workspace.getWorkspaceFolder(textDocument.uri)?.uri.fsPath ??
    file_cwd;
  const extraIncludePaths = section.get<string[]>("extraIncludePaths", []);
  for (const includePath of extraIncludePaths) {
    args.push("-I" + resolveSettingPath(includePath, workspaceFolder));
  }
  const extraOptions = section.get<string>("extraOptions", "");
  args.push(
    ...extraOptions.split(" ").filter((el) => el.length !== 0 || el === "-ge1"),
  );
  const diagnostics: Record<string, vscode.Diagnostic[]> = {};
  diagnostics[textDocument.fileName] = [];
  const doneSubjects: Record<number, string[]> = {};
  function parseLine(subLine: string): void {
    const r = valRegEx.exec(subLine);
    if (!r) return;
    if (isIgnoredWarning(r[3], r[4], ignoredCodes)) return;
    const reportedFile = resolveReportedFile(
      r[1] ?? "",
      file_cwd,
      textDocument.fileName,
    );
    let lineNr = r[2] ? parseInt(r[2]) - 1 : 0;
    const severity =
      r[3] === "Warning"
        ? vscode.DiagnosticSeverity.Warning
        : vscode.DiagnosticSeverity.Error;
    // A message about an include file (.ch) cannot be matched against the
    // document's text: its line number belongs to the other file, and may
    // even be past the document's end. It is reported on that file's line.
    if (!isSamePath(reportedFile, textDocument.fileName)) {
      if (!(reportedFile in diagnostics)) diagnostics[reportedFile] = [];
      const includeDiag = new vscode.Diagnostic(
        new vscode.Range(lineNr, 0, lineNr, Number.MAX_SAFE_INTEGER),
        r[4],
        severity,
      );
      addCodeAndExplanation(includeDiag, r[4]);
      diagnostics[reportedFile].push(includeDiag);
      return;
    }
    const documentFile = textDocument.fileName;
    const subject = r[4].match(/'([^']+)'/g);
    if (subject && subject.length > 1 && subject[1].indexOf("(") >= 0) {
      const nSub = subject[1].match(/\(([0-9]+)\)/);
      if (nSub) {
        lineNr = parseInt(nSub[1]) - 1;
      }
    }
    if (subject && subject.length > 0) {
      if (
        lineNr in doneSubjects &&
        doneSubjects[lineNr].indexOf(subject[0]) >= 0
      )
        return;
      if (!(lineNr in doneSubjects)) doneSubjects[lineNr] = [];
      doneSubjects[lineNr].push(subject[0]);
    }
    lineNr = Math.min(Math.max(lineNr, 0), textDocument.lineCount - 1);
    const line = textDocument.lineAt(lineNr);
    let putAll = true;
    if (subject) {
      const identifier = subject[0].substring(1, subject[0].length - 1);
      const occurrences = findMessageSubject(
        (n) => textDocument.lineAt(n).text,
        lineNr,
        identifier,
        r[4],
      );
      // An unused identifier that only exists in a preprocessor expansion
      // (e.g. the `Self` codeblock parameter of FiveWin's ON INIT) cannot be
      // fixed in the source; without this it marked the whole line unused,
      // or a same-named variable of the statement.
      if (isUnusedWarningForGeneratedCode(r[4], occurrences.length)) return;
      for (const occurrence of occurrences) {
        putAll = false;
        const diag = new vscode.Diagnostic(
          new vscode.Range(
            occurrence.line,
            occurrence.start,
            occurrence.line,
            occurrence.end,
          ),
          r[4],
          severity,
        );
        if (isUnusedWarning(r[4])) {
          diag.tags = [vscode.DiagnosticTag.Unnecessary];
        }
        addCodeAndExplanation(diag, r[4]);
        diagnostics[documentFile].push(diag);
      }
    }
    if (putAll) {
      const diag = new vscode.Diagnostic(line.range, r[4], severity);
      addCodeAndExplanation(diag, r[4]);
      diagnostics[documentFile].push(diag);
    }
  }
  const compilerExecutable = resolveCompilerExecutable(
    section.get<string>("compilerExecutable", "harbour"),
    workspaceFolder,
  );
  const child = cp.spawn(compilerExecutable, args, { cwd: file_cwd });
  child.on("error", () => {
    vscode.window.showWarningMessage(
      localize("harbour.validation.NoExe", compilerExecutable),
    );
  });
  const reader = readline.createInterface({ input: child.stderr });
  reader.on("line", (d) => parseLine(d));
  child.on("exit", () => {
    dropUnusedAlreadyReportedByServer(
      textDocument,
      diagnostics[textDocument.fileName],
    );
    for (const file in diagnostics) {
      if (Object.prototype.hasOwnProperty.call(diagnostics, file)) {
        const infos = diagnostics[file];
        diagnosticCollection.set(vscode.Uri.file(file), infos);
      }
    }
  });
}

/**
 * Gives a compiler diagnostic its code (`W0001`) and, for a code with an
 * explanation page (`diagnosticDocs.ts`), two ways to open that page, both
 * plain file links so every view opens them:
 * - the code itself links to the page (hover, Problems panel, View Problem);
 * - a related-information entry, "W0001: what it means and how to fix it",
 *   listed under the message in View Problem (Alt+F8) and the Problems panel.
 * The quick fixes also key off the code.
 */
function addCodeAndExplanation(
  diagnostic: vscode.Diagnostic,
  message: string,
): void {
  const code = compilerMessageCode(message);
  if (code === undefined) return;
  const docPath = diagnosticDocPath(extensionPath, code, pageLanguage());
  if (docPath === undefined) {
    diagnostic.code = code;
    return;
  }
  const page = vscode.Uri.file(docPath);
  diagnostic.code = { value: code, target: page };
  diagnostic.relatedInformation = [
    new vscode.DiagnosticRelatedInformation(
      new vscode.Location(page, new vscode.Position(0, 0)),
      localize("harbour.diagnostic.explanation", code),
    ),
  ];
}

/**
 * Removes, in place, the compiler's unused-variable warnings for identifiers
 * the language server already reports on the same line (see
 * `validationDedup.ts`), so the same problem is not listed twice.
 */
function dropUnusedAlreadyReportedByServer(
  textDocument: vscode.TextDocument,
  compilerDiagnostics: vscode.Diagnostic[] | undefined,
): void {
  if (!compilerDiagnostics || compilerDiagnostics.length === 0) return;
  const reportedByServer = new Set(
    vscode.languages
      .getDiagnostics(textDocument.uri)
      .filter((diag) => isServerUnusedDiagnostic(diag.code))
      .map((diag) =>
        identifierKey(diag.range.start.line, textDocument.getText(diag.range)),
      ),
  );
  if (reportedByServer.size === 0) return;
  for (let i = compilerDiagnostics.length - 1; i >= 0; i--) {
    const diag = compilerDiagnostics[i];
    if (!diag.tags?.includes(vscode.DiagnosticTag.Unnecessary)) continue;
    const key = identifierKey(
      diag.range.start.line,
      textDocument.getText(diag.range),
    );
    if (reportedByServer.has(key)) compilerDiagnostics.splice(i, 1);
  }
}

function removeValidation(textDocument: vscode.TextDocument): void {
  diagnosticCollection.delete(textDocument.uri);
}
