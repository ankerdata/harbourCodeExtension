import * as vscode from "vscode";
import * as cp from "child_process";
import * as path from "path";
import * as readline from "readline";
import { localize } from "./messageBundle";
import { compilerMessageCode, diagnosticDocPath, explanationLanguage } from "./diagnosticDocs";

/** Language of the explanation pages: the setting, or the VS Code display language. */
const pageLanguage = (): string =>
  explanationLanguage(
    vscode.workspace.getConfiguration("harbour").get("diagnostics.explanationLanguage"),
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
  const extraIncludePaths = section.get<string[]>("extraIncludePaths", []);
  for (let i = 0; i < extraIncludePaths.length; i++) {
    let pathVal = extraIncludePaths[i];
    if (pathVal.indexOf("${workspaceFolder}") >= 0) {
      pathVal = pathVal.replace("${workspaceFolder}", file_cwd);
    }
    args.push("-I" + pathVal);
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
    if (!r[1]) r[1] = "";
    let lineNr = r[2] ? parseInt(r[2]) - 1 : 0;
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
    let line = textDocument.lineAt(lineNr);
    if (!(r[1] in diagnostics)) diagnostics[r[1]] = [];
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
            r[3] === "Warning"
              ? vscode.DiagnosticSeverity.Warning
              : vscode.DiagnosticSeverity.Error,
          );
          if (r[4].indexOf("not used") > 0) {
            diag.tags = [vscode.DiagnosticTag.Unnecessary];
          }
          addCodeAndExplanation(diag, r[4]);
          diagnostics[r[1]].push(diag);
        }
        if (lineNr === 0) break;
        testLine = textDocument.lineAt(--lineNr);
      } while (lineContRegEx.test(testLine.text));
    }
    if (putAll) {
      const diag = new vscode.Diagnostic(
        line.range,
        r[4],
        r[3] === "Warning" ? 1 : 0,
      );
      addCodeAndExplanation(diag, r[4]);
      diagnostics[r[1]].push(diag);
    }
  }
  const compilerExecutable = section.get<string>(
    "compilerExecutable",
    "harbour",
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
  const docPath = diagnosticDocPath(
    extensionPath,
    code,
    pageLanguage(),
  );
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

function removeValidation(textDocument: vscode.TextDocument): void {
  diagnosticCollection.delete(textDocument.uri);
}
