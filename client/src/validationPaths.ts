import * as path from "path";

/**
 * Path helpers for the compiler-based validator (`validation.ts`).
 *
 * Kept free of the `vscode` module so they can be unit tested. Every function
 * takes the `path` implementation as an optional last argument: the extension
 * uses the host's own, the tests pass `path.win32` or `path.posix` to check
 * both platforms from any machine.
 */

type PathApi = typeof path.posix;

const WORKSPACE_FOLDER_VARIABLE = /\$\{workspaceFolder\}/g;

/**
 * Replaces every `${workspaceFolder}` in a setting value with the folder
 * of the workspace that holds the document being validated.
 */
export function expandWorkspaceFolder(
  value: string,
  workspaceFolder: string,
): string {
  return value.replace(WORKSPACE_FOLDER_VARIABLE, () => workspaceFolder);
}

/**
 * Resolves a path setting (an entry of `harbour.extraIncludePaths`):
 * `${workspaceFolder}` is expanded, and a relative path is taken relative to
 * the workspace folder, the same base VS Code uses for its own settings.
 */
export function resolveSettingPath(
  value: string,
  workspaceFolder: string,
  pathApi: PathApi = path,
): string {
  const expanded = expandWorkspaceFolder(value, workspaceFolder);
  return pathApi.isAbsolute(expanded)
    ? pathApi.normalize(expanded)
    : pathApi.resolve(workspaceFolder, expanded);
}

/**
 * Resolves `harbour.compilerExecutable`. A bare command name (`harbour`,
 * `harbour.exe`) is left alone so it is still looked up on the PATH; a value
 * with a directory part is resolved like any other path setting.
 */
export function resolveCompilerExecutable(
  value: string,
  workspaceFolder: string,
  pathApi: PathApi = path,
): string {
  const expanded = expandWorkspaceFolder(value, workspaceFolder);
  if (!/[\\/]/.test(expanded)) return expanded;
  return resolveSettingPath(expanded, workspaceFolder, pathApi);
}

/**
 * Turns the file name the compiler printed in a message into an absolute
 * path. The compiler prints a file the way it reached it: the source file as
 * given on the command line, an include file through the `-I` path that
 * found it (relative when that `-I` was relative). A message without a file
 * name belongs to the document being validated.
 */
export function resolveReportedFile(
  reportedFile: string,
  compilerCwd: string,
  documentPath: string,
  pathApi: PathApi = path,
): string {
  if (reportedFile.trim().length === 0) return documentPath;
  return pathApi.resolve(compilerCwd, reportedFile.trim());
}

/**
 * Compares two paths the way the file system does: without regard to case
 * on Windows, where `D:\Src\A.prg` and `d:\src\a.PRG` are the same file.
 */
export function isSamePath(
  first: string,
  second: string,
  pathApi: PathApi = path,
): boolean {
  const normalizedFirst = pathApi.normalize(first);
  const normalizedSecond = pathApi.normalize(second);
  if (pathApi.sep === "\\") {
    return normalizedFirst.toLowerCase() === normalizedSecond.toLowerCase();
  }
  return normalizedFirst === normalizedSecond;
}
