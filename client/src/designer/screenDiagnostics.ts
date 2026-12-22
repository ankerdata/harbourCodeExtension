import * as vscode from "vscode";
import { localize } from "../messageBundle";
import { DesignerLibrary } from "./library";
import { checkPrg } from "./prgChecks";
import { parseRc, RcDialog } from "./rcModel";
import { checkRc, controlLine, ScreenProblem } from "./screenChecks";

/**
 * Problems of the screens in the Problems panel: the `.rc` (same values of
 * `uniqueClauses`, repeated ids, missing pages of folders) and the `.prg`
 * (same values of `uniqueClauses` in one routine). They are errors because
 * the screen breaks when the program opens it.
 */

const SOURCE = "Harbour designer";

/** A problem of a control, with its message, for the designer. */
export interface ControlProblem {
  dialogIndex: number;
  controlIndex: number;
  code: string;
  message: string;
}

/** Message of a problem of the `.rc`, in the language of VS Code. */
export function problemMessage(p: ScreenProblem): string {
  return localize(`harbour.designer.check.${p.code}`, ...p.args);
}

/** The problems of a `.rc` as the designer shows them. */
export function controlProblems(problems: ScreenProblem[]): ControlProblem[] {
  return problems.map((p) => ({
    dialogIndex: p.dialogIndex,
    controlIndex: p.controlIndex,
    code: p.code,
    message: problemMessage(p),
  }));
}

type LibraryLoader = (resource: vscode.Uri) => Promise<{ libraries: DesignerLibrary[] }>;

export class ScreenDiagnostics implements vscode.Disposable {
  private readonly collection = vscode.languages.createDiagnosticCollection("harbour-designer");
  /** libraries by workspace folder, read once until a library or a `.ch` changes */
  private readonly cache = new Map<string, Promise<DesignerLibrary[]>>();
  private readonly timers = new Map<string, NodeJS.Timeout>();
  private readonly subscriptions: vscode.Disposable[] = [];

  constructor(private readonly load: LibraryLoader) {
    this.subscriptions.push(
      vscode.workspace.onDidOpenTextDocument((d) => this.schedule(d, 0)),
      vscode.workspace.onDidChangeTextDocument((e) => this.schedule(e.document, 400)),
      vscode.workspace.onDidCloseTextDocument((d) => this.collection.delete(d.uri)),
      vscode.workspace.onDidChangeConfiguration((e) => {
        if (e.affectsConfiguration("harbour.designer.libraries")) this.librariesChanged();
      }),
    );
    for (const d of vscode.workspace.textDocuments) this.schedule(d, 0);
  }

  /** A library or a `.ch` changed: read the libraries again and check the open files. */
  librariesChanged(): void {
    this.cache.clear();
    for (const d of vscode.workspace.textDocuments) this.schedule(d, 0);
  }

  /** Libraries of the workspace folder of a file. */
  libraries(uri: vscode.Uri): Promise<DesignerLibrary[]> {
    const key = vscode.workspace.getWorkspaceFolder(uri)?.uri.toString() ?? "";
    let libs = this.cache.get(key);
    if (!libs) {
      libs = this.load(uri).then((r) => r.libraries);
      this.cache.set(key, libs);
    }
    return libs;
  }

  /**
   * Shows the problems of a `.rc` already checked (the designer checks it
   * with the libraries it has just read).
   */
  setRc(document: vscode.TextDocument, dialogs: RcDialog[], problems: ScreenProblem[]): void {
    const text = document.getText();
    const diagnostics = problems.map((p) => {
      const line = Math.max(0, controlLine(text, dialogs, p.dialogIndex, p.controlIndex));
      return this.diagnostic(document, line, problemMessage(p), p.code);
    });
    this.collection.set(document.uri, diagnostics);
  }

  private schedule(document: vscode.TextDocument, delay: number): void {
    if (document.uri.scheme !== "file" && document.uri.scheme !== "untitled") return;
    const kind = /\.rc$/i.test(document.fileName) ? "rc" : /\.prg$/i.test(document.fileName) ? "prg" : undefined;
    if (!kind) return;
    const key = document.uri.toString();
    const old = this.timers.get(key);
    if (old) clearTimeout(old);
    this.timers.set(
      key,
      setTimeout(() => {
        this.timers.delete(key);
        void this.check(document, kind);
      }, delay),
    );
  }

  private async check(document: vscode.TextDocument, kind: "rc" | "prg"): Promise<void> {
    if (document.isClosed) return;
    const libraries = await this.libraries(document.uri);
    if (kind === "rc") {
      const dialogs = parseRc(document.getText());
      this.setRc(document, dialogs, checkRc(dialogs, libraries));
      return;
    }
    const diagnostics = checkPrg(document.getText(), libraries).map((p) =>
      this.diagnostic(
        document,
        p.line,
        localize("harbour.designer.check.prg-duplicate-clauses", p.clauses, p.otherLines.join(", ")),
        "duplicate-clauses",
      ),
    );
    this.collection.set(document.uri, diagnostics);
  }

  private diagnostic(document: vscode.TextDocument, line: number, message: string, code: string): vscode.Diagnostic {
    const text = line < document.lineCount ? document.lineAt(line).text : "";
    const start = text.length - text.trimStart().length;
    const range = new vscode.Range(line, start, line, Math.max(start + 1, text.length));
    const d = new vscode.Diagnostic(range, message, vscode.DiagnosticSeverity.Error);
    d.source = SOURCE;
    d.code = code;
    return d;
  }

  dispose(): void {
    for (const t of this.timers.values()) clearTimeout(t);
    this.subscriptions.forEach((s) => s.dispose());
    this.collection.dispose();
  }
}
