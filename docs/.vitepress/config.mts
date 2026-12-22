import { defineConfig, type DefaultTheme } from "vitepress";

// The site is published at https://<owner>.github.io/<repository>/ by the docs
// workflow, which sets DOCS_BASE and GITHUB_REPOSITORY. Locally it runs at "/".
const base = process.env.DOCS_BASE || "/";
const repository = process.env.GITHUB_REPOSITORY || "ankerdata/harbourCodeExtension";
const branch = process.env.DOCS_BRANCH || "main";

/** Labels of the menus in each language. */
type Labels = {
  guide: string;
  designer: string;
  reference: string;
  contributing: string;
  changelog: string;
  pages: Record<string, string>;
};

const labels: Record<string, Labels> = {
  en: {
    guide: "Guide",
    designer: "Screen designer",
    reference: "Reference",
    contributing: "Contributing",
    changelog: "Changelog",
    pages: {
      "guide/unused-code": "Unused code while you type",
      "guide/compiler-messages": "Explanations of compiler messages",
      "guide/completion": "Completion of class members",
      "guide/screen-designer/": "Overview and first screen",
      "guide/screen-designer/drawing": "Drawing the screen",
      "guide/screen-designer/properties": "Properties, tabs and components",
      "guide/screen-designer/code": "The code of the screen",
      "guide/screen-designer/libraries": "Your own components",
      "guide/screen-designer/your-first-component": "Your first component (tutorial)",
      "guide/getting-started": "Getting started",
      "guide/concepts": "Words to know",
      "guide/editing": "Writing code",
      "guide/validation": "Checking the code (validation)",
      "guide/navigation": "Finding your way in the code",
      "guide/formatting": "Formatting the code",
      "guide/debugger": "Debugging",
      "guide/tasks": "Compiling with tasks",
      "reference/settings": "Settings",
      "reference/commands": "Commands and shortcuts",
      "contributing/": "How to contribute",
      "contributing/development": "Development setup",
      "contributing/architecture": "Architecture",
      "contributing/translating": "Translating",
      "contributing/docs": "Writing the documentation",
    },
  },
  "pt-br": {
    guide: "Guia",
    designer: "Editor de telas",
    reference: "Referência",
    contributing: "Contribuir",
    changelog: "Histórico de mudanças",
    pages: {
      "guide/unused-code": "Código não usado enquanto você digita",
      "guide/compiler-messages": "Explicação das mensagens do compilador",
      "guide/completion": "Autocompletar membros de classe",
      "guide/screen-designer/": "Visão geral e primeira tela",
      "guide/screen-designer/drawing": "Desenhando a tela",
      "guide/screen-designer/properties": "Propriedades, abas e componentes",
      "guide/screen-designer/code": "O código da tela",
      "guide/screen-designer/libraries": "Seus próprios componentes",
      "guide/screen-designer/your-first-component": "Seu primeiro componente (tutorial)",
      "guide/getting-started": "Primeiros passos",
      "guide/concepts": "Palavras para conhecer",
      "guide/editing": "Escrevendo código",
      "guide/validation": "Conferindo o código (validação)",
      "guide/navigation": "Navegando pelo código",
      "guide/formatting": "Formatando o código",
      "guide/debugger": "Depurando",
      "guide/tasks": "Compilando com tarefas",
      "reference/settings": "Configurações",
      "reference/commands": "Comandos e atalhos",
      "contributing/": "Como contribuir",
      "contributing/development": "Preparando o ambiente",
      "contributing/architecture": "Arquitetura",
      "contributing/translating": "Traduzindo",
      "contributing/docs": "Escrevendo a documentação",
    },
  },
  es: {
    guide: "Guía",
    designer: "Diseñador de pantallas",
    reference: "Referencia",
    contributing: "Contribuir",
    changelog: "Historial de cambios",
    pages: {
      "guide/unused-code": "Código sin usar mientras escribes",
      "guide/compiler-messages": "Explicación de los mensajes del compilador",
      "guide/completion": "Autocompletado de miembros de clase",
      "guide/screen-designer/": "Visión general y primera pantalla",
      "guide/screen-designer/drawing": "Dibujando la pantalla",
      "guide/screen-designer/properties": "Propiedades, pestañas y componentes",
      "guide/screen-designer/code": "El código de la pantalla",
      "guide/screen-designer/libraries": "Tus propios componentes",
      "guide/screen-designer/your-first-component": "Tu primer componente (tutorial)",
      "guide/getting-started": "Primeros pasos",
      "guide/concepts": "Palabras que conocer",
      "guide/editing": "Escribiendo código",
      "guide/validation": "Revisando el código (validación)",
      "guide/navigation": "Moviéndose por el código",
      "guide/formatting": "Formateando el código",
      "guide/debugger": "Depurando",
      "guide/tasks": "Compilando con tareas",
      "reference/settings": "Configuración",
      "reference/commands": "Comandos y atajos",
      "contributing/": "Cómo contribuir",
      "contributing/development": "Preparar el entorno",
      "contributing/architecture": "Arquitectura",
      "contributing/translating": "Traducir",
      "contributing/docs": "Escribir la documentación",
    },
  },
  it: {
    guide: "Guida",
    designer: "Designer di schermate",
    reference: "Riferimento",
    contributing: "Contribuire",
    changelog: "Registro delle modifiche",
    pages: {
      "guide/unused-code": "Codice non usato mentre scrivi",
      "guide/compiler-messages": "Spiegazione dei messaggi del compilatore",
      "guide/completion": "Completamento dei membri di classe",
      "guide/screen-designer/": "Panoramica e prima schermata",
      "guide/screen-designer/drawing": "Disegnare la schermata",
      "guide/screen-designer/properties": "Proprietà, schede e componenti",
      "guide/screen-designer/code": "Il codice della schermata",
      "guide/screen-designer/libraries": "I tuoi componenti",
      "guide/screen-designer/your-first-component": "Il tuo primo componente (tutorial)",
      "guide/getting-started": "Primi passi",
      "guide/concepts": "Parole da conoscere",
      "guide/editing": "Scrivere il codice",
      "guide/validation": "Controllare il codice (validazione)",
      "guide/navigation": "Muoversi nel codice",
      "guide/formatting": "Formattare il codice",
      "guide/debugger": "Debug",
      "guide/tasks": "Compilare con i task",
      "reference/settings": "Impostazioni",
      "reference/commands": "Comandi e scorciatoie",
      "contributing/": "Come contribuire",
      "contributing/development": "Preparare l'ambiente",
      "contributing/architecture": "Architettura",
      "contributing/translating": "Tradurre",
      "contributing/docs": "Scrivere la documentazione",
    },
  },
};

