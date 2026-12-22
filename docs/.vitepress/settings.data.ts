import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * The settings of the extension, read at build time from client/package.json
 * and the translated descriptions of client/package.nls*.json, so the
 * reference pages always match the code. Used by <SettingsTable lang="..."/>.
 */

const client = (file: string) => fileURLToPath(new URL(`../../client/${file}`, import.meta.url));
const languages = { en: "package.nls.json", "pt-br": "package.nls.pt-br.json", es: "package.nls.es.json", it: "package.nls.it.json" };

export interface Setting {
  key: string;
  type: string;
  default: string;
  values: { value: string; description: string }[];
  description: string;
}

export interface Group {
  prefix: string;
  settings: Setting[];
}

export type SettingsData = Record<string, Group[]>;

function readJson(file: string): any {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return {};
  }
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The little Markdown the descriptions use: `code`, **bold**, *italic* and [links](url). */
function inlineMarkdown(text: string): string {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\n/g, "<br>");
}

/** "%key%" of package.json becomes the text of the language (English when missing). */
function textOf(value: unknown, nls: any, english: any): string {
  if (typeof value !== "string") return "";
  const key = /^%(.+)%$/.exec(value)?.[1];
  return key ? nls[key] ?? english[key] ?? "" : value;
}

/** First part of the key after "harbour.": the group of the setting in the table. */
function prefixOf(key: string): string {
  const parts = key.split(".");
  return parts.length > 2 ? parts.slice(0, 2).join(".") : "harbour";
}

export default {
  watch: ["../../client/package.json", "../../client/package.nls*.json"],
  load(): SettingsData {
    const pkg = readJson(client("package.json"));
    const english = readJson(client(languages.en));
    const configuration = pkg.contributes?.configuration ?? [];
    const blocks = Array.isArray(configuration) ? configuration : [configuration];
    const properties: Record<string, any> = Object.assign({}, ...blocks.map((b: any) => b.properties ?? {}));
    const result: SettingsData = {};
    for (const [lang, file] of Object.entries(languages)) {
      const nls = lang === "en" ? english : readJson(client(file));
      const groups: Group[] = [];
      for (const [key, p] of Object.entries(properties).sort(([a], [b]) => a.localeCompare(b))) {
        const prefix = prefixOf(key);
        let group = groups.find((g) => g.prefix === prefix);
        if (!group) groups.push((group = { prefix, settings: [] }));
        const descriptions: string[] = p.enumDescriptions ?? p.markdownEnumDescriptions ?? [];
        group.settings.push({
          key,
          type: Array.isArray(p.type) ? p.type.join(" | ") : p.type ?? "",
          default: p.default === undefined ? "" : JSON.stringify(p.default),
          values: (p.enum ?? []).map((value: unknown, i: number) => ({
            value: String(value),
            description: inlineMarkdown(textOf(descriptions[i], nls, english)),
          })),
          description: inlineMarkdown(textOf(p.markdownDescription ?? p.description, nls, english)),
        });
      }
      result[lang] = groups.sort((a, b) => (a.prefix === "harbour" ? -1 : b.prefix === "harbour" ? 1 : a.prefix.localeCompare(b.prefix)));
    }
    return result;
  },
};
