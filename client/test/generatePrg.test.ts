/**
 * "Generate / update .prg" with the VS Code API simulated in memory: which
 * .prg is written, the choices for a .prg without the region of the screen,
 * and the list of .prg files kept in the .rc.
 */
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

// ---------- a small VS Code: documents in memory, files on disk ----------

type Answer = (items: unknown, opts?: unknown) => unknown;
const answers: { quickPick: Answer[]; inputBox: Answer[]; saveDialog: Answer[]; warning: Answer[] } = {
  quickPick: [],
  inputBox: [],
  saveDialog: [],
  warning: [],
};
const asked: { quickPick: string[]; warning: string[] } = { quickPick: [], warning: [] };
const docs = new Map<string, FakeDoc>();

class FakeUri {
  constructor(public fsPath: string) {}
  static file(p: string) {
    return new FakeUri(p);
  }
  toString() {
    return "file://" + this.fsPath;
  }
}
class FakePosition {
  constructor(public line: number, public character: number) {}
}
class FakeRange {
  constructor(public start: FakePosition, public end: FakePosition) {}
}
class FakeDoc {
  eol = 1;
  isDirty = false;
  uri: FakeUri;
  constructor(public fileName: string, public text: string) {
    this.uri = new FakeUri(fileName);
  }
  getText() {
    return this.text;
  }
  offsetAt(p: FakePosition) {
    const lines = this.text.split("\n");
    let o = 0;
    for (let i = 0; i < p.line; i++) o += lines[i].length + 1;
    return o + p.character;
  }
  positionAt(offset: number) {
    const before = this.text.substring(0, offset).split("\n");
    return new FakePosition(before.length - 1, before[before.length - 1].length);
  }
  get lineCount() {
    return this.text.split("\n").length;
  }
  lineAt(line: number) {
    const t = this.text.split("\n")[line];
    return { text: t, range: { end: new FakePosition(line, t.length) } };
  }
  async save() {
    fs.writeFileSync(this.fileName, this.text, "latin1");
    this.isDirty = false;
    return true;
  }
}
class FakeEdit {
  edits: { uri: FakeUri; range?: FakeRange; at?: FakePosition; text: string }[] = [];
  replace(uri: FakeUri, range: FakeRange, text: string) {
    this.edits.push({ uri, range, text });
  }
  insert(uri: FakeUri, at: FakePosition, text: string) {
    this.edits.push({ uri, at, text });
  }
}
const openDoc = (p: string) => {
  const key = path.normalize(p);
  if (!docs.has(key)) docs.set(key, new FakeDoc(key, fs.existsSync(key) ? fs.readFileSync(key, "latin1") : ""));
  return docs.get(key)!;
};

jest.mock(
  "vscode",
  () => ({
    Uri: FakeUri,
    Position: FakePosition,
    Range: FakeRange,
    WorkspaceEdit: FakeEdit,
    EndOfLine: { LF: 1, CRLF: 2 },
    ViewColumn: { Active: -1, Beside: -2 },
    ConfigurationTarget: { Global: 1, Workspace: 2 },
    workspace: {
      getConfiguration: () => ({ get: (_k: string, d: unknown) => d, update: async () => undefined }),
      workspaceFolders: undefined,
      getWorkspaceFolder: () => undefined,
      findFiles: async () => [],
      asRelativePath: (u: FakeUri) => u.fsPath,
      openTextDocument: async (u: FakeUri) => openDoc(u.fsPath),
      fs: { writeFile: async (u: FakeUri, b: Uint8Array) => fs.writeFileSync(u.fsPath, Buffer.from(b)) },
      applyEdit: async (e: FakeEdit) => {
        // applied from the end, as VS Code does with edits of one document
        const sorted = [...e.edits].sort((a, b) => {
          const da = openDoc(a.uri.fsPath);
          const db = openDoc(b.uri.fsPath);
          return db.offsetAt((b.range?.start ?? b.at)!) - da.offsetAt((a.range?.start ?? a.at)!);
        });
        for (const x of sorted) {
          const d = openDoc(x.uri.fsPath);
          const start = d.offsetAt((x.range?.start ?? x.at)!);
          const end = x.range ? d.offsetAt(x.range.end) : start;
          d.text = d.text.substring(0, start) + x.text + d.text.substring(end);
          d.isDirty = true;
        }
        return true;
      },
    },
    window: {
      showQuickPick: async (items: { label: string }[], opts: { placeHolder?: string }) => {
        asked.quickPick.push(opts?.placeHolder ?? "");
        return answers.quickPick.shift()?.(items, opts);
      },
      showInputBox: async (opts: { value?: string; validateInput?: (v: string) => string | undefined }) =>
        answers.inputBox.shift()?.(opts),
      showSaveDialog: async (opts: { defaultUri: FakeUri }) => answers.saveDialog.shift()?.(opts),
      showWarningMessage: async (msg: string, _o: unknown, ...buttons: string[]) => {
        asked.warning.push(msg);
        return answers.warning.shift()?.(buttons);
      },
      showInformationMessage: async () => undefined,
      setStatusBarMessage: () => undefined,
      showTextDocument: async (doc: FakeDoc) => ({
        document: doc,
        viewColumn: 1,
        selection: { active: new FakePosition(doc.lineCount - 1, 0) },
        edit: async (cb: (b: { insert: (p: FakePosition, t: string) => void }) => void) => {
          const e = new FakeEdit();
          cb({ insert: (p, t) => e.insert(doc.uri, p, t) });
          const vscode = jest.requireMock("vscode");
          return vscode.workspace.applyEdit(e);
        },
      }),
      visibleTextEditors: [],
    },
  }),
  { virtual: true },
);

