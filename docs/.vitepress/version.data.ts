import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * The version of the extension (client/package.json) and the branch the site
 * was built from, read at build time. Used by <DownloadVsix/>, the button that
 * downloads the .vsix the documentation workflow packages next to the site.
 */

export interface VersionData {
  version: string;
  branch: string;
}

const packageJson = fileURLToPath(new URL("../../client/package.json", import.meta.url));

export default {
  watch: [packageJson],
  load(): VersionData {
    let version = "";
    try {
      version = JSON.parse(readFileSync(packageJson, "utf8")).version || "";
    } catch {
      version = "";
    }
    return { version, branch: process.env.DOCS_BRANCH || "master" };
  },
};
