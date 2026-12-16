import * as fs from "fs";
import * as path from "path";
import * as vscode from "vscode";
import { localize } from "./messageBundle";
import {
  diagnosticDocPath,
  explanationLanguage,
  EXPLANATION_LANGUAGES,
  languageSwitcher,
  SET_EXPLANATION_LANGUAGE_COMMAND,
  EXPLAIN_COMMAND,
  DOCUMENTED_CODES,
  explanationForHover,
  withActualMessage,
} from "./diagnosticDocs";
import {
  fileMemvarInsertion,
  removeDeclaration,
  removeInitialValue,
  routineMemvarInsertion,
} from "./quickFixEdits";

/** Language of the explanation pages: the setting, or the VS Code display language. */
const pageLanguage = (): string =>
  explanationLanguage(
    vscode.workspace.getConfiguration("harbour").get("diagnostics.explanationLanguage"),
    vscode.env.language,
  );

/**
 * Quick fixes (the light bulb, Ctrl+.) for compiler diagnostics, the
 * command that opens a diagnostic's explanation page, and the hover that
 * shows that page next to the diagnostic's message.
 *
 * | Code | Quick fixes |
 * | :-- | :-- |
 * | any documented code | Explain |
 * | W0001, W0002 | Declare MEMVAR in this routine / for the whole file, use M->name |
 * | W0003 (and the language server's `unused-variable`) | Remove the variable |
 * | W0032 | Remove the initial value (when the warning is on the declaration) |
 * | F0029 | Open the include paths setting |
 */

/** Codes whose quick fix removes the whole declaration (never used at all). */
const REMOVABLE_CODES = new Set(["W0003", "unused-variable"]);

function codeOf(diagnostic: vscode.Diagnostic): string | undefined {
  const code = diagnostic.code;
  if (code === undefined) return undefined;
  return typeof code === "object" ? String(code.value) : String(code);
}

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand(EXPLAIN_COMMAND, (code: string) =>
      explain(context, code),
    ),
    vscode.commands.registerCommand(SET_EXPLANATION_LANGUAGE_COMMAND, setExplanationLanguage),
    vscode.languages.registerCodeActionsProvider(
      "harbour",
      new CompilerDiagnosticActions(),
      { providedCodeActionKinds: [vscode.CodeActionKind.QuickFix] },
    ),
    vscode.languages.registerHoverProvider(
      "harbour",
      new CompilerDiagnosticHover(context),
    ),
  );
}

/**
 * The language links of the hover: keeps the language in the setting (for
 * every workspace) and shows the hover again at the same place, so the
 * explanation changes on the spot. The cursor goes to that place, since VS
 * Code shows a hover at the cursor.
 */
async function setExplanationLanguage(
  language: string,
  uri?: string,
  line?: number,
  character?: number,
): Promise<void> {
  if (!EXPLANATION_LANGUAGES.includes(language)) return;
  await vscode.workspace
    .getConfiguration("harbour")
    .update("diagnostics.explanationLanguage", language, vscode.ConfigurationTarget.Global);
  const editor = vscode.window.activeTextEditor;
  if (!editor || uri === undefined || line === undefined || character === undefined) return;
  if (editor.document.uri.toString() !== uri) return;
  const position = new vscode.Position(line, character);
  editor.selection = new vscode.Selection(position, position);
  await vscode.commands.executeCommand("editor.action.showHover");
}

async function explain(
  context: vscode.ExtensionContext,
  code: string,
): Promise<void> {
  const docPath = diagnosticDocPath(
    context.extensionPath,
    code,
    pageLanguage(),
  );
  if (!docPath) return;
  const uri = vscode.Uri.file(docPath);
  try {
    await vscode.commands.executeCommand("markdown.showPreview", uri);
  } catch {
    // Markdown preview unavailable (e.g. the built-in extension disabled): show the source.
    await vscode.window.showTextDocument(uri, { preview: true });
  }
}