import { functionNameOfFile, generateOrUpdatePrg } from "../src/designer/designerEditor";
import { parseRc, writeDialog } from "../src/designer/rcModel";

// ---------- the screen ----------

let dir: string;
let rc: FakeDoc;
const linked: string[] = [];
const writer = async (index: number, d: ReturnType<typeof parseRc>[number]) => {
  const current = parseRc(rc.text)[index];
  rc.text = rc.text.substring(0, current.start) + writeDialog({ ...current, ...d }, "\n") + rc.text.substring(current.end);
};
const generate = (choice: { prg?: string; newFile?: boolean } = {}) =>
  generateOrUpdatePrg(rc as never, 0, "oDlg", writer, choice, (_d, prg) => linked.push(prg));
const prgsOfRc = () => parseRc(rc.text)[0].prgs ?? [];
const file = (name: string) => path.join(dir, name);
const textOf = (name: string) => openDoc(file(name)).text;
const pick = (action: string) => (items: unknown) =>
  (items as { label: string; action: string }[]).find((i) => i.action === action);

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "prg-"));
  docs.clear();
  linked.length = 0;
  asked.quickPick.length = 0;
  asked.warning.length = 0;
  for (const k of Object.keys(answers)) (answers as Record<string, Answer[]>)[k].length = 0;
  const text = [
    "TELA DIALOGEX 0, 0, 200, 100",
    'CAPTION "Clientes"',
    "BEGIN",
    '    CONTROL "", 101, "Edit", WS_CHILD, 1, 2, 60, 12',
    "END",
    "",
  ].join("\n");
  fs.writeFileSync(file("tela.rc"), text);
  rc = openDoc(file("tela.rc"));
});

afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

test("the function of a new file is named after the file", () => {
  expect(functionNameOfFile("d:\\x\\tela_cadastro.prg")).toBe("TELA_CADASTRO");
  expect(functionNameOfFile("/x/teste tela-cadastro.prg")).toBe("TESTE_TELA_CADASTRO");
  expect(functionNameOfFile("/x/0001.prg")).toBe("F_0001");
});

