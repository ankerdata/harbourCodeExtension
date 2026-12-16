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

let diagnosticCollection: vscode.DiagnosticCollection;

export function activate(context: vscode.ExtensionContext): void {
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
  if (
    vscode.window.activeTextEditor &&
    vscode.window.activeTextEditor.document
  ) {
    validate(vscode.window.activeTextEditor.document);
  }
}

export function deactivate(): void {
  diagnosticCollection.dispose();
}

const valRegEx = /^\r?(?:([^\(]*)\((\d+)\)\s+)?(Warning|Error)\s+([^\r\n]*)/;
const lineContRegEx = /;(\s*(\/\/|&&|\/\*))?/;

function validate(textDocument: vscode.TextDocument): void {
  if (textDocument.languageId !== "harbour") return;
  const section = vscode.workspace.getConfiguration("harbour");
  if (!section.get<boolean>("validating")) return;
  const warningLevel = section.get<number>("warningLevel", 1);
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
      diagnostics[reportedFile].push(
        new vscode.Diagnostic(
          new vscode.Range(lineNr, 0, lineNr, Number.MAX_SAFE_INTEGER),
          r[4],
          severity,
        ),
      );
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
      let m: RegExpExecArray | null;
      subject[0] = subject[0].substring(1, subject[0].length - 1);
      const rr = new RegExp(
        "\\b" +
          subject[0].replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, "\\$&") +
          "\\b",
        "ig",
      );
      let testLine = line;
      do {
        while ((m = rr.exec(testLine.text))) {
          putAll = false;
          const diag = new vscode.Diagnostic(
            new vscode.Range(
              lineNr,
              m.index,
              lineNr,
              m.index + subject[0].length,
            ),
            r[4],
            severity,
          );
          if (r[4].indexOf("not used") > 0) {
            diag.tags = [vscode.DiagnosticTag.Unnecessary];
          }
          diagnostics[documentFile].push(diag);
        }
        if (lineNr === 0) break;
        testLine = textDocument.lineAt(--lineNr);
      } while (lineContRegEx.test(testLine.text));
    }
    if (putAll) {
      diagnostics[documentFile].push(
        new vscode.Diagnostic(line.range, r[4], severity),
      );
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
    for (const file in diagnostics) {
      if (Object.prototype.hasOwnProperty.call(diagnostics, file)) {
        const infos = diagnostics[file];
        diagnosticCollection.set(vscode.Uri.file(file), infos);
      }
    }
  });
}

function removeValidation(textDocument: vscode.TextDocument): void {
  diagnosticCollection.delete(textDocument.uri);
}