class CompilerDiagnosticActions implements vscode.CodeActionProvider {
  provideCodeActions(
    document: vscode.TextDocument,
    _range: vscode.Range,
    context: vscode.CodeActionContext,
  ): vscode.CodeAction[] {
    const actions: vscode.CodeAction[] = [];
    for (const diagnostic of context.diagnostics) {
      const code = codeOf(diagnostic);
      if (!code) continue;
      const name = document.getText(diagnostic.range).trim();
      const isIdentifier = /^[A-Za-z_]\w*$/.test(name);
      const upper = code.toUpperCase();

      if ((upper === "W0001" || upper === "W0002") && isIdentifier)
        actions.push(...memvarActions(document, diagnostic, name));
      if (REMOVABLE_CODES.has(code) || REMOVABLE_CODES.has(upper))
        if (isIdentifier) pushIfDefined(actions, removeVariableAction(document, diagnostic, name));
      if (upper === "W0032" && isIdentifier)
        pushIfDefined(actions, removeInitialValueAction(document, diagnostic, name));
      if (upper === "F0029") actions.push(openIncludeSettingAction(diagnostic));
      if (DOCUMENTED_CODES.has(upper)) actions.push(explainAction(diagnostic, upper));
    }
    return actions;
  }
}

function pushIfDefined(
  actions: vscode.CodeAction[],
  action: vscode.CodeAction | undefined,
): void {
  if (action) actions.push(action);
}

function memvarActions(
  document: vscode.TextDocument,
  diagnostic: vscode.Diagnostic,
  name: string,
): vscode.CodeAction[] {
  const actions: vscode.CodeAction[] = [];
  const getLine = (line: number): string => document.lineAt(line).text;
  const declare = (
    title: string,
    insertion: { line: number; text: string } | undefined,
    preferred: boolean,
  ): void => {
    if (!insertion) return;
    const action = new vscode.CodeAction(title, vscode.CodeActionKind.QuickFix);
    action.diagnostics = [diagnostic];
    action.isPreferred = preferred;
    action.edit = new vscode.WorkspaceEdit();
    action.edit.insert(
      document.uri,
      new vscode.Position(insertion.line, 0),
      insertion.text + (document.eol === vscode.EndOfLine.CRLF ? "\r\n" : "\n"),
    );
    actions.push(action);
  };
  declare(
    localize("harbour.quickFix.memvarRoutine", name),
    routineMemvarInsertion(getLine, document.lineCount, diagnostic.range.start.line, name),
    true,
  );
  declare(
    localize("harbour.quickFix.memvarFile", name),
    fileMemvarInsertion(getLine, document.lineCount, name),
    false,
  );
  const prefixed = new vscode.CodeAction(
    localize("harbour.quickFix.memvarPrefix", name),
    vscode.CodeActionKind.QuickFix,
  );
  prefixed.diagnostics = [diagnostic];
  prefixed.edit = new vscode.WorkspaceEdit();
  prefixed.edit.replace(document.uri, diagnostic.range, `M->${name}`);
  actions.push(prefixed);
  return actions;
}

function replaceLine(
  document: vscode.TextDocument,
  line: number,
  text: string | undefined,
): vscode.WorkspaceEdit {
  const edit = new vscode.WorkspaceEdit();
  const current = document.lineAt(line);
  if (text === undefined) edit.delete(document.uri, current.rangeIncludingLineBreak);
  else edit.replace(document.uri, current.range, text);
  return edit;
}

function removeVariableAction(
  document: vscode.TextDocument,
  diagnostic: vscode.Diagnostic,
  name: string,
): vscode.CodeAction | undefined {
  const line = diagnostic.range.start.line;
  const result = removeDeclaration(document.lineAt(line).text, name);
  if (!result) return undefined;
  const action = new vscode.CodeAction(
    localize("harbour.quickFix.removeVariable", name),
    vscode.CodeActionKind.QuickFix,
  );
  action.diagnostics = [diagnostic];
  action.isPreferred = true;
  action.edit = replaceLine(document, line, result.text);
  return action;
}