describe("Generate / update .prg", () => {
  test("a new .prg is created, linked and becomes the chosen one", async () => {
    answers.saveDialog.push((o) => (o as { defaultUri: FakeUri }).defaultUri);
    await generate();
    expect(prgsOfRc()).toEqual(["TELA.prg"]);
    // the function takes the name of the file, with no question after the save dialog
    expect(textOf("TELA.prg")).toContain("FUNCTION TELA()");
    expect(textOf("TELA.prg")).toContain("// designer:begin TELA");
    expect(linked).toEqual(["TELA.prg"]);
  });

  test("a linked .prg with the region is updated without questions", async () => {
    answers.saveDialog.push((o) => (o as { defaultUri: FakeUri }).defaultUri);
    await generate();
    rc.text = rc.text.replace("101,", "102,");
    await generate({ prg: "TELA.prg" });
    expect(asked.quickPick).toEqual([]);
    expect(textOf("TELA.prg")).toContain("ID 102 OF oDlg");
  });

  describe("a .prg without the region of the screen", () => {
    const hand = "FUNCTION Outra()\n\n    Alert( 'oi' )\n\nRETURN NIL\n";
    beforeEach(() => {
      fs.writeFileSync(file("manual.prg"), hand);
      rc.text = rc.text.replace("BEGIN\n", "BEGIN\n    // designer-prg: manual.prg\n");
    });

    test("offers the four choices", async () => {
      await generate({ prg: "manual.prg" });
      expect(asked.quickPick).toEqual(["manual.prg has no designer region of the screen TELA. What do you want to do?"]);
    });

    test("new function at the end keeps the code; its name cannot repeat one of the file", async () => {
      let validate: ((v: string) => string | undefined) | undefined;
      answers.quickPick.push(pick("function"));
      answers.inputBox.push((o) => {
        validate = (o as { validateInput: (v: string) => string | undefined }).validateInput;
        return "AbreTela";
      });
      await generate({ prg: "manual.prg" });
      expect(validate!("Outra")).toBe("The file already has a function Outra");
      expect(validate!("Nova")).toBeUndefined();
      const text = textOf("manual.prg");
      expect(text).toContain(hand.trimEnd() + "\n\n/**");
      expect(text).toContain("FUNCTION AbreTela()");
      expect(text).toContain("// designer:begin TELA");
      // the next time it is an update
      answers.quickPick.length = 0;
      await generate({ prg: "manual.prg" });
      expect(asked.quickPick.length).toBe(1);
    });

    test("replace the whole file asks first and keeps the file if not confirmed", async () => {
      answers.quickPick.push(pick("replace"));
      answers.warning.push(() => undefined);
      await generate({ prg: "manual.prg" });
      expect(asked.warning[0]).toContain("Replace all the code of manual.prg?");
      expect(textOf("manual.prg")).toBe(hand);
      answers.quickPick.push(pick("replace"));
      answers.warning.push((buttons) => (buttons as string[])[0]);
      answers.inputBox.push((o) => (o as { value: string }).value);
      await generate({ prg: "manual.prg" });
      expect(textOf("manual.prg")).not.toContain("Outra");
      expect(textOf("manual.prg")).toContain("FUNCTION TELA()");
    });

    test("new file: both .prg stay linked and the new one is chosen", async () => {
      answers.quickPick.push(pick("newFile"));
      answers.saveDialog.push((o) => (o as { defaultUri: FakeUri }).defaultUri);
      await generate({ prg: "manual.prg" });
      // TELA.prg would be the same file as manual.prg on Windows: the name offered is free
      expect(prgsOfRc().length).toBe(2);
      expect(prgsOfRc()[0]).toBe("manual.prg");
      expect(textOf("manual.prg")).toBe(hand);
      expect(textOf(prgsOfRc()[1])).toContain("// designer:begin TELA");
      expect(linked).toEqual([prgsOfRc()[1]]);
    });

    test("insert at the cursor puts the region where the cursor is", async () => {
      answers.quickPick.push(pick("cursor"));
      await generate({ prg: "manual.prg" });
      const text = textOf("manual.prg");
      expect(text.startsWith(hand)).toBe(true);
      expect(text).toContain("// designer:begin TELA");
      expect(prgsOfRc()).toEqual(["manual.prg"]);
    });

    test("cancelling the choice changes nothing", async () => {
      await generate({ prg: "manual.prg" });
      expect(textOf("manual.prg")).toBe(hand);
      expect(prgsOfRc()).toEqual(["manual.prg"]);
    });
  });

  test("the toolbar chooses which linked .prg is updated", async () => {
    for (const n of ["a.prg", "b.prg"]) {
      answers.saveDialog.push(() => FakeUri.file(file(n)));
      await generate({ newFile: true });
    }
    expect(prgsOfRc()).toEqual(["a.prg", "b.prg"]);
    expect(textOf("b.prg")).toContain("FUNCTION B()");
    expect(asked.quickPick.length).toBe(0);
    rc.text = rc.text.replace("101,", "105,");
    await generate({ prg: "b.prg" });
    expect(textOf("b.prg")).toContain("ID 105");
    expect(textOf("a.prg")).toContain("ID 101");
  });

  test("a file chosen in the save dialog that exists is never overwritten without the choice", async () => {
    const hand = "FUNCTION Minha()\nRETURN NIL\n";
    fs.writeFileSync(file("existe.prg"), hand);
    answers.saveDialog.push(() => FakeUri.file(file("existe.prg")));
    await generate({ newFile: true });
    expect(asked.quickPick.length).toBe(1);
    expect(textOf("existe.prg")).toBe(hand);
  });
});