/**
 * Pages of each section, in the order of the menu. A branch that adds a
 * feature adds its page here and in every language folder.
 */
const sections: Record<"guide" | "designer" | "reference" | "contributing", string[]> = {
  guide: [
    "guide/getting-started",
    "guide/concepts",
    "guide/editing",
    "guide/completion",
    "guide/validation",
    "guide/unused-code",
    "guide/compiler-messages",
    "guide/navigation",
    "guide/formatting",
    "guide/debugger",
    "guide/tasks",
  ],
  designer: [
    "guide/screen-designer/",
    "guide/screen-designer/drawing",
    "guide/screen-designer/properties",
    "guide/screen-designer/code",
    "guide/screen-designer/libraries",
    "guide/screen-designer/your-first-component",
  ],
  reference: ["reference/settings", "reference/commands"],
  contributing: [
    "contributing/",
    "contributing/development",
    "contributing/architecture",
    "contributing/translating",
    "contributing/docs",
  ],
};

/** Menus of one language; `prefix` is "/" for English and "/pt-br/" for the others. */
function themeOf(lang: string, prefix: string): DefaultTheme.Config {
  const l = labels[lang];
  const items = (section: keyof typeof sections) =>
    sections[section].map((page) => ({ text: l.pages[page], link: prefix + page }));
  const sidebar: DefaultTheme.SidebarItem[] = [
    { text: l.guide, items: items("guide") },
    { text: l.designer, items: items("designer") },
    { text: l.reference, items: items("reference") },
    { text: l.contributing, items: items("contributing") },
    { text: l.changelog, link: prefix + "changelog" },
  ];
  return {
    nav: [
      { text: l.guide, link: prefix + "guide/getting-started" },
      { text: l.designer, link: prefix + "guide/screen-designer/" },
      { text: l.reference, link: prefix + "reference/settings" },
      { text: l.contributing, link: prefix + "contributing/" },
      { text: l.changelog, link: prefix + "changelog" },
    ],
    sidebar: { [prefix]: sidebar },
  };
}

