import * as path from "path";
import {
  expandWorkspaceFolder,
  isSamePath,
  resolveCompilerExecutable,
  resolveReportedFile,
  resolveSettingPath,
} from "../src/validationPaths";

const win = path.win32;
const posix = path.posix;

describe("expandWorkspaceFolder", () => {
  it("replaces every occurrence, not only the first", () => {
    expect(
      expandWorkspaceFolder(
        "${workspaceFolder}\\a;${workspaceFolder}\\b",
        "D:\\proj",
      ),
    ).toBe("D:\\proj\\a;D:\\proj\\b");
  });

  it("does not treat `$` in the folder name as a replacement pattern", () => {
    expect(expandWorkspaceFolder("${workspaceFolder}/inc", "/home/u/$&x")).toBe(
      "/home/u/$&x/inc",
    );
  });
});

describe("resolveSettingPath", () => {
  it("expands ${workspaceFolder} to the workspace, not the file folder", () => {
    expect(
      resolveSettingPath("${workspaceFolder}\\include", "D:\\proj", win),
    ).toBe("D:\\proj\\include");
  });

  it("resolves a relative path from the workspace folder", () => {
    expect(
      resolveSettingPath("..\\compiler\\xharbour\\include", "D:\\proj", win),
    ).toBe("D:\\compiler\\xharbour\\include");
    expect(resolveSettingPath("include", "/home/u/proj", posix)).toBe(
      "/home/u/proj/include",
    );
  });

  it("keeps an absolute path, only normalising it", () => {
    expect(resolveSettingPath("C:\\hb\\include\\", "D:\\proj", win)).toBe(
      "C:\\hb\\include\\",
    );
    expect(resolveSettingPath("/opt/hb/./include", "/home/u/proj", posix)).toBe(
      "/opt/hb/include",
    );
  });
});

describe("resolveCompilerExecutable", () => {
  it("leaves a bare command name for the PATH lookup", () => {
    expect(resolveCompilerExecutable("harbour", "D:\\proj", win)).toBe(
      "harbour",
    );
    expect(resolveCompilerExecutable("harbour.exe", "D:\\proj", win)).toBe(
      "harbour.exe",
    );
  });

  it("resolves a relative path from the workspace folder", () => {
    expect(
      resolveCompilerExecutable(
        "..\\compiler\\xharbour\\bin\\harbour.exe",
        "D:\\Projetos\\credisis",
        win,
      ),
    ).toBe("D:\\Projetos\\compiler\\xharbour\\bin\\harbour.exe");
  });

  it("expands ${workspaceFolder}", () => {
    expect(
      resolveCompilerExecutable(
        "${workspaceFolder}/../hb/bin/harbour",
        "/home/u/proj",
        posix,
      ),
    ).toBe("/home/u/hb/bin/harbour");
  });
});

describe("resolveReportedFile", () => {
  const cwd = "D:\\tmp\\hbval\\sub";
  const documentPath = "D:\\tmp\\hbval\\sub\\prog.prg";

  it("keeps the absolute source path the compiler echoes back", () => {
    expect(resolveReportedFile(documentPath, cwd, documentPath, win)).toBe(
      documentPath,
    );
  });

  it("resolves an include file reached through a relative -I", () => {
    expect(
      resolveReportedFile("..\\inc\\teste.ch", cwd, documentPath, win),
    ).toBe("D:\\tmp\\hbval\\inc\\teste.ch");
  });

  it("assigns a message without a file name to the document", () => {
    expect(resolveReportedFile("", cwd, documentPath, win)).toBe(documentPath);
  });
});

describe("isSamePath", () => {
  it("ignores case on Windows", () => {
    expect(isSamePath("D:\\Src\\A.prg", "d:\\src\\a.PRG", win)).toBe(true);
  });

  it("respects case on POSIX", () => {
    expect(isSamePath("/src/A.prg", "/src/a.prg", posix)).toBe(false);
  });

  it("compares normalised paths", () => {
    expect(isSamePath("D:\\src\\sub\\..\\a.prg", "D:\\src\\a.prg", win)).toBe(
      true,
    );
  });
});