function removeInitialValueAction(
  document: vscode.TextDocument,
  diagnostic: vscode.Diagnostic,
  name: string,
): vscode.CodeAction | undefined {
  const line = diagnostic.range.start.line;
  const text = removeInitialValue(document.lineAt(line).text, name);
  if (text === undefined) return undefined;
  const action = new vscode.CodeAction(
    localize("harbour.quickFix.removeInitialValue", name),
    vscode.CodeActionKind.QuickFix,
  );
  action.diagnostics = [diagnostic];
  action.edit = replaceLine(document, line, text);
  return action;
}

function openIncludeSettingAction(diagnostic: vscode.Diagnostic): vscode.CodeAction {
  const action = new vscode.CodeAction(
    localize("harbour.quickFix.openIncludePaths"),
    vscode.CodeActionKind.QuickFix,
  );
  action.diagnostics = [diagnostic];
  action.command = {
    command: "workbench.action.openSettings",
    title: action.title,
    arguments: ["harbour.extraIncludePaths"],
  };
  return action;
}

function explainAction(diagnostic: vscode.Diagnostic, code: string): vscode.CodeAction {
  const action = new vscode.CodeAction(
    localize("harbour.quickFix.explain", code),
    vscode.CodeActionKind.QuickFix,
  );
  action.diagnostics = [diagnostic];
  action.command = { command: EXPLAIN_COMMAND, title: action.title, arguments: [code] };
  return action;
}

/**
 * Hover with the explanation page of the compiler diagnostics under the
 * cursor, shown in the same box as the diagnostic's message.
 */
class CompilerDiagnosticHover implements vscode.HoverProvider {
  private readonly pages = new Map<string, string>();

  constructor(private readonly context: vscode.ExtensionContext) {}

  provideHover(
    document: vscode.TextDocument,
    position: vscode.Position,
  ): vscode.Hover | undefined {
    const shown = new Set<string>();
    const contents: vscode.MarkdownString[] = [];
    let range: vscode.Range | undefined;
    for (const diagnostic of vscode.languages.getDiagnostics(document.uri)) {
      if (!diagnostic.range.contains(position)) continue;
      const code = codeOf(diagnostic)?.toUpperCase();
      if (!code || !DOCUMENTED_CODES.has(code) || shown.has(code)) continue;
      const page = this.page(code, diagnostic.message, {
        uri: document.uri.toString(),
        line: position.line,
        character: position.character,
      });
      if (!page) continue;
      shown.add(code);
      contents.push(page);
      range = range ? range.union(diagnostic.range) : diagnostic.range;
    }
    return contents.length > 0 ? new vscode.Hover(contents, range) : undefined;
  }

  private page(
    code: string,
    message: string,
    place: { uri: string; line: number; character: number },
  ): vscode.MarkdownString | undefined {
    const docPath = diagnosticDocPath(
      this.context.extensionPath,
      code,
      pageLanguage(),
    );
    if (!docPath) return undefined;
    let text = this.pages.get(docPath);
    if (text === undefined) {
      try {
        text = explanationForHover(fs.readFileSync(docPath, "utf8"));
      } catch {
        return undefined;
      }
      this.pages.set(docPath, text);
    }
    // the message of this diagnostic in place of the example at the top of the page
    const language = pageLanguage();
    const markdown = new vscode.MarkdownString(
      languageSwitcher(language, place) + "\n\n" + withActualMessage(text, message, language),
    );
    // only the language links run a command
    markdown.isTrusted = { enabledCommands: [SET_EXPLANATION_LANGUAGE_COMMAND] };
    // Relative links between pages (`[W0002](W0002.md)`) resolve from the page's folder.
    markdown.baseUri = vscode.Uri.file(path.dirname(docPath) + path.sep);
    return markdown;
  }
}