export default defineConfig({
  title: "Harbour for VS Code",
  description: "Harbour and xHarbour support for Visual Studio Code: learn, configure and contribute.",
  base,
  cleanUrls: true,
  lastUpdated: true,
  head: [["link", { rel: "icon", href: base + "harbourIcon.png" }]],
  markdown: {
    // The CHANGELOG (shown in the changelog page) links to the files next to it
    // in client/ (./README, SETTINGS.md#...): on the site they go to GitHub.
    config: (md) => {
      md.core.ruler.push("repository-file-links", (state) => {
        for (const block of state.tokens) {
          for (const token of block.children ?? []) {
            if (token.type !== "link_open") continue;
            const href = token.attrGet("href") ?? "";
            const file = /^(?:\.\/)?(README|SETTINGS|GUIDE|BUILD)(?:\.md)?(#.*)?$/i.exec(href);
            if (file)
              token.attrSet(
                "href",
                // BUILD.md is in the root of the repository, the others in client/
                `https://github.com/${repository}/blob/${branch}/${file[1].toUpperCase() === "BUILD" ? "" : "client/"}${file[1].toUpperCase()}.md${file[2] ?? ""}`,
              );
          }
        }
      });
    },
  },
  locales: {
    root: {
      label: "English",
      lang: "en",
      themeConfig: themeOf("en", "/"),
    },
    "pt-br": {
      label: "Português (Brasil)",
      lang: "pt-BR",
      link: "/pt-br/",
      themeConfig: {
        ...themeOf("pt-br", "/pt-br/"),
        outline: { label: "Nesta página" },
        docFooter: { prev: "Anterior", next: "Próxima" },
        lastUpdated: { text: "Atualizado em" },
        editLink: { pattern: editLink("pt-br"), text: "Editar esta página no GitHub" },
        returnToTopLabel: "Voltar ao topo",
        sidebarMenuLabel: "Menu",
        darkModeSwitchLabel: "Tema",
        langMenuLabel: "Idioma",
      },
    },
    es: {
      label: "Español",
      lang: "es",
      link: "/es/",
      themeConfig: {
        ...themeOf("es", "/es/"),
        outline: { label: "En esta página" },
        docFooter: { prev: "Anterior", next: "Siguiente" },
        lastUpdated: { text: "Actualizado el" },
        editLink: { pattern: editLink("es"), text: "Editar esta página en GitHub" },
        returnToTopLabel: "Volver arriba",
        sidebarMenuLabel: "Menú",
        darkModeSwitchLabel: "Tema",
        langMenuLabel: "Idioma",
      },
    },
    it: {
      label: "Italiano",
      lang: "it",
      link: "/it/",
      themeConfig: {
        ...themeOf("it", "/it/"),
        outline: { label: "In questa pagina" },
        docFooter: { prev: "Precedente", next: "Successiva" },
        lastUpdated: { text: "Aggiornato il" },
        editLink: { pattern: editLink("it"), text: "Modifica questa pagina su GitHub" },
        returnToTopLabel: "Torna su",
        sidebarMenuLabel: "Menu",
        darkModeSwitchLabel: "Tema",
        langMenuLabel: "Lingua",
      },
    },
  },
  themeConfig: {
    logo: "/harbourIcon.png",
    socialLinks: [{ icon: "github", link: `https://github.com/${repository}` }],
    editLink: { pattern: editLink("en"), text: "Edit this page on GitHub" },
    search: {
      provider: "local",
      options: {
        locales: {
          "pt-br": { translations: { button: { buttonText: "Pesquisar" }, modal: { noResultsText: "Nada encontrado para" } } },
          es: { translations: { button: { buttonText: "Buscar" }, modal: { noResultsText: "Sin resultados para" } } },
          it: { translations: { button: { buttonText: "Cerca" }, modal: { noResultsText: "Nessun risultato per" } } },
        },
      },
    },
    outline: "deep",
  },
});

/** "Edit this page" goes to the file of the page in the repository. */
function editLink(_lang: string): string {
  return `https://github.com/${repository}/edit/${branch}/docs/:path`;
}
