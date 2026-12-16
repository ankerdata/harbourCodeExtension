// Screen designer for the DIALOG resources of .rc files.
// The extension sends the parsed dialogs ("model"); every change made here is
// sent back as the whole dialog ("update") and written to the .rc by the
// extension, so undo, redo and save are the ones of the text editor.
(function () {
  const vscode = acquireVsCodeApi();
  // dialog units to pixels for an 8 point font (base units 6 x 13)
  const SX = 1.5;
  const SY = 1.625;
  const saved = vscode.getState() || {};
  const state = {
    dialogs: [],
    libraries: [],
    strings: {},
    fileName: "",
    index: saved.index || 0,
    selection: [],
    zoom: saved.zoom || 1.25,
    grid: saved.grid !== false,
    gridSize: 4,
    tabMode: false,
    tabNext: 0,
    dialogVar: saved.dialogVar || "oDlg",
    // .prg chosen in the toolbar for each screen (name of the dialog → path relative to the .rc)
    prgChoice: saved.prgChoice || {},
    filter: "",
    // search of the properties panel
    propFilter: "",
    // side panels: where (left / right), how (stacked / tabs) and the open tab
    layout: { side: "right", mode: "stacked" },
    sideTab: "palette",
    lastSelection: "",
    // copied or cut controls: { cut, controls } (positions in coordinates of the dialog)
    clipboard: null,
    guides: [],
    // page of a folder being edited: { folder, n, dialogIndex } or null (the dialog)
    page: null,
    // open tab of each folder (key: dialog name + folder index)
    activeTab: {},
    // groups of ids (harbour.designer.idGroups, read by the extension) and their scope
    idGroups: [],
    idNumbering: "screen",
    // order of the panels (harbour.designer.paletteOrder / paletteGroups / propertiesOrder)
    order: { palette: "original", paletteGroups: true, properties: "original" },
    // measurements (harbour.designer.measurements / measurementUnit)
    measure: { mode: "drag", unit: "pixels" },
    // control of the window being edited under the mouse (-1: none) and Alt held
    hover: -1,
    altDown: false,
  };
  // size of the attached labels as drawn (pixels of the program), for the measurements
  const labelSizes = new Map();
  // height of the tabs of a folder, in dialog units
  const TAB_H = 14;
  // distance (in pixels) at which a control sticks to the guides
  const GUIDE_PX = 6;

  const IMPLIED = {
    LTEXT: "SS_LEFT",
    RTEXT: "SS_RIGHT",
    CTEXT: "SS_CENTER",
    PUSHBUTTON: "BS_PUSHBUTTON",
    DEFPUSHBUTTON: "BS_DEFPUSHBUTTON",
    CHECKBOX: "BS_CHECKBOX",
    AUTOCHECKBOX: "BS_AUTOCHECKBOX",
    RADIOBUTTON: "BS_RADIOBUTTON",
    AUTORADIOBUTTON: "BS_AUTORADIOBUTTON",
    STATE3: "BS_3STATE",
    AUTO3STATE: "BS_AUTO3STATE",
    GROUPBOX: "BS_GROUPBOX",
  };

  const $ = (id) => document.getElementById(id);
  // drawn in the dialog (not a comment or a non-visual component)
  const isVisual = (c) => c.kind !== "COMMENT" && c.kind !== "NONVISUAL";
  const t = (k) => state.strings[k] || k;
  const mainDialog = () => state.dialogs[state.index];
  // dialog being edited: the page of a folder, or the dialog itself
  const dialog = () => (state.page ? state.dialogs[state.page.dialogIndex] : mainDialog());
  const controls = () => (dialog() ? dialog().controls : []);
  const editIndex = () => (state.page ? state.page.dialogIndex : state.index);
  const px = (v) => v * SX * state.zoom;
  const py = (v) => v * SY * state.zoom;

  function saveState() {
    vscode.setState({
      index: state.index,
      zoom: state.zoom,
      grid: state.grid,
      dialogVar: state.dialogVar,
      prgChoice: state.prgChoice,
    });
  }

  function el(tag, attrs, children) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) {
      if (k === "class") e.className = attrs[k];
      else if (k === "text") e.textContent = attrs[k];
      else if (k.startsWith("on")) e.addEventListener(k.substring(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    for (const c of children || []) if (c) e.appendChild(c);
    return e;
  }

  // ---------- components (same rules as library.ts) ----------

  function components() {
    const result = [];
    for (const lib of state.libraries)
      for (const c of lib.components) result.push({ c, lib });
    return result;
  }

  function styleWords(control) {
    const style =
      (control.style || "") + " " + (IMPLIED[control.kind] || "");
    return new Set(
      style
        .toUpperCase()
        .split(/[^A-Z0-9_]+/)
        .filter((w) => w),
    );
  }

  function componentOf(control) {
    const all = components().map((x) => x.c);
    if (control.component) {
      const named = all.find(
        (c) => c.name.toLowerCase() === control.component.toLowerCase(),
      );
      if (named) return named;
    }
    const words = styleWords(control);
    const same = all.filter(
      (c) => c.className.toLowerCase() === control.className.toLowerCase(),
    );
    return (
      same.find(
        (c) =>
          c.styleMatch &&
          c.styleMatch.length &&
          c.styleMatch.every((w) => words.has(w.toUpperCase())),
      ) || same.find((c) => !c.styleMatch || !c.styleMatch.length)
    );
  }

  function componentByName(name) {
    const found = components().find(
      (x) => x.c.name.toLowerCase() === String(name || "").toLowerCase(),
    );
    return found ? found.c : undefined;
  }

  /** Image of a component: its own, its codicon, or the universal one. */
  function componentImage(c) {
    if (c && c.imageUri) return el("img", { class: "cimg", src: c.imageUri });
    if (c && c.icon) return el("span", { class: "codicon codicon-" + c.icon });
    return el("img", { class: "cimg", src: state.universalImage || "" });
  }

  function nameOf(variable, component) {
    const prefix = component && component.varPrefix;
    if (prefix && variable.toLowerCase().startsWith(prefix.toLowerCase()) && variable.length > prefix.length)
      return variable.substring(prefix.length);
    return variable.replace(/^[a-z]+(?=[A-Z0-9_])/, "") || variable;
  }

  function functionNameOf(item, component) {
    return ((component && component.functionName) || "Create{name}").replace(/\{name\}/g, nameOf(item.id, component));
  }

  /** An empty clause the command needs (same rule as library.ts): required, or notNeededWith not all filled. */
  function emptyNeeded(p, values) {
    if (p.required) return true;
    if (!p.notNeededWith || p.notNeededWith.length === 0) return false;
    const valueOf = (name) => {
      const key = Object.keys(values).find((k) => k.toUpperCase() === name.toUpperCase());
      return key === undefined ? "" : String(values[key] || "").trim();
    };
    return !p.notNeededWith.every((name) => valueOf(name) !== "");
  }

  function clauseList(control, component) {
    const values = control.props || {};
    const parts = [];
    const known = new Set();
    for (const p of (component && component.properties) || []) {
      known.add(p.name.toUpperCase());
      let value = codeOf(p, (values[p.name] || "").trim());
      if (!value && p.emptyValue && emptyNeeded(p, values)) value = p.emptyValue;
      if (!value) continue;
      if (p.kind === "flag") {
        if (value === "true" || value === ".T.") parts.push(p.name);
      } else if (p.kind === "choice" || p.kind === "raw") parts.push(value);
      else parts.push(p.name + " " + value);
    }
    for (const k in values)
      if (!k.startsWith("_") && !known.has(k.toUpperCase()) && String(values[k]).trim())
        parts.push(k + " " + values[k]);
    return parts;
  }

  const isTextKind = (p) => p.kind === "text" || p.kind === "textList" || p.kind === "textArray";

  /** The clauses have the values of a rule (requiredWhen, entryPoint.when); same rule as library.ts. */
  function clausesMatch(rule, values) {
    if (!rule) return false;
    const entries = Object.entries(rule);
    if (entries.length === 0) return false;
    const plain = (v) => String(v).trim().replace(/^(['"])(.*)\1$/, "$2").toLowerCase();
    return entries.every(([name, wanted]) => {
      const key = Object.keys(values || {}).find((k) => k.toUpperCase() === name.toUpperCase());
      const value = key === undefined ? "" : String(values[key] || "").trim();
      return value !== "" && listValues(value).some((item) => plain(item) === plain(wanted));
    });
  }

  /** The clause is needed now: required, or requiredWhen matched by the other clauses. */
  const requiredNow = (p, values) => {
    if (p.required === true || clausesMatch(p.requiredWhen, values)) return true;
    const empty = (name) => {
      const key = Object.keys(values || {}).find((k) => k.toUpperCase() === name.toUpperCase());
      return key === undefined || String(values[key] || "").trim() === "";
    };
    return !!(p.requiredWithout && p.requiredWithout.length) && p.requiredWithout.every(empty);
  };

  /**
   * Editor of an ordered list clause (kind list with ordered): one row per
   * item with up, down and remove; a list to add the known values and a field
   * to type any other item (a code block). Calls onchange with the new items.
   */
  function orderedListEditor(items, known, onchange) {
    const box = el("div", { class: "ordered-list" });
    items.forEach((item, i) => {
      const move = (to) => {
        const next = items.slice();
        next.splice(i, 1);
        next.splice(to, 0, item);
        onchange(next);
      };
      const up = button("arrow-up", t("moveUp"), () => move(i - 1));
      const down = button("arrow-down", t("moveDown"), () => move(i + 1));
      up.disabled = i === 0;
      down.disabled = i === items.length - 1;
      const remove = button("close", t("removeItem"), () => onchange(items.filter((_v, k) => k !== i)));
      box.appendChild(
        el("div", { class: "ordered-item" }, [
          el("span", { class: "ordered-n", text: String(i + 1) + "." }),
          el("span", { class: "ordered-text", text: item, title: item }),
          up,
          down,
          remove,
        ]),
      );
    });
    const lower = items.map((v) => v.toLowerCase());
    const add = el("select", {
      onchange: (e) => {
        if (e.target.value) onchange(items.concat([e.target.value]));
      },
    });
    add.appendChild(el("option", { value: "", text: t("orderedAdd") }));
    for (const v of known) if (!lower.includes(v.toLowerCase())) add.appendChild(el("option", { value: v, text: v }));
    const typed = el("input", { placeholder: t("orderedType") });
    typed.addEventListener("change", (e) => {
      const v = e.target.value.trim();
      if (v) onchange(items.concat([v]));
    });
    box.append(add, typed);
    return box;
  }

  /** A string in Harbour: clientes -> 'clientes' (same as library.ts). */
  function textLiteral(text) {
    const v = text.trim();
    if (v[0] === "'" || v[0] === '"') return v;
    if (!v.includes("'")) return "'" + v + "'";
    if (!v.includes('"')) return '"' + v + '"';
    return "[" + v + "]";
  }

  /** Code of a typed value: quotes for the text kinds, = for code (same as library.ts). */
  function codeOf(p, value) {
    if (!value || !isTextKind(p)) return value;
    if (value.startsWith("=")) return value.substring(1).trim();
    if (p.kind === "text") return textLiteral(value);
    if (p.kind === "textArray" && value.startsWith("{")) return value;
    const items = listValues(value).map(textLiteral).join(", ");
    if (p.kind === "textList") return items;
    return items ? "{ " + items + " }" : "{}";
  }

  /** Value of a text clause without the quotes, for the panel (same as library.ts). */
  function displayValue(p, value) {
    const v = value.trim();
    if (!v || v.startsWith("=")) return value;
    if (p.kind === "text") {
      const q = v[0];
      const quoted = v.length >= 2 && (q === "'" || q === '"') && v[v.length - 1] === q;
      return quoted && !v.substring(1, v.length - 1).includes(q) ? v.substring(1, v.length - 1) : value;
    }
    if (p.kind !== "textList" && p.kind !== "textArray") return value;
    let inner = v;
    if (p.kind === "textArray") {
      if (!(v.startsWith("{") && v.endsWith("}"))) return value;
      inner = v.substring(1, v.length - 1);
    }
    if (!/^\s*(?:(['"])[^'"]*\1\s*(?:,\s*(['"])[^'"]*\2\s*)*)?$/.test(inner)) return value;
    const items = listValues(inner);
    return items.some((i) => i.includes(",")) ? value : items.join(", ");
  }

  /** What a clause accepts, for the panel: "texto", "número"... */
  function typeLabel(p) {
    if (p.kind === "textList" || p.kind === "textArray") return t("typeTextList");
    if (p.kind === "text") return t("typeText");
    if (p.kind === "flag" || p.kind === "choice") return "";
    const type = p.valueType || (p.kind === "expression" ? "any" : p.kind === "list" ? "list" : "");
    const key = { number: "typeNumber", date: "typeDate", logical: "typeLogical", object: "typeObject",
      array: "typeArray", block: "typeBlock", any: "typeAny", list: "typeList", text: "typeText" }[type];
    return key ? t(key) : "";
  }

  /** The command that creates a non-visual component (same as library.ts). */
  function nonVisualDefine(item, component) {
    const template = ((component && component.define) || "DEFINE " + item.component + " {var} {clauses}").replace(/\{var\}/g, item.id);
    const head = template.replace("{clauses}", "").replace(/\s+$/, "");
    const clauses = clauseList(item, component);
    if (clauses.length === 0) return [head];
    return [head + " ;"].concat(clauses.map((c, i) => "    " + c + (i < clauses.length - 1 ? " ;" : "")));
  }

  /**
   * Code of a non-visual component: its DEFINE, written in the function of
   * the screen, or its own function with `createIn: "function"` (same as library.ts).
   */
  function nonVisualFunction(item) {
    const component = componentByName(item.component);
    const define = nonVisualDefine(item, component);
    if (!component || component.createIn !== "function") return define.join("\n");
    return ["STATIC FUNCTION " + functionNameOf(item, component) + "()", "", "    LOCAL " + item.id, ""]
      .concat(define.map((l) => "    " + l), ["", "RETURN " + item.id])
      .join("\n");
  }

  /**
   * Variable of a control in the code (same rule as library.ts): the name
   * typed (_var), none (optional variable emptied, or varNotNeededWith filled)
   * or the automatic one.
   */
  function controlVarName(control, component) {
    const props = control.props || {};
    const typed = String(props._var || "").trim();
    if (typed) return typed;
    if (component && component.varOptional) {
      if (props._novar === "true") return "";
      const bound = component.varNotNeededWith || [];
      const valueOf = (name) => {
        const key = Object.keys(props).find((k) => k.toUpperCase() === name.toUpperCase());
        return key === undefined ? "" : String(props[key] || "").trim();
      };
      if (bound.length > 0 && bound.every((name) => valueOf(name) !== "")) return "";
    }
    return variableName(control, component);
  }

  /**
   * The Variable field of the panel changed: a name is kept as typed; emptied,
   * an optional variable goes out (unless it is already out because of
   * varNotNeededWith) and a required one goes back to the automatic name.
   */
  function setControlVar(control, component, value) {
    const name = value.trim();
    if (name && !/^[A-Za-z_]\w*$/.test(name)) return;
    control.props = control.props || {};
    delete control.props._var;
    delete control.props._novar;
    if (name) control.props._var = name;
    else if (component && component.varOptional && controlVarName(control, component)) control.props._novar = "true";
    if (Object.keys(control.props).length === 0) delete control.props;
  }

  function variableName(control, component, prefixOverride) {
    const prefix = prefixOverride || (component && component.varPrefix) || "o";
    const words = (control.text || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/&/g, "")
      .split(/[^A-Za-z0-9]+/)
      .filter((w) => w)
      .map((w) => w[0].toUpperCase() + w.substring(1).toLowerCase());
    return prefix + (words.join("") || control.id.replace(/\W/g, ""));
  }

  function clauseText(control, component) {
    return clauseList(control, component).join(" ");
  }

  function withClauses(template, clauses) {
    if (template.includes("{clauses}")) return template.replace("{clauses}", clauses);
    if (!clauses) return template;
    const at = template.indexOf(" ID {id}");
    return at >= 0
      ? template.substring(0, at) + " " + clauses + template.substring(at)
      : template + " " + clauses;
  }

  /** Controls of the same multi-part component (same _group), in part order. */
  function partsOf(control) {
    const group = control.props && control.props._group;
    if (group === undefined) return [control];
    return controls()
      .filter((c) => c.component === control.component && c.props && c.props._group === group)
      .sort((a, b) => Number(a.props._part) - Number(b.props._part));
  }

  function partValueName(control, component) {
    const n = Number((control.props && control.props._part) || 1);
    const part = (component.parts || [])[n - 1];
    const group = (control.props && control.props._group) || "1";
    return (component.valuePrefix || "u") + ((part && part.name) || String(n)) + (group === "1" ? "" : group);
  }

  function redefineLine(control) {
    const component = componentOf(control);
    if (!component || !component.redefine) return "";
    let template = component.redefine;
    if (component.parts && control.props && control.props._group !== undefined) {
      // the REDEFINE of a multi-part component uses the first part and all the ids
      const members = partsOf(control);
      control = members[0] || control;
      members.forEach((m, i) => {
        template = template
          .split("{id" + (i + 1) + "}").join(m.id)
          .split("{value" + (i + 1) + "}").join(partValueName(m, component));
      });
    }
    return withClauses(template, clauseText(control, component))
      .replace(/\{var\}/g, controlVarName(control, component))
      .replace(/\{value\}/g, variableName(control, component, component.valuePrefix || "u"))
      .replace(/\{id\}/g, control.id)
      .replace(/\{dialog\}/g, currentDialogVar())
      .replace(/\{text\}/g, "'" + (control.text || "").replace(/'/g, "''") + "'")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  // ---------- ids of new controls (same rules as idGroups.ts) ----------

  /**
   * Group of ids of a control (index in state.idGroups): the idGroup of its
   * component, then the group that lists the component, then its window class,
   * else the first group. -1 when there are no groups.
   */
  function idGroupIndex(target) {
    const groups = state.idGroups || [];
    if (groups.length === 0) return -1;
    const byName = (name, pick) => {
      if (!name) return -1;
      const wanted = String(name).toLowerCase();
      return groups.findIndex((g) => {
        const value = pick(g);
        return Array.isArray(value) ? value.includes(wanted) : value.toLowerCase() === wanted;
      });
    };
    for (const index of [
      byName(target.idGroup, (g) => g.name),
      byName(target.component, (g) => g.components),
      byName(target.className, (g) => g.classes),
    ])
      if (index >= 0) return index;
    return 0;
  }

  /** What decides the group of a control: its component (with the idGroup of the library) and its class. */
  function idTargetOf(control) {
    const component = componentOf(control);
    return {
      component: (component && component.name) || control.component,
      idGroup: component && component.idGroup,
      className: control.className || (component && component.className),
    };
  }

  /** The dialog and the pages of its folders (and of folders inside the pages). */
  function screenDialogs() {
    const list = mainDialog() ? [mainDialog()] : [];
    for (let i = 0; i < list.length; i++)
      for (const folder of list[i].controls.filter(isFolder))
        for (const name of pageNamesOf(folder)) {
          const page = state.dialogs.find((d) => d.name.toLowerCase() === String(name).toLowerCase());
          if (page && !list.includes(page)) list.push(page);
        }
    return list;
  }

  /**
   * Next id of a control in a list of controls (the window being edited by
   * default): one more than the highest id of its group's sequence, or the
   * start of the sequence, skipping any id already used. With
   * harbour.designer.idNumbering = screen, the ids of the whole screen count.
   *
   * @param target the control, or its component ({ name, className... })
   */
  function nextId(target, list = controls()) {
    const like = target.kind ? target : { component: target.name, className: target.className, style: target.style, kind: "CONTROL" };
    let scope = list;
    if (state.idNumbering !== "window") {
      const dialogs = screenDialogs();
      scope = [].concat(...dialogs.map((d) => d.controls));
      if (!dialogs.some((d) => d.controls === list)) scope = scope.concat(list);
    }
    scope = scope.filter(isVisual);
    const numberOf = (c) => {
      const n = parseInt(c.id, 10);
      return isNaN(n) || String(n) !== String(c.id).trim() || n <= 0 ? undefined : n;
    };
    const groups = state.idGroups || [];
    const wanted = idTargetOf(like);
    let start;
    let sameSequence;
    if (groups.length === 0) {
      const isLabel = (wanted.className || "").toLowerCase() === "static";
      start = isLabel ? 4001 : 101;
      sameSequence = (_c, n) => (isLabel ? n > 4000 : n < 4000);
    } else {
      const sequence = groups[idGroupIndex(wanted)].sequence;
      start = groups[sequence].start;
      sameSequence = (c) => groups[idGroupIndex(idTargetOf(c))].sequence === sequence;
    }
    const used = new Set();
    let highest = start - 1;
    for (const c of scope) {
      const n = numberOf(c);
      if (n === undefined) continue;
      used.add(n);
      if (sameSequence(c, n)) highest = Math.max(highest, n);
    }
    let id = highest + 1;
    while (used.has(id)) id++;
    return String(id);
  }

  function option(key) {
    const o = mainDialog().options.find((x) => x.key === key);
    return o ? o.value : "";
  }

  function setOption(key, value) {
    const o = mainDialog().options.find((x) => x.key === key);
    if (o) o.value = value;
    else mainDialog().options.push({ key, value });
  }

  function unquote(v) {
    v = (v || "").trim();
    return v.startsWith('"') && v.endsWith('"')
      ? v.substring(1, v.length - 1).replace(/""/g, '"')
      : v;
  }

  // ---------- changes ----------

  function commit() {
    const d = dialog();
    if (!d) return;
    vscode.postMessage({ type: "update", index: editIndex(), dialog: d });
  }

  /** Writes several dialogs of the .rc in one change (one undo step), e.g. a control moved to a tab. */
  function commitDialogs(indexes) {
    const dialogs = [...new Set(indexes)]
      .filter((i) => state.dialogs[i])
      .map((i) => ({ index: i, dialog: state.dialogs[i] }));
    if (dialogs.length) vscode.postMessage({ type: "updateMany", dialogs });
  }

  /** An id another control of the list already has (-1, the id of the labels, can repeat). */
  const idTaken = (list, id, except) =>
    String(id).trim() !== "-1" &&
    list.some((x) => x !== except && String(x.id).toLowerCase() === String(id).toLowerCase());

  // ---------- folders (FOLDEREX, CSFOLDER) ----------

  /** A folder: the Windows class of the FiveWin folders (TFolder, TFolderEx), as in rcModel.ts. */
  const isFolder = (c) => isVisual(c) && /^tfolder(ex)?$/i.test(c.className || "");

  /** Values of a list clause: `'&1-Dados', '&2-Endereço'` → texts. */
  function listValues(value) {
    if (!value) return [];
    const parts = [];
    let current = "";
    let quote = "";
    let depth = 0;
    for (const ch of String(value)) {
      if (quote) {
        if (ch === quote) quote = "";
        else current += ch;
        continue;
      }
      if (ch === "'" || ch === '"') quote = ch;
      else if ("({[".includes(ch)) {
        depth++;
        current += ch;
      } else if (")}]".includes(ch)) {
        depth--;
        current += ch;
      } else if (ch === "," && depth === 0) {
        parts.push(current.trim());
        current = "";
      } else current += ch;
    }
    if (current.trim() || parts.length) parts.push(current.trim());
    return parts.filter((v) => v);
  }

  function promptsOf(folder) {
    const p = folder.props || {};
    return listValues(p.PROMPT || p.PROMPTS || p.ITEMS);
  }

  /** Dialog that holds a control: the screen, or the page of a folder. */
  function ownerOf(control) {
    return state.dialogs.find((d) => d.controls.includes(control)) || mainDialog();
  }

  /**
   * Pages of a folder: DIALOGS, or the name of the dialog that holds the
   * folder + A, B, C... (a folder inside a tab takes the name of that page).
   */
  function pageNamesOf(folder) {
    const p = folder.props || {};
    const explicit = listValues(p.DIALOGS || p.DIALOG || p.PAGES);
    if (explicit.length) return explicit;
    const owner = ownerOf(folder).name;
    return promptsOf(folder).map((_v, i) => owner + String.fromCharCode(65 + i));
  }

  const tabKey = (folderIndex) => mainDialog().name + ":" + folderIndex;

  /** Size of the page area of a folder, in dialog units. */
  const pageSize = (f) => ({ width: Math.max(10, f.width - 2), height: Math.max(10, f.height - TAB_H - 1) });

  /** Asks the extension for the pages of a folder that are not in the .rc yet. */
  function ensurePages(folder) {
    const size = pageSize(folder);
    vscode.postMessage({ type: "ensurePages", names: pageNamesOf(folder), width: size.width, height: size.height });
  }

  /** Edits the page n (0-based) of the folder at index folderIndex of the dialog. */
  function openPage(folderIndex, n) {
    const folder = mainDialog().controls[folderIndex];
    state.activeTab[tabKey(folderIndex)] = n;
    const name = (pageNamesOf(folder)[n] || "").toLowerCase();
    const dialogIndex = state.dialogs.findIndex((d) => d.name.toLowerCase() === name);
    state.page = dialogIndex >= 0 ? { folder: folderIndex, n, dialogIndex } : null;
    if (dialogIndex < 0) ensurePages(folder);
    state.selection = [];
  }

  /** Size of the window being edited (the page area or the dialog). */
  function scopeSize() {
    if (state.page) return pageSize(mainDialog().controls[state.page.folder]);
    return { width: mainDialog().width, height: mainDialog().height };
  }

  /** Top left corner of the pages of the folder at folderIndex, in coordinates of the dialog. */
  function pageOrigin(folderIndex) {
    const f = mainDialog().controls[folderIndex];
    return { x: f.x + 1, y: f.y + TAB_H };
  }

  /** Top left corner of the window being edited, in coordinates of the dialog. */
  const scopeOrigin = () => (state.page ? pageOrigin(state.page.folder) : { x: 0, y: 0 });

  /** Tab shown by the folder at folderIndex of the dialog. */
  function activeTabOf(folderIndex) {
    const prompts = promptsOf(mainDialog().controls[folderIndex]);
    return Math.min(state.activeTab[tabKey(folderIndex)] || 0, Math.max(0, prompts.length - 1));
  }

  /**
   * Runs a change that removes controls of the dialog keeping the open tab of
   * each folder (it is saved by the index of the folder, which changes).
   */
  function keepActiveTabs(change) {
    const before = [];
    mainDialog().controls.forEach((c, i) => {
      if (isFolder(c)) before.push({ folder: c, n: state.activeTab[tabKey(i)] });
      delete state.activeTab[tabKey(i)];
    });
    change();
    for (const { folder, n } of before) {
      const i = mainDialog().controls.indexOf(folder);
      if (i >= 0 && n !== undefined) state.activeTab[tabKey(i)] = n;
    }
  }

  /** Index (in the .rc) of the dialog of the page n of a folder, or -1 when it is not in the .rc yet. */
  function pageDialogIndex(folderIndex, n) {
    const name = (pageNamesOf(mainDialog().controls[folderIndex])[n] || "").toLowerCase();
    return state.dialogs.findIndex((d) => d.name.toLowerCase() === name);
  }

  /**
   * Window under the mouse: the open page of a folder ({ folder, n }) or the
   * dialog (null). The folders in `ignore` (being dragged) do not count.
   */
  function scopeAt(e, ignore) {
    const client = $("client");
    if (!client) return null;
    const r = client.getBoundingClientRect();
    const x = (e.clientX - r.left) / (SX * state.zoom);
    const y = (e.clientY - r.top) / (SY * state.zoom);
    const list = mainDialog().controls;
    // the last folder is drawn on top
    for (let i = list.length - 1; i >= 0; i--) {
      const f = list[i];
      if (!isFolder(f) || ignore.includes(f) || promptsOf(f).length === 0) continue;
      const o = pageOrigin(i);
      const size = pageSize(f);
      if (x >= o.x && x < o.x + size.width && y >= o.y && y < o.y + size.height)
        return { folder: i, n: activeTabOf(i) };
    }
    return null;
  }

  const sameScope = (a, b) => (a === null ? b === null : b !== null && a.folder === b.folder && a.n === b.n);

  /**
   * Moves controls (in coordinates of the dialog) into a window: keeps them
   * inside it and away from the same place of another control of the same
   * class (a second paste does not hide the first).
   */
  function placeIn(list, moving, origin, size) {
    const visual = moving.filter(isVisual);
    if (visual.length === 0) return;
    for (const c of visual) {
      c.x -= origin.x;
      c.y -= origin.y;
    }
    const left = Math.min(...visual.map((c) => c.x));
    const top = Math.min(...visual.map((c) => c.y));
    const right = Math.max(...visual.map((c) => c.x + c.width));
    const bottom = Math.max(...visual.map((c) => c.y + c.height));
    const dx = left < 0 ? -left : Math.max(-left, Math.min(0, size.width - right));
    const dy = top < 0 ? -top : Math.max(-top, Math.min(0, size.height - bottom));
    for (const c of visual) {
      c.x += dx;
      c.y += dy;
    }
    const covers = () =>
      visual.some((c) => list.some((o) => !moving.includes(o) && isVisual(o) && o.x === c.x && o.y === c.y && o.className === c.className));
    for (let tries = 0; tries < 20 && covers(); tries++)
      for (const c of visual) {
        c.x += 8;
        c.y += 8;
      }
  }

  /**
   * Moves the selected controls to another window (the page of a folder or the
   * dialog), where they were dropped: they keep the place on the screen, get a
   * new id only if the window already uses theirs, and both windows are written.
   * Folders stay where they are (their pages belong to the window that holds them).
   */
  function moveSelectionTo(target) {
    const moving = selectedVisual();
    if (moving.length === 0 || moving.some(isFolder)) return false;
    const targetIndex = target ? pageDialogIndex(target.folder, target.n) : state.index;
    if (targetIndex < 0) {
      ensurePages(mainDialog().controls[target.folder]);
      return false;
    }
    const sourceIndex = editIndex();
    if (targetIndex === sourceIndex) return false;
    const source = dialog();
    const dest = state.dialogs[targetIndex];
    const from = scopeOrigin();
    // the controls leaving the dialog change the index of the folder: keep the folder itself
    const folder = target ? mainDialog().controls[target.folder] : null;
    const to = target ? pageOrigin(target.folder) : { x: 0, y: 0 };
    const size = folder ? pageSize(folder) : { width: mainDialog().width, height: mainDialog().height };
    for (const c of moving) {
      c.x += from.x;
      c.y += from.y;
    }
    keepActiveTabs(() => (source.controls = source.controls.filter((c) => !moving.includes(c))));
    for (const c of moving) {
      if (idTaken(dest.controls, c.id)) c.id = nextId(c, dest.controls);
      dest.controls.push(c);
    }
    placeIn(dest.controls, moving, to, size);
    if (folder) {
      const folderIndex = mainDialog().controls.indexOf(folder);
      state.activeTab[tabKey(folderIndex)] = target.n;
      state.page = { folder: folderIndex, n: target.n, dialogIndex: targetIndex };
    } else state.page = null;
    state.selection = moving.map((c) => dest.controls.indexOf(c));
    commitDialogs([sourceIndex, targetIndex]);
    return true;
  }

  /** Copies (or cuts) the selection; the controls keep their place in coordinates of the dialog. */
  function copySelection(cut) {
    const list = selected();
    if (list.length === 0) return;
    const o = scopeOrigin();
    state.clipboard = {
      cut,
      controls: list.map((c) => {
        const copy = JSON.parse(JSON.stringify(c));
        if (isVisual(copy)) {
          copy.x += o.x;
          copy.y += o.y;
        }
        return copy;
      }),
    };
    if (cut) deleteSelection();
  }

  /**
   * Pastes controls in the window being edited (the open page or the dialog),
   * in the same place of the screen, moved to fit in it. A cut control keeps its
   * id (and its variable in the .prg) when the window does not use it yet.
   * Components without a window always go to the dialog.
   */
  function pasteControls(source, keepIds) {
    if (source.length === 0) return;
    const list = controls();
    const pasted = [];
    let toMain = false;
    for (const c of source) {
      const copy = JSON.parse(JSON.stringify(c));
      if (copy.kind === "NONVISUAL") {
        const main = mainDialog().controls;
        if (!keepIds || idTaken(main, copy.id)) {
          let n = 2;
          const base = copy.id.replace(/\d+$/, "");
          while (main.some((x) => x.id.toLowerCase() === (base + n).toLowerCase())) n++;
          copy.id = base + n;
        }
        main.push(copy);
        if (state.page) toMain = true;
        else pasted.push(copy);
        continue;
      }
      if (!keepIds || idTaken(list, copy.id)) copy.id = nextId(copy, list);
      list.push(copy);
      pasted.push(copy);
    }
    placeIn(list, pasted, scopeOrigin(), scopeSize());
    state.selection = pasted.map((c) => list.indexOf(c));
    if (toMain) commitDialogs([editIndex(), state.index]);
    else commit();
    render();
  }

  /** Expression of the window of the controls being edited, for the REDEFINE preview. */
  function currentDialogVar() {
    if (!state.page) return state.dialogVar;
    const folder = mainDialog().controls[state.page.folder];
    const component = componentOf(folder);
    return ((component && component.pageExpression) || "{var}:aDialogs[ {n} ]")
      .replace(/\{var\}/g, controlVarName(folder, component))
      .replace(/\{n\}/g, String(state.page.n + 1));
  }

  function snap(v) {
    return state.grid ? Math.round(v / state.gridSize) * state.gridSize : v;
  }

  function addControl(component, x, y) {
    if (component.nonVisual) {
      const prefix = component.varPrefix || "o";
      let n = 1;
      while (controls().some((c) => c.id.toLowerCase() === (prefix + n).toLowerCase())) n++;
      controls().push({
        kind: "NONVISUAL",
        component: component.name,
        id: prefix + n,
        text: "",
        className: "",
        style: "",
        exStyle: "",
        x: 0,
        y: 0,
        width: 0,
        height: 0,
      });
      state.selection = [controls().length - 1];
      commit();
      render();
      return;
    }
    if (component.parts && component.parts.length > 0) return addParts(component, x, y);
    const control = {
      kind: "CONTROL",
      props: component.defaults ? JSON.parse(JSON.stringify(component.defaults)) : undefined,
      text: (component.text || "").replace(/\{n\}/g, String(controls().length + 1)),
      id: nextId(component),
      className: component.className,
      style: component.style || "WS_CHILD | WS_VISIBLE",
      exStyle: component.exStyle || "",
      x: Math.max(0, snap(x)),
      y: Math.max(0, snap(y)),
      width: component.width || 50,
      height: component.height || 14,
      component: component.name,
    };
    // a second folder of the dialog (or of the page) cannot find its pages by the name
    if (isFolder(control) && controls().some(isFolder)) {
      const n = controls().filter(isFolder).length + 1;
      control.props = control.props || {};
      control.props.DIALOGS = promptsOf(control)
        .map((_v, i) => "'" + dialog().name + "_" + n + String.fromCharCode(65 + i) + "'")
        .join(", ");
    }
    controls().push(control);
    state.selection = [controls().length - 1];
    commit();
    // a folder needs its pages in the .rc, also when it is inside a tab
    if (isFolder(control)) ensurePages(control);
    render();
  }

  /** Drops a multi-part component: one control per part, side by side. */
  function addParts(component, x, y) {
    let group = 1;
    while (controls().some((c) => c.component === component.name && c.props && c.props._group === String(group))) group++;
    let left = Math.max(0, snap(x));
    const first = controls().length;
    component.parts.forEach((part, i) => {
      const width = part.width || component.width || 50;
      const props = i === 0 && component.defaults ? JSON.parse(JSON.stringify(component.defaults)) : {};
      props._group = String(group);
      props._part = String(i + 1);
      controls().push({
        kind: "CONTROL",
        props,
        text: "",
        id: nextId(component),
        className: component.className,
        style: component.style || "WS_CHILD | WS_VISIBLE",
        exStyle: component.exStyle || "",
        x: left,
        y: Math.max(0, snap(y)),
        width,
        height: part.height || component.height || 12,
        component: component.name,
      });
      left += width + state.gridSize;
    });
    state.selection = controls().map((_c, i) => i).filter((i) => i >= first);
    commit();
    render();
  }

  function deleteSelection() {
    if (state.selection.length === 0) return;
    const remove = new Set(state.selection);
    keepActiveTabs(() => (dialog().controls = controls().filter((_, i) => !remove.has(i))));
    state.selection = [];
    commit();
    render();
  }

  function selected() {
    return state.selection.map((i) => controls()[i]).filter((c) => c);
  }

  /** Selected controls that are drawn (to move, resize and align). */
  function selectedVisual() {
    return selected().filter(isVisual);
  }

  function align(kind) {
    const list = selectedVisual();
    if (list.length === 0) return;
    const ref = list[0];
    const d = dialog();
    for (const c of list) {
      switch (kind) {
        case "left":
          c.x = ref.x;
          break;
        case "right":
          c.x = ref.x + ref.width - c.width;
          break;
        case "top":
          c.y = ref.y;
          break;
        case "bottom":
          c.y = ref.y + ref.height - c.height;
          break;
        case "width":
          c.width = ref.width;
          break;
        case "height":
          c.height = ref.height;
          break;
      }
    }
    if (kind === "center") {
      const left = Math.min(...list.map((c) => c.x));
      const right = Math.max(...list.map((c) => c.x + c.width));
      const shift = Math.round((d.width - (right - left)) / 2) - left;
      for (const c of list) c.x += shift;
    }
    commit();
    render();
  }

  // ---------- toolbar ----------

  function button(icon, title, onclick, on) {
    return el(
      "button",
      { title, class: on ? "on" : "", onclick },
      [el("span", { class: "codicon codicon-" + icon })],
    );
  }

  function renderToolbar() {
    const bar = $("toolbar");
    bar.innerHTML = "";
    if (state.dialogs.length === 0) return;
    const select = el("select", {
      title: t("dialog"),
      onchange: (e) => {
        state.index = Number(e.target.value);
        state.selection = [];
        saveState();
        render();
      },
    });
    state.dialogs.forEach((d, i) => {
      const o = el("option", { value: String(i), text: d.name });
      if (i === state.index) o.selected = true;
      select.appendChild(o);
    });
    bar.append(
      select,
      goToBox(),
      el("span", { class: "sep" }),
      button("arrow-left", t("alignLeft"), () => align("left")),
      button("arrow-right", t("alignRight"), () => align("right")),
      button("arrow-up", t("alignTop"), () => align("top")),
      button("arrow-down", t("alignBottom"), () => align("bottom")),
      button("arrow-both", t("sameWidth"), () => align("width")),
      button("fold", t("sameHeight"), () => align("height")),
      button("symbol-ruler", t("centerHorizontally"), () => align("center")),
      el("span", { class: "sep" }),
      button("symbol-array", t("grid") + " (G)", toggleGrid, state.grid),
      button("list-ordered", t("tabOrder") + " (T)", toggleTabOrder, state.tabMode),
      ...measureButtons(),
      button("zoom-out", t("zoomOut") + " (-)", () => setZoom(state.zoom - 0.25)),
      el("span", { text: Math.round(state.zoom * 100) + "%", title: "100% (0)" }),
      button("zoom-in", t("zoomIn") + " (+)", () => setZoom(state.zoom + 0.25)),
      el("span", { class: "sep" }),
      el("span", { text: t("dialogVariable") }),
      el("input", {
        value: state.dialogVar,
        size: "8",
        onchange: (e) => {
          state.dialogVar = e.target.value || "oDlg";
          saveState();
          // the extension uses it when it updates the .prg after a save
          vscode.postMessage({ type: "dialogVar", dialogVar: state.dialogVar });
          render();
        },
      }),
      button("copy", t("copyRedefine"), () => redefine("copyRedefine")),
      button("insert", t("insertRedefine"), () => redefine("insertRedefine")),
      el("span", { class: "sep" }),
      button("file-code", t("generatePrg") + " (Shift+F7)", generatePrg),
    );
    const prgs = prgsOf();
    if (prgs.length > 0) {
      // the .prg files of the screen: F7 and Shift+F7 use the selected one
      const chosen = chosenPrg();
      const pick = el("select", {
        title: t("prgFiles"),
        onchange: (e) => {
          if (e.target.value === "") {
            // the focus leaves the list first (as with Shift+F7): the questions of VS Code that
            // come next get it back when the save dialog closes
            e.target.blur();
            $("canvasArea").focus();
            render();
            setTimeout(() => generatePrg(true), 0);
            return;
          }
          state.prgChoice[mainDialog().name] = e.target.value;
          saveState();
        },
      });
      for (const prg of prgs) {
        const o = el("option", { value: prg, text: prg });
        if (prg === chosen) o.selected = true;
        pick.appendChild(o);
      }
      pick.appendChild(el("option", { value: "", text: t("newPrgFile") }));
      bar.append(
        pick,
        el("button", { title: t("openPrg") + " (F7)", onclick: openPrg }, [el("span", { class: "codicon codicon-go-to-file" })]),
      );
    }
    if (state.tabMode)
      bar.appendChild(el("span", { class: "hint", text: t("tabOrderHint") }));
  }

  // ---------- go to a control ----------

  /** Characters of the text of a control shown in the "Go to" list; longer texts end in "..." */
  const GO_TO_TEXT_LENGTH = 15;

  /**
   * Everything of the screen that can be selected: the dialog, its controls,
   * the controls of the pages of its folders (with the tab) and the
   * components without a window. Each item: { label, page, index } where page
   * is { folder, n } or null, and index -1 is the dialog itself.
   *
   * Label: `ID (COMPONENT) - name`, where name is the variable typed in the
   * panel, else the FIELD, else the text of the control (cut at
   * GO_TO_TEXT_LENGTH characters); automatic variable names are not shown.
   * Controls of a tab end in ` - tab`.
   */
  function goToItems() {
    const main = mainDialog();
    if (!main) return [];
    const items = [{ label: main.name + " (" + t("dialog") + ")", page: null, index: -1 }];
    const unquoted = (v) => String(v || "").trim().replace(/^'(.*)'$/, "$1").replace(/^"(.*)"$/, "$1");
    const shortText = (text) => {
      const plain = String(text || "").replace(/&/g, "").trim();
      return plain.length > GO_TO_TEXT_LENGTH ? plain.slice(0, GO_TO_TEXT_LENGTH) + "..." : plain;
    };
    const describe = (c) => {
      if (c.kind === "NONVISUAL") return c.id + " (" + (c.component || "") + ")";
      const component = componentOf(c);
      const name =
        String((c.props && c.props._var) || "").trim() || unquoted(c.props && c.props.FIELD) || shortText(c.text);
      const kind = c.id + " (" + ((component && component.name) || c.className) + ")";
      return kind + (name ? " - " + name : "");
    };
    main.controls.forEach((c, index) => {
      if (c.kind !== "COMMENT") items.push({ label: describe(c), page: null, index });
    });
    main.controls.forEach((folder, folderIndex) => {
      if (!isFolder(folder)) return;
      const prompts = promptsOf(folder);
      pageNamesOf(folder).forEach((name, n) => {
        const page = state.dialogs.find((d) => d.name.toLowerCase() === String(name).toLowerCase());
        if (!page) return;
        const tab = (prompts[n] || name).replace(/&/g, "");
        page.controls.forEach((c, index) => {
          if (isVisual(c)) items.push({ label: describe(c) + " - " + tab, page: { folder: folderIndex, n }, index });
        });
      });
    });
    // two items with the same text (two controls without a name) get a number
    const seen = {};
    for (const item of items) {
      const count = (seen[item.label] = (seen[item.label] || 0) + 1);
      if (count > 1) item.label += " (" + count + ")";
    }
    return items;
  }

  /** The item of goToItems() that is selected now, if one control (or none) is. */
  function currentGoToItem(items) {
    if (state.selection.length > 1) return undefined;
    const index = state.selection.length === 1 ? state.selection[0] : -1;
    return items.find((item) =>
      item.index === index &&
      (item.page
        ? state.page && state.page.folder === item.page.folder && state.page.n === item.page.n
        : !state.page || index === -1),
    );
  }

  /** Selects an item of goToItems(): opens its tab, selects it and shows it in the drawing. */
  function goTo(item) {
    if (item.page) openPage(item.page.folder, item.page.n);
    else state.page = null;
    state.selection = item.index >= 0 ? [item.index] : [];
    render();
    const shown = document.querySelector("#canvas .ctl.primary, #canvas .tray-item.selected");
    if (shown) shown.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  /** The "Go to" field of the toolbar: type part of a name, ID or component and pick the control. */
  function goToBox() {
    const items = goToItems();
    const current = currentGoToItem(items);
    const input = el("input", { class: "goto", list: "goto-items", placeholder: current ? current.label : t("goTo") });
    input.title = t("goToHint");
    const list = el("datalist", {});
    list.id = "goto-items";
    for (const item of items) list.appendChild(el("option", { value: item.label }));
    input.addEventListener("input", (e) => {
      const item = items.find((x) => x.label === e.target.value);
      if (!item) return;
      e.target.value = "";
      e.target.blur();
      goTo(item);
    });
    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      // Enter takes the first item that has the text typed
      const typed = e.target.value.trim().toLowerCase();
      const item = typed && items.find((x) => x.label.toLowerCase().includes(typed));
      if (!item) return;
      e.preventDefault();
      e.target.value = "";
      e.target.blur();
      goTo(item);
    });
    return el("span", { class: "goto-box" }, [input, list]);
  }

  // ---------- order of the panels ----------

  /**
   * Menu of the button ⇅ at the top of the panels: the order of Components
   * (Original order / A → Z / Z → A, divided in groups) and of Properties.
   */
  function orderMenu(anchor) {
    const old = document.getElementById("orderMenu");
    if (old) {
      old.remove();
      return;
    }
    const menu = el("div", { class: "order-menu" });
    menu.id = "orderMenu";
    const close = () => {
      menu.remove();
      document.removeEventListener("mousedown", outside, true);
    };
    const outside = (e) => {
      if (!menu.contains(e.target) && e.target !== anchor && !anchor.contains(e.target)) close();
    };
    const item = (text, checked, onclick) => {
      const row = el("button", { class: "order-item" + (checked ? " on" : ""), onclick: () => { close(); onclick(); renderPalette(); render(); } }, [
        el("span", { class: "codicon codicon-" + (checked ? "check" : "blank") }),
        el("span", { text }),
      ]);
      menu.appendChild(row);
    };
    const orders = [["original", "orderOriginal"], ["ascending", "orderAscending"], ["descending", "orderDescending"]];
    menu.appendChild(el("div", { class: "order-title", text: t("palette") }));
    for (const [value, key] of orders)
      item(t(key), state.order.palette === value, () => setOrder({ palette: value }));
    item(t("paletteGroups"), state.order.paletteGroups, () => setOrder({ paletteGroups: !state.order.paletteGroups }));
    menu.appendChild(el("div", { class: "order-title", text: t("properties") }));
    for (const [value, key] of orders)
      item(t(key), state.order.properties === value, () => setOrder({ properties: value }));
    menu.addEventListener("keydown", (e) => {
      e.stopPropagation();
      const items = [...menu.querySelectorAll(".order-item")];
      const at = items.indexOf(document.activeElement);
      if (e.key === "Escape") {
        close();
        anchor.focus();
      } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        items[(at + step + items.length) % items.length].focus();
      }
    });
    $("sideHeader").appendChild(menu);
    document.addEventListener("mousedown", outside, true);
    menu.querySelector(".order-item.on, .order-item").focus();
  }

  /** True when an order of the panels is not the default one (the button ⇅ is shown on). */
  function orderChanged() {
    return state.order.palette !== "original" || state.order.properties !== "original" || !state.order.paletteGroups;
  }

  /** Sorts a copy of a list by a text, in the order chosen (original: as it is). */
  function sortedBy(list, order, textOf) {
    if (order !== "ascending" && order !== "descending") return list;
    const sign = order === "ascending" ? 1 : -1;
    return list
      .slice()
      .sort((a, b) => sign * String(textOf(a)).localeCompare(String(textOf(b)), undefined, { sensitivity: "base", numeric: true }));
  }

  /** Changes the order of a panel here and in the settings of the user (the same for every screen). */
  function setOrder(change) {
    Object.assign(state.order, change);
    vscode.postMessage({ type: "setOrder", order: change });
  }

  // ---------- actions shared by the buttons and the keyboard shortcuts ----------

  function toggleGrid() {
    state.grid = !state.grid;
    saveState();
    render();
  }

  /** Tab order mode: click the controls in order, or drag them in the Tab order panel. */
  function toggleTabOrder() {
    state.tabMode = !state.tabMode;
    state.tabNext = 0;
    state.selection = [];
    if (state.tabMode) state.sideTab = "taborder";
    else if (state.sideTab === "taborder") state.sideTab = "palette";
    render();
  }

  /** The .prg files linked to the screen, as written in the .rc (`// designer-prg:`). */
  const prgsOf = () => (mainDialog() && mainDialog().prgs) || [];

  /** The .prg chosen in the toolbar while it is still linked, or the first one. */
  function chosenPrg() {
    const list = prgsOf();
    const saved = String(state.prgChoice[mainDialog().name] || "").toLowerCase();
    return list.find((p) => p.toLowerCase() === saved) || list[0];
  }

  const openPrg = () => vscode.postMessage({ type: "openPrg", index: state.index, prg: chosenPrg() });
  /** Generates / updates the chosen .prg, or (newFile) creates another one for the screen. */
  const generatePrg = (newFile) =>
    vscode.postMessage({
      type: "prg",
      index: state.index,
      dialogVar: state.dialogVar,
      prg: newFile === true ? undefined : chosenPrg(),
      newFile: newFile === true,
    });

  /** Puts the cursor in the search of a panel (showing its tab when the panels are tabs). */
  function focusSearch(panel) {
    if (state.layout.mode === "tabs" || (panel === "palette" && state.tabMode)) {
      state.sideTab = panel;
      applyLayout();
    }
    const input = $(panel).querySelector("input");
    if (input) {
      input.focus();
      input.select();
    }
  }

  /**
   * A search box with a button that clears it; `onchange` receives the new
   * text (also "" when cleared).
   */
  function searchBox(value, placeholder, onchange) {
    const input = el("input", { placeholder, value, oninput: (e) => onchange(e.target.value) });
    const clear = el("button", {
      class: "clear",
      text: "\u00D7",
      onclick: () => {
        input.value = "";
        clear.style.visibility = "hidden";
        input.focus();
        onchange("");
      },
    });
    clear.title = t("clearSearch");
    clear.style.visibility = value ? "visible" : "hidden";
    input.addEventListener("input", () => (clear.style.visibility = input.value ? "visible" : "hidden"));
    return el("div", { class: "search" }, [input, clear]);
  }

  function setZoom(z) {
    state.zoom = Math.min(3, Math.max(0.5, z));
    saveState();
    render();
  }

  function redefine(type) {
    vscode.postMessage({
      type,
      index: state.index,
      editIndex: editIndex(),
      selection: state.selection,
      dialogVar: state.dialogVar,
    });
  }

  // ---------- canvas ----------

  function kindClass(c) {
    const cls = c.className.toLowerCase();
    const words = styleWords(c);
    if (cls === "button") {
      if (words.has("BS_GROUPBOX")) return "group";
      if (
        words.has("BS_AUTOCHECKBOX") ||
        words.has("BS_CHECKBOX") ||
        words.has("BS_3STATE") ||
        words.has("BS_AUTO3STATE")
      )
        return "check";
      if (words.has("BS_AUTORADIOBUTTON") || words.has("BS_RADIOBUTTON"))
        return "radio";
      return "button";
    }
    if (cls === "edit") return "edit";
    if (cls === "static") return "static";
    if (cls === "combobox") return "combo";
    if (cls === "listbox") return "listbox";
    if (cls === "txbrowse" || cls === "twbrowse" || cls === "tcbrowse")
      return "browse";
    if (cls === "tfolder" || cls === "tfolderex") return "folder";
    if (cls === "msctls_progress32") return "progress";
    // FiveWin controls drawn like the Windows ones they look like
    if (cls === "tbtnbmp") return "button";
    if (cls === "sysdatetimepick32") return "combo";
    if (cls === "richedit20a" || cls === "richedit" || cls === "richedit50w") return "edit";
    if (cls === "systreeview32") return "listbox";
    return "other";
  }

  // ---------- text alignment: the style of the Windows class ----------

  const TEXT_KINDS = { left: "LTEXT", center: "CTEXT", right: "RTEXT" };

  /**
   * Prefix of the alignment styles of a control, by its Windows class: Edit
   * (GET, MEMO...) ES_, Static (SAY) SS_, push Button BS_; "" when the class
   * has no text alignment. Works for the controls of any library, since the
   * REDEFINE takes the alignment from the style of the .rc.
   */
  function alignPrefix(c) {
    const cls = (c.className || "").toLowerCase();
    const kind = (c.kind || "").toUpperCase();
    if (cls === "edit" || kind === "EDITTEXT") return "ES";
    if (cls === "static" || kind in { LTEXT: 1, CTEXT: 1, RTEXT: 1 }) return "SS";
    if ((cls === "button" || kind === "PUSHBUTTON" || kind === "DEFPUSHBUTTON") && kindClass(c) === "button") return "BS";
    return "";
  }

  /** Alignment written in the style: "left", "center", "right" or "" (the default of the class). */
  function textAlignment(c) {
    const prefix = alignPrefix(c);
    if (!prefix) return "";
    const words = styleWords(c);
    for (const a of ["CENTER", "RIGHT", "LEFT"]) if (words.has(prefix + "_" + a)) return a.toLowerCase();
    return "";
  }

  function setTextAlignment(c, value) {
    const prefix = alignPrefix(c);
    // LTEXT, CTEXT and RTEXT say the alignment by themselves
    if (prefix === "SS" && (c.kind || "").toUpperCase() in { LTEXT: 1, CTEXT: 1, RTEXT: 1 }) {
      c.kind = TEXT_KINDS[value] || "LTEXT";
      return;
    }
    const words = (c.style || "")
      .split("|")
      .map((w) => w.trim())
      .filter((w) => w && !/^(ES|SS|BS)_(LEFT|CENTER|RIGHT)$/i.test(w));
    if (value) words.push(prefix + "_" + value.toUpperCase());
    c.style = words.join(" | ");
  }

  /** Draws a control at its position inside a container. */
  function drawControl(container, c, i, selection, order, fontSize) {
    const kind = kindClass(c);
    const div = el("div", { class: "ctl " + kind });
    div.dataset.index = String(i);
    div.style.left = px(c.x) + "px";
    div.style.top = py(c.y) + "px";
    div.style.width = px(c.width) + "px";
    div.style.height = py(c.height) + "px";
    div.style.fontSize = fontSize;
    const text = (c.text || "").replace(/&(.)/g, "$1");
    if (kind === "group") div.appendChild(el("span", { text }));
    else if (kind === "combo") {
      const box = el("div", { class: "box" });
      box.style.height = py(Math.min(c.height, 12)) + "px";
      div.appendChild(box);
    } else if (kind === "other") div.textContent = c.className + (text ? ": " + text : "");
    else if (kind !== "edit" && kind !== "browse" && kind !== "progress" && kind !== "folder")
      div.appendChild(document.createTextNode(text));
    // the text where the style puts it
    const alignment = textAlignment(c);
    if (alignment) {
      div.style.textAlign = alignment;
      div.style.justifyContent = { left: "flex-start", center: "center", right: "flex-end" }[alignment];
    }
    const pos = selection.indexOf(i);
    if (pos >= 0) div.classList.add(pos === 0 ? "primary" : "selected");
    div.title = `${c.id} ${c.className}${c.component ? " (" + c.component + ")" : ""}`;
    drawAttachedLabel(container, c, fontSize);
    const issues = problemsOf(c);
    if (issues.length > 0) {
      div.classList.add("problem");
      div.title += "\n" + issues.map((p) => "\u26A0 " + p.message).join("\n");
    }
    container.appendChild(div);
    if (order !== undefined) {
      const n = el("div", { class: "order", text: String(order) });
      n.style.left = px(c.x) - 6 + "px";
      n.style.top = py(c.y) - 6 + "px";
      container.appendChild(n);
    }
    return div;
  }

  /**
   * The label a component creates next to its control (`attachedLabel` of the
   * library: `LABEL "Nome"`). The same rule as attachedLabelOf in library.ts.
   */
  function attachedLabelOf(c) {
    const component = componentOf(c);
    const rule = component && component.attachedLabel;
    if (!rule || !rule.text) return undefined;
    const props = c.props || {};
    const valueOf = (clause) => {
      if (!clause) return "";
      const key = Object.keys(props).find((k) => k.toUpperCase() === clause.toUpperCase());
      return key === undefined ? "" : String(props[key]).trim();
    };
    const isTrue = (v) => /^(\.t\.|\.y\.|true)$/i.test(v);
    const text = displayValue({ name: rule.text, kind: "text" }, valueOf(rule.text)).trim();
    if (!text || isTrue(valueOf(rule.hidden))) return undefined;
    const mapped = (map, value) => {
      if (!map || !value) return undefined;
      const key = Object.keys(map).find((k) => k.toUpperCase() === value.toUpperCase());
      return key === undefined ? undefined : map[key];
    };
    const side = mapped(rule.positions, valueOf(rule.position)) || rule.defaultPosition || "top";
    const sideways = side === "left" || side === "right";
    const number = (v) => (/^\d+$/.test(v) ? Number(v) : undefined);
    const spacing = (rule.defaultSpacing || {});
    const gap = number(valueOf(rule.spacing)) ?? (sideways ? spacing.horizontal ?? 6 : spacing.vertical ?? 2);
    const align = mapped(rule.aligns, valueOf(rule.align)) || (side === "left" ? "right" : "left");
    const width = number(valueOf(rule.width));
    const mark = isTrue(valueOf(rule.required)) ? rule.requiredMark ?? " *" : "";
    return { text: text + mark, side, spacing: gap, align, width };
  }

  /**
   * Draws the attached label of a control where the component puts it at run
   * time. Its sizes are pixels of the program: at 100% a dialog unit is SX x SY
   * pixels of the drawing, so pixels are drawn times the zoom.
   */
  function drawAttachedLabel(container, c, fontSize) {
    const layout = attachedLabelOf(c);
    if (!layout) return;
    const z = state.zoom;
    const label = el("div", { class: "attached-label align-" + layout.align });
    label.appendChild(el("span", { text: layout.text }));
    label.style.fontSize = fontSize;
    label.title = layout.text;
    const left = px(c.x);
    const top = py(c.y);
    const width = px(c.width);
    const height = py(c.height);
    const gap = layout.spacing * z;
    const fixed = layout.width ? layout.width * z : undefined;
    switch (layout.side) {
      case "left":
        label.style.top = top + height / 2 + "px";
        label.style.left = left - gap - (fixed || 0) + "px";
        // without a fixed width the label ends next to the control
        label.style.transform = fixed ? "translateY(-50%)" : "translate(-100%, -50%)";
        break;
      case "right":
        label.style.top = top + height / 2 + "px";
        label.style.left = left + width + gap + "px";
        label.style.transform = "translateY(-50%)";
        break;
      case "bottom":
        label.style.top = top + height + gap + "px";
        label.style.left = left + "px";
        break;
      default:
        label.style.top = top - gap + "px";
        label.style.left = left + "px";
        label.style.transform = "translateY(-100%)";
    }
    // above and below the label is as wide as the control, so the alignment is about the control
    if (fixed) label.style.width = fixed + "px";
    else if (layout.side === "top" || layout.side === "bottom") label.style.width = width + "px";
    container.appendChild(label);
    // the size drawn, back in pixels of the program (0 where nothing is laid out)
    if (label.offsetWidth > 0) labelSizes.set(c, { w: label.offsetWidth / z, h: label.offsetHeight / z });
  }

  /**
   * Problems of a control found by the extension (same DATASET + FIELD in
   * two controls, repeated id, missing page): the screen would break when the
   * program opens it.
   */
  function problemsOf(c) {
    return (state.problems || []).filter((p) => {
      const d = state.dialogs[p.dialogIndex];
      return d && d.controls[p.controlIndex] === c;
    });
  }

  /** The problems of the selected control, at the top of the properties. */
  function renderProblems(box, c) {
    const issues = problemsOf(c);
    if (issues.length === 0) return;
    const list = el("div", { class: "problems" });
    list.appendChild(el("strong", { text: t("problems") }));
    for (const p of issues) list.appendChild(el("div", { text: "\u26A0 " + p.message }));
    box.appendChild(list);
  }

  /** Tabs of a folder and, inside it, the controls of the open tab. */
  function drawFolder(client, f, folderIndex, fontSize) {
    const prompts = promptsOf(f);
    const names = pageNamesOf(f);
    const active = Math.min(state.activeTab[tabKey(folderIndex)] || 0, Math.max(0, prompts.length - 1));
    const tabs = el("div", { class: "tabs" });
    tabs.style.left = px(f.x) + "px";
    tabs.style.top = py(f.y) + "px";
    tabs.style.width = px(f.width) + "px";
    tabs.style.height = py(TAB_H) + "px";
    prompts.forEach((prompt, n) => {
      const tab = el("div", { class: "tab" + (n === active ? " active" : ""), text: prompt.replace(/&(.)/g, "$1") });
      tab.dataset.folder = String(folderIndex);
      tab.dataset.tab = String(n);
      tab.style.fontSize = fontSize;
      tab.title = names[n] || "";
      tabs.appendChild(tab);
    });
    client.appendChild(tabs);
    const name = (names[active] || "").toLowerCase();
    const dialogIndex = state.dialogs.findIndex((d) => d.name.toLowerCase() === name);
    const size = pageSize(f);
    const page = el("div", { class: "page" });
    page.dataset.folder = String(folderIndex);
    page.dataset.tab = String(active);
    page.style.left = px(f.x + 1) + "px";
    page.style.top = py(f.y + TAB_H) + "px";
    page.style.width = px(size.width) + "px";
    page.style.height = py(size.height) + "px";
    client.appendChild(page);
    const editing = state.page && state.page.folder === folderIndex && state.page.dialogIndex === dialogIndex;
    if (editing) {
      page.classList.add("editing");
      page.id = "scope";
      page.style.backgroundSize = px(state.gridSize) + "px " + py(state.gridSize) + "px";
      if (state.grid) page.classList.add("grid");
    }
    if (dialogIndex < 0) {
      page.appendChild(el("div", { class: "hint", text: names[active] || "" }));
      return;
    }
    let order = 0;
    state.dialogs[dialogIndex].controls.forEach((c, i) => {
      if (!isVisual(c)) return;
      order++;
      const div = drawControl(
        page,
        c,
        i,
        editing ? state.selection : [],
        editing && state.tabMode ? order : undefined,
        fontSize,
      );
      div.dataset.page = String(dialogIndex);
      div.dataset.folder = String(folderIndex);
      div.dataset.tab = String(active);
    });
  }

  function renderCanvas() {
    const canvas = $("canvas");
    canvas.innerHTML = "";
    labelSizes.clear();
    const d = mainDialog();
    if (!d) {
      canvas.appendChild(el("div", { class: "hint", text: t("noDialog") }));
      return;
    }
    const dlg = el("div", { class: "dlg" });
    dlg.style.width = px(d.width) + "px";
    dlg.appendChild(
      el("div", { class: "title", text: unquote(option("CAPTION")) || d.name }),
    );
    const client = el("div", { class: "client" + (state.grid && !state.page ? " grid" : "") });
    client.id = "client";
    if (!state.page) client.classList.add("scope");
    client.style.height = py(d.height) + "px";
    client.style.backgroundSize = px(state.gridSize) + "px " + py(state.gridSize) + "px";
    const fontSize = 11 * state.zoom * 0.8 + "px";
    const mainSelection = state.page ? [] : state.selection;
    let order = 0;
    d.controls.forEach((c, i) => {
      if (!isVisual(c)) return;
      order++;
      drawControl(client, c, i, mainSelection, state.tabMode && !state.page ? order : undefined, fontSize);
      if (isFolder(c)) drawFolder(client, c, i, fontSize);
    });
    // handles and guides go to the window being edited
    const scope = state.page ? client.querySelector("#scope") || client : client;
    if (state.selection.length === 1 && !state.tabMode) {
      const c = controls()[state.selection[0]];
      if (c && isVisual(c)) addHandles(scope, c);
    }
    drawGuides(scope);
    drawMeasurements(scope);
    dlg.appendChild(client);
    const resize = el("div", { class: "resize" });
    resize.dataset.dialogResize = "1";
    dlg.appendChild(resize);
    canvas.appendChild(dlg);
    renderTray(canvas);
  }

  /** Components without a window (datasets...), under the dialog. */
  function renderTray(canvas) {
    const tray = el("div", { class: "tray" });
    tray.style.width = px(mainDialog().width) + "px";
    tray.appendChild(el("div", { class: "tray-title", text: t("nonVisual") }));
    mainDialog().controls.forEach((c, i) => {
      if (c.kind !== "NONVISUAL") return;
      const classes = "tray-item" + (!state.page && state.selection.includes(i) ? " selected" : "") + (problemsOf(c).length ? " problem" : "");
      const item = el("div", { class: classes }, [
        componentImage(componentByName(c.component)),
        el("span", { text: c.id }),
      ]);
      item.dataset.trayIndex = String(i);
      item.title = c.component || "";
      tray.appendChild(item);
    });
    canvas.appendChild(tray);
  }

  const HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];

  function addHandles(client, c) {
    const x = px(c.x);
    const y = py(c.y);
    const w = px(c.width);
    const h = py(c.height);
    const pos = {
      nw: [x, y],
      n: [x + w / 2, y],
      ne: [x + w, y],
      e: [x + w, y + h / 2],
      se: [x + w, y + h],
      s: [x + w / 2, y + h],
      sw: [x, y + h],
      w: [x, y + h / 2],
    };
    for (const name of HANDLES) {
      const hd = el("div", { class: "handle" });
      hd.dataset.handle = name;
      hd.style.left = pos[name][0] - 3 + "px";
      hd.style.top = pos[name][1] - 3 + "px";
      hd.style.cursor = name + "-resize";
      client.appendChild(hd);
    }
  }

  // ---------- alignment guides ----------

  /** Edges and centers of the other controls and of the dialog. */
  function guideTargets() {
    const d = scopeSize();
    const xs = [0, d.width, Math.round(d.width / 2)].map((v) => ({ v, a: 0, b: d.height }));
    const ys = [0, d.height, Math.round(d.height / 2)].map((v) => ({ v, a: 0, b: d.width }));
    controls().forEach((c, i) => {
      if (!isVisual(c) || state.selection.includes(i)) return;
      const r = c.x + c.width;
      const b = c.y + c.height;
      for (const v of [c.x, r, Math.round(c.x + c.width / 2)]) xs.push({ v, a: c.y, b });
      for (const v of [c.y, b, Math.round(c.y + c.height / 2)]) ys.push({ v, a: c.x, b: r });
    });
    return { xs, ys };
  }

  /** Nearest target of the given edges, within the tolerance. */
  function nearest(edges, targets, tolerance) {
    let best = null;
    for (const e of edges)
      for (const t of targets) {
        const dist = Math.abs(t.v - e);
        if (dist <= tolerance && (!best || dist < Math.abs(best.delta)))
          best = { delta: t.v - e, target: t };
      }
    return best;
  }

  /**
   * Snaps a rectangle being moved or resized to the guides; the edges listed
   * in xEdges / yEdges ("l", "r", "c" / "t", "b", "m") may move.
   * Returns the deltas to add and draws the guide lines.
   */
  function snapToGuides(rect, xEdges, yEdges) {
    const tolerance = GUIDE_PX / (SX * state.zoom);
    const { xs, ys } = guideTargets();
    const xv = { l: rect.x, r: rect.x + rect.w, c: rect.x + rect.w / 2 };
    const yv = { t: rect.y, b: rect.y + rect.h, m: rect.y + rect.h / 2 };
    const bx = nearest(xEdges.map((e) => xv[e]), xs, tolerance);
    const by = nearest(yEdges.map((e) => yv[e]), ys, tolerance / (SY / SX));
    state.guides = [];
    if (bx) {
      const x = bx.target.v;
      const y1 = Math.min(rect.y, bx.target.a);
      const y2 = Math.max(rect.y + rect.h, bx.target.b);
      state.guides.push({ vertical: true, at: x, from: y1, to: y2 });
    }
    if (by) {
      const y = by.target.v;
      const x1 = Math.min(rect.x, by.target.a);
      const x2 = Math.max(rect.x + rect.w, by.target.b);
      state.guides.push({ vertical: false, at: y, from: x1, to: x2 });
    }
    return { dx: bx ? bx.delta : null, dy: by ? by.delta : null };
  }

  function drawGuides(client) {
    for (const g of state.guides) {
      const line = el("div", { class: "guide" });
      if (g.vertical) {
        line.style.left = px(g.at) + "px";
        line.style.top = py(g.from) + "px";
        line.style.width = "1px";
        line.style.height = py(g.to - g.from) + "px";
      } else {
        line.style.top = py(g.at) + "px";
        line.style.left = px(g.from) + "px";
        line.style.height = "1px";
        line.style.width = px(g.to - g.from) + "px";
      }
      client.appendChild(line);
    }
  }

  // ---------- measurements ----------

  /**
   * Measurements: lines with the distance from the selected controls to the
   * nearest control on each side (or to the edge of the window being edited),
   * like the redlines of design tools. When they are shown is the mode of the
   * toolbar button (harbour.designer.measurements):
   * - "drag": while a control is moved or resized (the default);
   * - "selected": also while controls are selected;
   * - "alt": also while Alt is held with controls selected; with the mouse over
   *   another control, the distance between the selection and that control;
   * - "off": never.
   * The number is in pixels of the program (harbour.designer.measurementUnit
   * "pixels", the default) or in dialog units of the .rc ("dialog").
   */
  const MEASURE_MODES = ["drag", "selected", "alt", "off"];
  // size of the text of an attached label, in pixels of the program, when the
  // drawing cannot be measured: a line of the 8 point font and an average letter
  const LABEL_LINE_PX = 13;
  const LABEL_CHAR_PX = 6;

  /**
   * Box of a control in dialog units, with its attached label (LABEL of a
   * CSGET...), so a control is not put against the label of another.
   */
  function boxOf(c) {
    const box = { l: c.x, t: c.y, r: c.x + c.width, b: c.y + c.height };
    const layout = attachedLabelOf(c);
    if (!layout) return box;
    const drawn = labelSizes.get(c);
    // sizes of the label are pixels of the program: a dialog unit is SX x SY of them
    const textW = (layout.width || (drawn && drawn.w) || layout.text.length * LABEL_CHAR_PX) / SX;
    const textH = ((drawn && drawn.h) || LABEL_LINE_PX) / SY;
    const across = layout.width ? layout.width / SX : c.width;
    const middle = c.y + c.height / 2;
    switch (layout.side) {
      case "left":
        box.l = Math.min(box.l, c.x - layout.spacing / SX - textW);
        box.t = Math.min(box.t, middle - textH / 2);
        box.b = Math.max(box.b, middle + textH / 2);
        break;
      case "right":
        box.r = Math.max(box.r, c.x + c.width + layout.spacing / SX + textW);
        box.t = Math.min(box.t, middle - textH / 2);
        box.b = Math.max(box.b, middle + textH / 2);
        break;
      case "bottom":
        box.b = c.y + c.height + layout.spacing / SY + textH;
        box.r = Math.max(box.r, c.x + across);
        break;
      default:
        box.t = c.y - layout.spacing / SY - textH;
        box.r = Math.max(box.r, c.x + across);
    }
    return box;
  }

  /** One box around all the boxes given. */
  function unionOf(boxes) {
    return {
      l: Math.min(...boxes.map((b) => b.l)),
      t: Math.min(...boxes.map((b) => b.t)),
      r: Math.max(...boxes.map((b) => b.r)),
      b: Math.max(...boxes.map((b) => b.b)),
    };
  }

  const overlap = (a1, a2, b1, b2) => a1 < b2 && b1 < a2;
  const contains = (o, box) => o.l <= box.l && o.r >= box.r && o.t <= box.t && o.b >= box.b;

  /**
   * Distance from a box to what is nearest on one side: a control in the same
   * band (rows for left / right, columns for up / down), the inner edge of a
   * control around it (a group box) or the edge of the window. Returns
   * { side, d, from, to, at, target } in dialog units: the line goes from
   * `from` to `to` at `at`; target is the box reached, or null for the edge.
   */
  function gapOf(box, others, size, side) {
    const horizontal = side === "left" || side === "right";
    let best = null;
    const consider = (edge, target) => {
      const d = side === "left" || side === "up" ? (side === "left" ? box.l : box.t) - edge : edge - (side === "right" ? box.r : box.b);
      if (d < 0) return;
      if (!best || d < best.d) best = { d, edge, target };
    };
    for (const o of others) {
      if (contains(o, box)) {
        // a group box around: its inner edge is a wall
        consider({ left: o.l, right: o.r, up: o.t, down: o.b }[side], null);
        continue;
      }
      if (horizontal ? !overlap(box.t, box.b, o.t, o.b) : !overlap(box.l, box.r, o.l, o.r)) continue;
      if (side === "left" && o.r <= box.l) consider(o.r, o);
      if (side === "right" && o.l >= box.r) consider(o.l, o);
      if (side === "up" && o.b <= box.t) consider(o.b, o);
      if (side === "down" && o.t >= box.b) consider(o.t, o);
    }
    if (!best) consider({ left: 0, right: size.width, up: 0, down: size.height }[side], null);
    if (!best) return null;
    const t = best.target;
    // the line runs in the middle of the part the two boxes share
    const at = horizontal
      ? t ? (Math.max(box.t, t.t) + Math.min(box.b, t.b)) / 2 : (box.t + box.b) / 2
      : t ? (Math.max(box.l, t.l) + Math.min(box.r, t.r)) / 2 : (box.l + box.r) / 2;
    const near = { left: box.l, right: box.r, up: box.t, down: box.b }[side];
    return { side, d: Math.round(best.d * 100) / 100, from: Math.min(near, best.edge), to: Math.max(near, best.edge), at, target: t };
  }

  /**
   * Measurements around a box: the four sides, plus the equal spacings: a
   * gap the same as the next gap on that side (three controls evenly spaced),
   * or the same on both sides (centered between two controls or edges).
   */
  function measuresAround(box, others, size) {
    const lines = [];
    const sides = ["left", "right", "up", "down"].map((side) => gapOf(box, others, size, side)).filter((g) => g);
    for (const g of sides) {
      const line = { ...g, equal: false };
      lines.push(line);
      if (!g.target || g.d <= 0) continue;
      const next = gapOf(g.target, others.filter((o) => o !== g.target), size, g.side);
      if (next && next.target && next.d === g.d) {
        line.equal = true;
        lines.push({ ...next, equal: true });
      }
    }
    for (const [a, b] of [["left", "right"], ["up", "down"]]) {
      const ga = lines.find((l) => l.side === a && l.from !== undefined);
      const gb = lines.find((l) => l.side === b && l.from !== undefined);
      if (ga && gb && ga.d > 0 && ga.d === gb.d) ga.equal = gb.equal = true;
    }
    return lines;
  }

  /**
   * Measurements between the selection and another control (Alt + mouse): the
   * gaps between them, or the distances to the inner edges of a control
   * around the selection (a group box).
   */
  function measuresBetween(box, other) {
    if (contains(other, box)) {
      return [
        { side: "left", d: box.l - other.l, from: other.l, to: box.l, at: (box.t + box.b) / 2 },
        { side: "right", d: other.r - box.r, from: box.r, to: other.r, at: (box.t + box.b) / 2 },
        { side: "up", d: box.t - other.t, from: other.t, to: box.t, at: (box.l + box.r) / 2 },
        { side: "down", d: other.b - box.b, from: box.b, to: other.b, at: (box.l + box.r) / 2 },
      ];
    }
    const lines = [];
    const midY = overlap(box.t, box.b, other.t, other.b) ? (Math.max(box.t, other.t) + Math.min(box.b, other.b)) / 2 : (box.t + box.b) / 2;
    const midX = overlap(box.l, box.r, other.l, other.r) ? (Math.max(box.l, other.l) + Math.min(box.r, other.r)) / 2 : (box.l + box.r) / 2;
    if (other.r <= box.l) lines.push({ side: "left", d: box.l - other.r, from: other.r, to: box.l, at: midY });
    if (other.l >= box.r) lines.push({ side: "right", d: other.l - box.r, from: box.r, to: other.l, at: midY });
    if (other.b <= box.t) lines.push({ side: "up", d: box.t - other.b, from: other.b, to: box.t, at: midX });
    if (other.t >= box.b) lines.push({ side: "down", d: other.t - box.b, from: box.b, to: other.t, at: midX });
    return lines;
  }

  /** The text of a distance in the unit chosen: pixels of the program or dialog units. */
  function measureText(line) {
    const horizontal = line.side === "left" || line.side === "right";
    const value = state.measure.unit === "dialog" ? line.d : Math.round(line.d * (horizontal ? SX : SY));
    return String(Math.round(value * 10) / 10);
  }

  /** What to measure now, by the mode: null when nothing is shown. */
  function measurementsNow() {
    const mode = state.measure.mode;
    if (mode === "off" || state.tabMode) return null;
    const list = selectedVisual();
    if (list.length === 0) return null;
    const dragging = drag && drag.moved && (drag.mode === "move" || drag.mode === "resize");
    const showing = dragging || mode === "selected" || (mode === "alt" && state.altDown);
    if (!showing) return null;
    const box = unionOf(list.map(boxOf));
    const others = controls().filter((c) => isVisual(c) && !list.includes(c));
    const hovered = controls()[state.hover];
    if (!dragging && mode === "alt" && hovered && isVisual(hovered) && !list.includes(hovered))
      return measuresBetween(box, boxOf(hovered));
    return measuresAround(box, others.map(boxOf), scopeSize());
  }

  /** Draws the measurements in the window being edited. */
  function drawMeasurements(client) {
    const lines = measurementsNow();
    if (!lines) return;
    for (const line of lines) {
      if (line.d <= 0) continue;
      const horizontal = line.side === "left" || line.side === "right";
      const mark = el("div", { class: "measure " + (horizontal ? "h" : "v") + (line.equal ? " equal" : "") });
      const text = el("span", { class: "measure-text" + (line.equal ? " equal" : ""), text: (line.equal ? "= " : "") + measureText(line) });
      if (horizontal) {
        mark.style.left = px(line.from) + "px";
        mark.style.width = px(line.to - line.from) + "px";
        mark.style.top = py(line.at) + "px";
        text.style.left = px((line.from + line.to) / 2) + "px";
        text.style.top = py(line.at) + "px";
      } else {
        mark.style.top = py(line.from) + "px";
        mark.style.height = py(line.to - line.from) + "px";
        mark.style.left = px(line.at) + "px";
        text.style.top = py((line.from + line.to) / 2) + "px";
        text.style.left = px(line.at) + "px";
      }
      client.append(mark, text);
    }
  }

  /** Button of the toolbar: changes the mode of the measurements (also the key M). */
  function cycleMeasureMode() {
    const next = MEASURE_MODES[(MEASURE_MODES.indexOf(state.measure.mode) + 1) % MEASURE_MODES.length];
    setMeasure({ mode: next });
  }

  /** Button of the toolbar: pixels of the program or dialog units of the .rc. */
  function toggleMeasureUnit() {
    setMeasure({ unit: state.measure.unit === "dialog" ? "pixels" : "dialog" });
  }

  /** Changes the measurements here and in the settings of the user (the same for every screen). */
  function setMeasure(change) {
    Object.assign(state.measure, change);
    vscode.postMessage({ type: "setMeasurements", measurements: change });
    render();
  }

  /** The two buttons of the measurements in the toolbar. */
  function measureButtons() {
    const mode = state.measure.mode;
    const modeKey = "measure" + mode.charAt(0).toUpperCase() + mode.slice(1);
    const modeButton = el("button", { class: mode !== "off" ? "on measure-mode" : "measure-mode", onclick: cycleMeasureMode }, [
      el("span", { class: "codicon codicon-whitespace" }),
      el("span", { class: "measure-mode-text", text: t(modeKey) }),
    ]);
    modeButton.title = t("measurements") + ": " + t(modeKey) + " (M)";
    const unitButton = el("button", { class: "measure-unit", onclick: toggleMeasureUnit, text: state.measure.unit === "dialog" ? "DLU" : "px" });
    unitButton.title = t("measureUnit") + ": " + t(state.measure.unit === "dialog" ? "measureUnitDialog" : "measureUnitPixels");
    return [modeButton, unitButton];
  }

  /**
   * Mouse over the drawing without dragging: keeps the control under it (for
   * Alt + mouse) and redraws when the measurements between controls change.
   */
  function trackHover(e) {
    const ctl = e.target && e.target.closest ? e.target.closest(".ctl") : null;
    // only the controls of the window being edited
    const samePage = ctl && (state.page ? Number(ctl.dataset.page) === state.page.dialogIndex : ctl.dataset.page === undefined);
    const hover = samePage ? Number(ctl.dataset.index) : -1;
    const alt = !!e.altKey;
    if (hover === state.hover && alt === state.altDown) return;
    state.hover = hover;
    const altChanged = alt !== state.altDown;
    state.altDown = alt;
    if (state.measure.mode === "alt" && (state.altDown || altChanged)) renderCanvas();
  }

  /** Alt pressed or let go: in the "alt" mode the measurements come and go. */
  function altKey(e, down) {
    if (e.key !== "Alt") return;
    // the menu bar of VS Code must not take the focus when Alt is let go
    if (state.measure.mode === "alt") e.preventDefault();
    if (state.altDown === down) return;
    state.altDown = down;
    if (state.measure.mode === "alt") renderCanvas();
  }

  // ---------- mouse ----------

  let drag = null;

  function clientPoint(e) {
    // coordinates in the window being edited (the page of a folder or the dialog)
    const client = (state.page && document.getElementById("scope")) || $("client");
    const r = client.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) / (SX * state.zoom),
      y: (e.clientY - r.top) / (SY * state.zoom),
    };
  }

  $("canvas").addEventListener("pointerdown", (e) => {
    if (!dialog() || e.button !== 0) return;
    $("canvasArea").focus();
    const target = e.target;
    const start = { x: e.clientX, y: e.clientY };
    if (target.closest(".tab")) {
      const tab = target.closest(".tab");
      openPage(Number(tab.dataset.folder), Number(tab.dataset.tab));
      render();
      return;
    }
    if (target.dataset.dialogResize) {
      state.page = null;
      state.selection = [];
      const d = dialog();
      drag = { mode: "dialog", start, orig: { w: d.width, h: d.height } };
    } else if (target.dataset.handle) {
      const c = controls()[state.selection[0]];
      drag = {
        mode: "resize",
        handle: target.dataset.handle,
        start,
        orig: { x: c.x, y: c.y, w: c.width, h: c.height },
      };
    } else if (target.closest(".tray-item")) {
      if (state.page) {
        state.page = null;
        state.selection = [];
      }
      const i = Number(target.closest(".tray-item").dataset.trayIndex);
      if (e.shiftKey || e.ctrlKey) {
        const pos = state.selection.indexOf(i);
        if (pos >= 0) state.selection.splice(pos, 1);
        else state.selection.push(i);
      } else state.selection = [i];
      render();
      return;
    } else {
      const ctl = target.closest(".ctl");
      if (ctl) {
        // a control of a page enters that page; a control of the dialog leaves it
        if (ctl.dataset.page !== undefined) {
          if (!state.page || state.page.dialogIndex !== Number(ctl.dataset.page))
            openPage(Number(ctl.dataset.folder), Number(ctl.dataset.tab));
        } else if (state.page) {
          state.page = null;
          state.selection = [];
        }
        const i = Number(ctl.dataset.index);
        if (state.tabMode) {
          setTabOrder(i);
          return;
        }
        if (e.shiftKey || e.ctrlKey) {
          const pos = state.selection.indexOf(i);
          if (pos >= 0) state.selection.splice(pos, 1);
          else state.selection.push(i);
        } else if (!state.selection.includes(i)) state.selection = [i];
        else {
          // clicked control becomes the reference for the alignment
          state.selection = [i, ...state.selection.filter((s) => s !== i)];
        }
        drag = {
          mode: "move",
          start,
          clicked: e.shiftKey || e.ctrlKey ? undefined : i,
          orig: selectedVisual().map((c) => ({ c, x: c.x, y: c.y })),
        };
      } else if (target.closest(".page") || target.closest("#client")) {
        const pageDiv = target.closest(".page");
        if (pageDiv) {
          const folderIndex = Number(pageDiv.dataset.folder);
          const n = Number(pageDiv.dataset.tab);
          if (!state.page || state.page.folder !== folderIndex || state.page.n !== n) {
            openPage(folderIndex, n);
            render();
          }
        } else if (state.page) {
          state.page = null;
          state.selection = [];
          render();
        }
        const p = clientPoint(e);
        if (!e.shiftKey) state.selection = [];
        drag = { mode: "band", start, origin: p, keep: [...state.selection] };
      } else {
        state.selection = [];
      }
    }
    drag && (drag.moved = false);
    $("canvas").setPointerCapture(e.pointerId);
    render();
  });

  $("canvas").addEventListener("pointermove", (e) => {
    if (!drag) {
      trackHover(e);
      return;
    }
    const dx = (e.clientX - drag.start.x) / (SX * state.zoom);
    const dy = (e.clientY - drag.start.y) / (SY * state.zoom);
    if (Math.abs(dx) + Math.abs(dy) > 0.5) drag.moved = true;
    const free = e.altKey;
    const s = (v) => (free ? Math.round(v) : snap(v));
    if (drag.mode === "move") {
      const first = drag.orig[0];
      let nx = s(first.x + dx) - first.x;
      let ny = s(first.y + dy) - first.y;
      state.guides = [];
      if (!free) {
        const left = Math.min(...drag.orig.map((o) => o.x)) + dx;
        const top = Math.min(...drag.orig.map((o) => o.y)) + dy;
        const right = Math.max(...drag.orig.map((o) => o.x + o.c.width)) + dx;
        const bottom = Math.max(...drag.orig.map((o) => o.y + o.c.height)) + dy;
        const g = snapToGuides(
          { x: left, y: top, w: right - left, h: bottom - top },
          ["l", "r", "c"],
          ["t", "b", "m"],
        );
        if (g.dx !== null) nx = Math.round(dx + g.dx);
        if (g.dy !== null) ny = Math.round(dy + g.dy);
      }
      for (const o of drag.orig) {
        o.c.x = Math.max(0, o.x + nx);
        o.c.y = Math.max(0, o.y + ny);
      }
      renderCanvas();
      // dropped on another window (a tab or the dialog), the controls go to it
      const moving = drag.orig.map((o) => o.c);
      const here = state.page ? { folder: state.page.folder, n: state.page.n } : null;
      const target = moving.some(isFolder) ? here : scopeAt(e, moving);
      drag.target = sameScope(target, here) ? undefined : target;
      if (drag.target !== undefined) {
        const box = drag.target ? document.querySelector(`.page[data-folder="${drag.target.folder}"]`) : $("client");
        if (box) box.classList.add("drop-target");
      }
    } else if (drag.mode === "resize") {
      const c = controls()[state.selection[0]];
      const o = drag.orig;
      const h = drag.handle;
      let x = o.x;
      let y = o.y;
      let w = o.w;
      let hh = o.h;
      if (h.includes("e")) w = s(o.x + o.w + dx) - o.x;
      if (h.includes("s")) hh = s(o.y + o.h + dy) - o.y;
      if (h.includes("w")) {
        x = s(o.x + dx);
        w = o.w + (o.x - x);
      }
      if (h.includes("n")) {
        y = s(o.y + dy);
        hh = o.h + (o.y - y);
      }
      state.guides = [];
      if (!free) {
        const g = snapToGuides(
          { x, y, w, h: hh },
          [h.includes("w") ? "l" : null, h.includes("e") ? "r" : null].filter((v) => v),
          [h.includes("n") ? "t" : null, h.includes("s") ? "b" : null].filter((v) => v),
        );
        if (g.dx !== null) {
          if (h.includes("w")) {
            x += g.dx;
            w -= g.dx;
          } else w += g.dx;
        }
        if (g.dy !== null) {
          if (h.includes("n")) {
            y += g.dy;
            hh -= g.dy;
          } else hh += g.dy;
        }
      }
      c.x = Math.round(x);
      c.y = Math.round(y);
      c.width = Math.max(4, Math.round(w));
      c.height = Math.max(4, Math.round(hh));
      renderCanvas();
    } else if (drag.mode === "dialog") {
      const d = dialog();
      d.width = Math.max(40, s(drag.orig.w + dx));
      d.height = Math.max(30, s(drag.orig.h + dy));
      renderCanvas();
    } else if (drag.mode === "band") {
      const p = clientPoint(e);
      const left = Math.min(p.x, drag.origin.x);
      const top = Math.min(p.y, drag.origin.y);
      const right = Math.max(p.x, drag.origin.x);
      const bottom = Math.max(p.y, drag.origin.y);
      const inside = [];
      controls().forEach((c, i) => {
        if (!isVisual(c)) return;
        if (c.x < right && c.x + c.width > left && c.y < bottom && c.y + c.height > top)
          inside.push(i);
      });
      state.selection = [...new Set([...drag.keep, ...inside])];
      renderCanvas();
      const band = el("div", { class: "band" });
      band.style.left = px(left) + "px";
      band.style.top = py(top) + "px";
      band.style.width = px(right - left) + "px";
      band.style.height = py(bottom - top) + "px";
      $("client").appendChild(band);
    }
  });

  $("canvas").addEventListener("pointerup", () => {
    if (!drag) return;
    const changed = drag.moved && drag.mode !== "band";
    state.guides = [];
    if (drag.mode === "move" && drag.moved && drag.target !== undefined && moveSelectionTo(drag.target)) {
      drag = null;
      render();
      return;
    }
    // a click without moving keeps only the clicked control selected
    if (drag.mode === "move" && !drag.moved && drag.clicked !== undefined)
      state.selection = [drag.clicked];
    drag = null;
    if (changed) commit();
    render();
  });

  function setTabOrder(i) {
    const list = controls();
    const control = list[i];
    list.splice(i, 1);
    let count = 0;
    let insertAt = list.length;
    for (let k = 0; k < list.length; k++) {
      if (!isVisual(list[k])) continue;
      if (count === state.tabNext) {
        insertAt = k;
        break;
      }
      count++;
    }
    list.splice(insertAt, 0, control);
    state.tabNext++;
    commit();
    render();
  }

  // ---------- drop from the palette ----------

  $("canvas").addEventListener("dragover", (e) => {
    if (dialog()) e.preventDefault();
  });
  $("canvas").addEventListener("drop", (e) => {
    e.preventDefault();
    const name = e.dataTransfer.getData("text/plain");
    const found = components().find((x) => x.c.name === name);
    if (!found || !$("client")) return;
    if (found.c.dialog) return;
    if (found.c.nonVisual) {
      state.page = null;
      return addControl(found.c, 0, 0);
    }
    // dropped on the page of a folder: the control goes to that page
    const pageDiv = e.target && e.target.closest ? e.target.closest(".page") : null;
    if (pageDiv) {
      openPage(Number(pageDiv.dataset.folder), Number(pageDiv.dataset.tab));
      if (!state.page) return render();
    } else state.page = null;
    render();
    const p = clientPoint(e);
    addControl(found.c, p.x, p.y);
  });

  // ---------- keyboard ----------

  $("canvasArea").addEventListener("keydown", (e) => {
    if (!dialog()) return;
    const list = selectedVisual();
    // arrows move, Ctrl+arrows resize; with Shift the step is the grid
    const step = e.shiftKey ? state.gridSize : 1;
    const arrows = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    if (arrows[e.key] && list.length > 0) {
      const [ax, ay] = arrows[e.key];
      for (const c of list) {
        if (e.ctrlKey || e.metaKey) {
          c.width = Math.max(4, c.width + ax * step);
          c.height = Math.max(4, c.height + ay * step);
        } else {
          c.x = Math.max(0, c.x + ax * step);
          c.y = Math.max(0, c.y + ay * step);
        }
      }
      e.preventDefault();
      commit();
      render();
    } else if (e.key === "Tab") {
      // Tab / Shift+Tab select the next / previous control in tab order
      const order = controls()
        .map((c, i) => (isVisual(c) ? i : -1))
        .filter((i) => i >= 0);
      e.preventDefault();
      if (order.length === 0) return;
      const pos = order.indexOf(state.selection[0]);
      const next =
        pos < 0
          ? e.shiftKey
            ? order.length - 1
            : 0
          : (pos + (e.shiftKey ? -1 : 1) + order.length) % order.length;
      state.selection = [order[next]];
      render();
      const div = document.querySelector(`.ctl[data-index="${order[next]}"]`);
      if (div) div.scrollIntoView({ block: "nearest", inline: "nearest" });
    } else if (e.key === "Delete") {
      deleteSelection();
    } else if (e.key === "Escape") {
      if (state.selection.length === 0 && state.page) state.page = null;
      state.selection = [];
      state.tabMode = false;
      render();
    } else if (e.ctrlKey && e.key.toLowerCase() === "a") {
      state.selection = controls()
        .map((c, i) => (isVisual(c) ? i : -1))
        .filter((i) => i >= 0);
      e.preventDefault();
      render();
    } else if (e.ctrlKey && (e.key.toLowerCase() === "c" || e.key.toLowerCase() === "x")) {
      e.preventDefault();
      copySelection(e.key.toLowerCase() === "x");
    } else if (e.ctrlKey && e.key.toLowerCase() === "v") {
      e.preventDefault();
      const clip = state.clipboard;
      if (!clip || !clip.controls) return;
      pasteControls(clip.controls, clip.cut);
      // the next paste of the same controls is a copy
      clip.cut = false;
    } else if (e.ctrlKey && e.key.toLowerCase() === "d") {
      e.preventDefault();
      const o = scopeOrigin();
      pasteControls(
        selected().map((c) => (isVisual(c) ? { ...c, x: c.x + o.x, y: c.y + o.y } : c)),
        false,
      );
    }
  });

  // ---------- palette ----------

  function renderPalette() {
    const box = $("palette");
    box.innerHTML = "";
    box.appendChild(el("h3", { text: t("palette") }));
    box.appendChild(
      searchBox(state.filter, t("search") + " (C)", (text) => {
        state.filter = text;
        renderPalette();
        const s = $("palette").querySelector("input");
        s.focus();
        s.setSelectionRange(s.value.length, s.value.length);
      }),
    );
    const filter = state.filter.toLowerCase();
    // the groups of the palette in the order of the libraries; one list when not divided
    const groups = {};
    for (const lib of state.libraries) {
      for (const c of lib.components) {
        if (c.dialog) continue;
        const label = c.label || c.name;
        if (filter && !label.toLowerCase().includes(filter) && !c.name.toLowerCase().includes(filter))
          continue;
        const g = state.order.paletteGroups ? c.group || lib.name : "";
        (groups[g] = groups[g] || []).push(c);
      }
    }
    for (const g in groups) {
      if (g) box.appendChild(el("div", { class: "group", text: g }));
      for (const c of sortedBy(groups[g], state.order.palette, (x) => x.label || x.name)) {
        const item = el(
          "div",
          {
            class: "item",
            draggable: "true",
            title: `${c.name} — ${c.className}${c.redefine ? "\n" + c.redefine : ""}`,
            ondragstart: (e) => e.dataTransfer.setData("text/plain", c.name),
            ondblclick: () => dialog() && addControl(c, 8, 8),
          },
          [componentImage(c), el("span", { text: c.label || c.name })],
        );
        box.appendChild(item);
      }
    }
    box.appendChild(
      el("button", { text: t("libraries"), onclick: () => vscode.postMessage({ type: "openSettings" }) }),
    );
  }

  // ---------- properties ----------

  function prop(label, value, onchange, opts) {
    opts = opts || {};
    let input;
    if (opts.options) {
      input = el("select", { onchange: (e) => onchange(e.target.value) });
      for (const o of opts.options) {
        const option = el("option", { value: o.value, text: o.label });
        if (o.value === value) option.selected = true;
        input.appendChild(option);
      }
    } else if (opts.multiline) {
      input = el("textarea", { rows: String(opts.rows || 3) });
      input.value = value;
      if (opts.readonly) input.readOnly = true;
      else input.addEventListener("change", (e) => onchange(e.target.value));
    } else {
      input = el("input", { value: value == null ? "" : String(value) });
      if (opts.placeholder) input.placeholder = opts.placeholder;
      if (opts.readonly) input.readOnly = true;
      else input.addEventListener("change", (e) => onchange(e.target.value));
    }
    return el("div", { class: "prop" }, [el("label", { text: label }), input]);
  }

  function numberSetter(apply) {
    return (v) => {
      const n = parseInt(v, 10);
      if (isNaN(n)) return;
      apply(n);
      commit();
      render();
    };
  }

  function renderProperties() {
    const box = $("properties");
    box.innerHTML = "";
    box.appendChild(el("h3", { text: t("properties") }));
    const search = searchBox(state.propFilter, t("search") + " (P)", (text) => {
      state.propFilter = text;
      applyPropFilter();
    });
    search.classList.add("prop-search");
    box.appendChild(search);
    const d = dialog();
    if (!d) return;
    const list = selected();
    const set = (apply) => (v) => {
      apply(v);
      commit();
      render();
    };
    if (list.length === 0 && state.page) {
      const folder = mainDialog().controls[state.page.folder];
      box.append(
        prop(t("page"), (promptsOf(folder)[state.page.n] || "").replace(/&/g, ""), null, { readonly: true }),
        prop(t("name"), d.name, null, { readonly: true }),
        el("div", { class: "hint", text: t("pageHint") }),
      );
      renderTabs(box, folder, componentOf(folder));
      return;
    }
    if (list.length === 0) {
      const dialogComponents = components().filter((x) => x.c.dialog).map((x) => x.c);
      const automatic = dialogComponents.find((c) => c.default);
      const effective =
        d.component === "DIALOG"
          ? undefined
          : d.component
            ? componentByName(d.component)
            : automatic;
      const options = [
        { value: "", label: t("automatic") + " (" + (automatic ? automatic.name : "DIALOG") + ")" },
        { value: "DIALOG", label: "DIALOG (FiveWin)" },
      ].concat(dialogComponents.map((c) => ({ value: c.name, label: c.label || c.name })));
      box.append(
        prop(t("screenComponent"), d.component || "", set((v) => {
          d.component = v || undefined;
        }), { options }),
        prop(t("name"), d.name, null, { readonly: true }),
        prop(t("caption"), unquote(option("CAPTION")), set((v) => setOption("CAPTION", '"' + v.replace(/"/g, '""') + '"'))),
        prop(t("left"), d.x, numberSetter((n) => (d.x = n))),
        prop(t("top"), d.y, numberSetter((n) => (d.y = n))),
        prop(t("width"), d.width, numberSetter((n) => (d.width = n))),
        prop(t("height"), d.height, numberSetter((n) => (d.height = n))),
        prop(t("font"), option("FONT"), set((v) => setOption("FONT", v))),
        prop(t("style"), option("STYLE"), set((v) => setOption("STYLE", v)), { multiline: true }),
      );
      if (effective) renderClauses(box, d, effective);
      return;
    }
    if (list.length > 1) {
      box.appendChild(el("div", { class: "hint", text: t("selectedControls") + ": " + list.length }));
      for (const [key, field] of [["left", "x"], ["top", "y"], ["width", "width"], ["height", "height"]])
        box.appendChild(prop(t(key), "", numberSetter((n) => list.forEach((c) => (c[field] = n)))));
      box.appendChild(el("button", { text: t("delete"), onclick: deleteSelection }));
      return;
    }
    const c = list[0];
    if (c.kind === "NONVISUAL") return renderNonVisual(box, c);
    renderProblems(box, c);
    const component = componentOf(c);
    const leader = component && component.parts ? partsOf(c)[0] : c;
    const options = [{ value: "", label: t("none") }].concat(
      components().map((x) => ({ value: x.c.name, label: `${x.c.label || x.c.name} (${x.lib.name})` })),
    );
    box.append(
      prop(t("component"), c.component || "", set((v) => {
        c.component = v || undefined;
        const found = components().find((x) => x.c.name === v);
        if (found) {
          c.className = found.c.className;
          if (found.c.style) c.style = found.c.style;
          if (c.kind !== "CONTROL") c.kind = "CONTROL";
        }
      }), { options }),
      prop(t("text"), c.text, set((v) => (c.text = v))),
      prop(t("id"), c.id, set((v) => (c.id = v.trim() || c.id))),
      prop(t("className"), c.className, set((v) => {
        c.className = v;
        c.kind = "CONTROL";
      })),
      ...(alignPrefix(c)
        ? [prop(t("textAlign"), textAlignment(c), set((v) => setTextAlignment(c, v)), {
            options: [
              { value: "", label: t("textAlignDefault") },
              { value: "left", label: t("textAlignLeft") },
              { value: "center", label: t("textAlignCenter") },
              { value: "right", label: t("textAlignRight") },
            ],
          })]
        : []),
      prop(t("style"), c.style, set((v) => (c.style = v)), { multiline: true }),
      prop(t("exStyle"), c.exStyle, set((v) => (c.exStyle = v))),
      prop(t("left"), c.x, numberSetter((n) => (c.x = n))),
      prop(t("top"), c.y, numberSetter((n) => (c.y = n))),
      prop(t("width"), c.width, numberSetter((n) => (c.width = n))),
      prop(t("height"), c.height, numberSetter((n) => (c.height = n))),
      prop(t("variable"), controlVarName(leader, component), set((v) => setControlVar(leader, component, v)), {
        placeholder: component && component.varOptional ? t("noVariable") + " (" + variableName(leader, component) + ")" : variableName(leader, component),
      }),
      prop(t("redefine"), redefineLine(c), null, { readonly: true, multiline: true, rows: 3 }),
      el("button", { text: t("delete"), onclick: deleteSelection }),
    );
    if (leader !== c) {
      const part = (component.parts || [])[Number(c.props._part) - 1];
      box.appendChild(el("div", { class: "hint", text: (part && (part.label || part.name)) || "" }));
    }
    if (isFolder(c)) renderTabs(box, c, component);
    renderClauses(box, leader, component);
  }

  // ---------- tabs of a folder ----------

  /** Clause of the folder that holds a list: the first of `keys` it uses, or the first key. */
  const listKey = (folder, keys) => keys.find((k) => folder.props && folder.props[k] !== undefined) || keys[0];

  /**
   * Writes a list clause of a folder (tabs, pages). A clause of kind
   * textList / textArray is kept without quotes (the code gets them); any
   * other kind is written as code, with quotes.
   */
  function writeList(folder, component, key, items) {
    const p = ((component && component.properties) || []).find((x) => x.name.toUpperCase() === key);
    const textKind = p && (p.kind === "textList" || p.kind === "textArray");
    folder.props = folder.props || {};
    folder.props[key] =
      textKind && !items.some((i) => i.includes(",")) ? items.join(", ") : items.map(textLiteral).join(", ");
  }

  /** Text of a new tab, in the style of the others: `&3-Tab 3` when they are `&1-...`, `Tab 3` otherwise. */
  function newTabText(prompts) {
    const n = prompts.length + 1;
    const numbered = prompts.length > 0 && prompts.every((p) => /^&?\d+\s*-/.test(p));
    return (numbered ? "&" + n + "-" : "") + t("newTab") + " " + n;
  }

  /** Tabs of a folder: rename, open the page, add a tab, remove a tab. */
  function renderTabs(box, folder, component) {
    const folderIndex = mainDialog().controls.indexOf(folder);
    if (folderIndex < 0) return;
    const promptKey = listKey(folder, ["PROMPT", "PROMPTS", "ITEMS"]);
    const pagesKey = ["DIALOGS", "DIALOG", "PAGES"].find((k) => folder.props && folder.props[k] !== undefined);
    const prompts = promptsOf(folder);
    box.appendChild(el("h3", { text: t("tabs") }));
    prompts.forEach((text, i) => {
      const input = el("input", { value: text });
      input.title = t("tabTextHint");
      input.addEventListener("change", (e) => {
        const v = e.target.value.trim();
        if (!v) return render();
        const list = prompts.slice();
        list[i] = v;
        writeList(folder, component, promptKey, list);
        commit();
        render();
      });
      const open = el("button", { text: "\u270E", onclick: () => { openPage(folderIndex, i); render(); } });
      open.title = t("editPage");
      const remove = el("button", { text: "\u00D7", onclick: () => {
        // the tab goes, the folder stays: still selected, with the panel where it was
        state.page = null;
        state.selection = [folderIndex];
        state.keepAfterModel = { dialog: mainDialog().name, control: folderIndex, scroll: $("properties").scrollTop };
        vscode.postMessage({ type: "removeTab", dialogIndex: state.index, control: folderIndex, tab: i });
      } });
      remove.title = t("removeTab");
      remove.disabled = prompts.length <= 1;
      box.appendChild(el("div", { class: "tab-row" }, [el("span", { text: String(i + 1) }), input, open, remove]));
    });
    box.appendChild(el("button", { text: t("addTab"), onclick: () => {
      const list = prompts.concat(newTabText(prompts));
      writeList(folder, component, promptKey, list);
      if (pagesKey) {
        // the pages are listed by name: the new one gets the next free name
        const pages = listValues(folder.props[pagesKey]);
        let name = mainDialog().name + String.fromCharCode(65 + pages.length);
        for (let k = 2; state.dialogs.some((d) => d.name.toLowerCase() === name.toLowerCase()) || pages.includes(name); k++)
          name = mainDialog().name + String.fromCharCode(65 + pages.length) + k;
        writeList(folder, component, pagesKey, pages.concat(name));
      }
      commit();
      ensurePages(folder);
      render();
    } }));
  }

  function renderNonVisual(box, c) {
    const component = componentByName(c.component);
    // the problems of the component (a required clause empty), as for the controls
    renderProblems(box, c);
    box.append(
      prop(t("component"), c.component || "", null, { readonly: true }),
      prop(t("name"), c.id, (v) => {
        v = v.trim();
        if (!/^[A-Za-z_]\w*$/.test(v)) return render();
        // the clauses that named the old name follow the new one
        for (const x of controls())
          for (const key of Object.keys(x.props || {}))
            if (x.props[key] === c.id) x.props[key] = v;
        c.id = v;
        commit();
        render();
      }),
      ...(component && component.createIn === "function"
        ? [prop(t("functionName"), functionNameOf(c, component), null, { readonly: true })]
        : []),
      prop(t("define"), nonVisualFunction(c), null, { readonly: true, multiline: true, rows: 8 }),
      el("button", { text: t("delete"), onclick: deleteSelection }),
    );
    renderClauses(box, c, component);
  }

  /**
   * Values suggested for a clause: its `values`, and what the
   * `clauseSuggestions` of the library of the component say (the non-visual
   * components of the tray, or values of clauses of one of them). Also for
   * a component of the tray (the DATASET of a search), which is not offered
   * to itself.
   */
  function suggestions(c, p, component) {
    const own = p.values || [];
    const found = components().find((x) => x.c === component);
    const rules = (found && found.lib.clauseSuggestions) || {};
    const rule = rules[p.name] || rules[p.name.toUpperCase()];
    if (!rule) return own;
    // the tray belongs to the dialog, also when a page of a folder is being edited
    const trayItems = mainDialog().controls.filter((x) => x.kind === "NONVISUAL" && x !== c);
    if (rule.nonVisual) return trayItems.map((x) => x.id).concat(own);
    if (rule.from && c.props && c.props[rule.from]) {
      const item = trayItems.find((x) => x.id === c.props[rule.from]);
      if (item && item.props) {
        const values = [];
        for (const key of rule.values || [])
          for (const v of listValues(item.props[key])) values.push(v);
        return values.concat(own);
      }
    }
    return own;
  }

  /** The REDEFINE clauses of the component (TYPE, DATASET, VALID...). */
  function renderClauses(box, c, component) {
    // the fixed fields stay at the top; only the clauses follow the order chosen
    const list = sortedBy((component && component.properties) || [], state.order.properties, (p) => p.name);
    if (list.length === 0) return;
    box.appendChild(el("h3", { text: t("clauses") }));
    const setValue = (name, value) => {
      c.props = c.props || {};
      if (value === "" || value === false) delete c.props[name];
      else c.props[name] = String(value);
      if (Object.keys(c.props).length === 0) delete c.props;
      commit();
      // new tabs need their pages in the .rc
      if (isFolder(c) && /^(PROMPTS?|ITEMS|DIALOGS?|PAGES)$/.test(name)) ensurePages(c);
      render();
    };
    for (const p of list) {
      const stored = (c.props && c.props[p.name]) || "";
      const value = isTextKind(p) ? displayValue(p, stored) : stored;
      let input;
      if (p.kind === "flag") {
        input = el("input", { type: "checkbox" });
        input.checked = value === "true" || value === ".T.";
        input.addEventListener("change", (e) => setValue(p.name, e.target.checked ? "true" : ""));
      } else if (p.kind === "choice") {
        input = el("select", { onchange: (e) => setValue(p.name, e.target.value) });
        for (const v of [""].concat(p.values || [])) {
          const o = el("option", { value: v, text: v || t("none") });
          if (v === value) o.selected = true;
          input.appendChild(o);
        }
      } else if (p.kind === "list" && p.ordered) {
        input = orderedListEditor(listValues(stored), suggestions(c, p, component), (items) => setValue(p.name, items.join(", ")));
      } else if (p.kind === "logical") {
        input = el("select", { onchange: (e) => setValue(p.name, e.target.value) });
        for (const v of ["", ".T.", ".F."]) {
          const o = el("option", { value: v, text: v || t("none") });
          if (v === value) o.selected = true;
          input.appendChild(o);
        }
      } else {
        // a field that suggests the known values but accepts any text
        input = el("input", { value });
        if (isTextKind(p)) input.placeholder = t(p.kind === "text" ? "textHint" : "textListHint");
        const values = suggestions(c, p, component);
        if (values.length) {
          const listId = "values-" + p.name.replace(/\W/g, "_");
          input.setAttribute("list", listId);
          const datalist = el("datalist", {});
          datalist.id = listId;
          for (const v of values) datalist.appendChild(el("option", { value: v }));
          box.appendChild(datalist);
        }
        input.addEventListener("change", (e) => setValue(p.name, e.target.value.trim()));
      }
      const label = el("label", { text: p.name + (requiredNow(p, c.props) ? " *" : "") });
      const type = typeLabel(p);
      if (type) label.appendChild(el("span", { class: "type", text: type }));
      const tips = [p.description, isTextKind(p) ? t("textTip") : ""].filter((x) => x);
      if (tips.length) label.title = tips.join("\n");
      box.appendChild(el("div", { class: "prop" }, [label, input]));
    }
  }

  /**
   * Hides the rows of the properties panel whose name does not have the text
   * of the search (properties, clauses and tabs); the titles of the sections
   * without a visible row are hidden too.
   */
  function applyPropFilter() {
    const box = $("properties");
    const filter = state.propFilter.trim().toLowerCase();
    let title = null;
    let titleHasRows = false;
    const closeTitle = () => {
      if (title) title.style.display = !filter || titleHasRows ? "" : "none";
    };
    for (const child of Array.from(box.children)) {
      if (child.tagName === "H3" && child !== box.firstElementChild) {
        closeTitle();
        title = child;
        titleHasRows = false;
        continue;
      }
      const isRow = child.classList.contains("prop") || child.classList.contains("tab-row");
      if (!isRow) continue;
      const label = child.classList.contains("prop") ? child.firstElementChild : child.querySelector("input");
      const text = ((label && (label.value || label.textContent)) || "").toLowerCase();
      const show = !filter || text.includes(filter);
      child.style.display = show ? "" : "none";
      if (show) titleHasRows = true;
    }
    closeTitle();
  }

  /** Buttons of the side panels: move them to the other side, stacked or in tabs. */
  function renderSideHeader() {
    let header = document.getElementById("sideHeader");
    if (!header) {
      header = el("div", {});
      header.id = "sideHeader";
      $("side").insertBefore(header, $("side").firstChild);
    }
    header.innerHTML = "";
    const tabs = state.layout.mode === "tabs";
    const sideTabs = [["palette", t("palette")], ["properties", t("properties")]];
    if (state.tabMode) sideTabs.push(["taborder", t("tabOrder")]);
    if (tabs)
      for (const [key, text] of sideTabs) {
        const tab = el("button", { text, onclick: () => { state.sideTab = key; applyLayout(); } });
        tab.className = "side-tab" + (state.sideTab === key ? " on" : "");
        header.appendChild(tab);
      }
    header.appendChild(el("span", { class: "fill" }));
    const setLayout = (layout) => vscode.postMessage({ type: "setLayout", layout });
    const moveTo = state.layout.side === "right" ? "left" : "right";
    const move = el("button", { text: moveTo === "left" ? "\u21E4" : "\u21E5", onclick: () => setLayout({ side: moveTo }) });
    move.title = t(moveTo === "left" ? "panelsLeft" : "panelsRight");
    const mode = el("button", { text: tabs ? "\u2630" : "\u2750", onclick: () => setLayout({ mode: tabs ? "stacked" : "tabs" }) });
    mode.title = t(tabs ? "panelsStacked" : "panelsTabs");
    const sort = el("button", { text: "\u21C5", onclick: () => orderMenu(sort) });
    sort.title = t("order");
    if (orderChanged()) sort.className = "on";
    header.append(sort, move, mode);
  }

  /** Puts the side panels on their side, stacked or as tabs. */
  function applyLayout() {
    document.body.classList.toggle("side-left", state.layout.side === "left");
    const tabs = state.layout.mode === "tabs";
    if (!state.tabMode && state.sideTab === "taborder") state.sideTab = "palette";
    // in tab order mode the Tab order panel takes the place of Components
    const shown = (panel) =>
      tabs
        ? state.sideTab === panel
        : panel === "properties" || (panel === "taborder") === state.tabMode;
    $("palette").style.display = shown("palette") ? "" : "none";
    $("properties").style.display = shown("properties") ? "" : "none";
    tabOrderBox().style.display = shown("taborder") ? "" : "none";
    renderSideHeader();
  }

  /** The Tab order panel of the side (created the first time). */
  function tabOrderBox() {
    let box = document.getElementById("taborder");
    if (!box) {
      box = el("div", {});
      box.id = "taborder";
      $("side").insertBefore(box, $("properties"));
    }
    return box;
  }

  /**
   * Moves the control `from` (index in the controls of the dialog or page)
   * to the place of the control `to` in the tab order: before it when it
   * goes up, after it when it goes down.
   */
  function moveInTabOrder(from, to) {
    if (from === to) return;
    const list = controls();
    const moved = list[from];
    const target = list[to];
    list.splice(from, 1);
    list.splice(list.indexOf(target) + (to > from ? 1 : 0), 0, moved);
    state.selection = [list.indexOf(moved)];
    commit();
    render();
  }

  /** List of the controls in tab order: drag to change it, or use the arrows. */
  function renderTabOrder() {
    const box = tabOrderBox();
    box.innerHTML = "";
    if (!state.tabMode) return;
    box.appendChild(el("h3", { text: t("tabOrder") }));
    box.appendChild(el("div", { class: "hint", text: t("tabOrderListHint") }));
    const list = controls();
    const order = list.map((c, i) => (isVisual(c) ? i : -1)).filter((i) => i >= 0);
    order.forEach((i, n) => {
      const c = list[i];
      const text = (c.text || "").replace(/&(.)/g, "$1");
      const name = c.component || c.className;
      const label = el("span", { class: "label", text: `${name} ${text || c.id}` });
      label.title = `ID ${c.id}`;
      const up = el("button", { text: "\u2191", onclick: () => n > 0 && moveInTabOrder(i, order[n - 1]) });
      const down = el("button", { text: "\u2193", onclick: () => n < order.length - 1 && moveInTabOrder(i, order[n + 1]) });
      up.title = t("moveUp");
      down.title = t("moveDown");
      up.disabled = n === 0;
      down.disabled = n === order.length - 1;
      const row = el("div", { class: "order-row" + (state.selection.includes(i) ? " selected" : "") }, [
        el("span", { class: "n", text: String(n + 1) }),
        label,
        up,
        down,
      ]);
      row.draggable = true;
      row.addEventListener("dragstart", (e) => {
        state.draggingTab = i;
        if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
      });
      row.addEventListener("dragover", (e) => {
        if (state.draggingTab === undefined) return;
        e.preventDefault();
        row.classList.add("drop");
      });
      row.addEventListener("dragleave", () => row.classList.remove("drop"));
      row.addEventListener("drop", (e) => {
        e.preventDefault();
        const from = state.draggingTab;
        state.draggingTab = undefined;
        if (from !== undefined) moveInTabOrder(from, i);
      });
      row.addEventListener("dragend", () => (state.draggingTab = undefined));
      row.addEventListener("click", (e) => {
        if (e.target.tagName === "BUTTON") return;
        state.selection = [i];
        render();
      });
      box.appendChild(row);
    });
  }

  // ---------- focus of the properties panel ----------
  // The panel is built again on every change (and again when the extension
  // sends the model back), so the field being edited would be lost: the
  // focus is kept on the same field (Enter), moved to the next one (Tab), and
  // a value being typed and not saved yet is kept.

  /** Fields of the properties panel that take the focus, in order. */
  function propertyFields() {
    const box = $("properties");
    if (!box || !box.querySelectorAll) return [];
    return Array.from(box.querySelectorAll("input, select, textarea, button")).filter(
      (f) => !f.disabled && f.offsetParent !== null,
    );
  }

  /** What tells a field apart when the panel is built again: its row and kind. */
  function fieldKey(f) {
    const row = f.closest(".prop, .tab-row, .search");
    const label = row && row.querySelector("label");
    return (label ? label.textContent : row ? row.className : "") + "|" + f.tagName + "|" + (f.type || "");
  }

  /** The focused field of the panel, before it is built again. */
  function captureFocus() {
    if (state.focusAfterRender !== undefined) {
      // Tab: the field after (or before) the one that was left
      const saved = { index: state.focusAfterRender, moved: true };
      state.focusAfterRender = undefined;
      return saved;
    }
    const active = document.activeElement;
    const box = $("properties");
    if (!active || !box || !box.contains(active)) return undefined;
    const typing = active.dataset && active.dataset.dirty === "1";
    return {
      index: propertyFields().indexOf(active),
      key: fieldKey(active),
      value: typing ? active.value : undefined,
      start: active.selectionStart,
      end: active.selectionEnd,
    };
  }

  /** Gives the focus back to the field after the panel was built again. */
  function restoreFocus(saved) {
    if (!saved || saved.index < 0) return;
    const fields = propertyFields();
    if (fields.length === 0) return;
    let field = fields[Math.min(saved.index, fields.length - 1)];
    // the same row when the panel changed around it
    if (saved.key && fieldKey(field) !== saved.key) field = fields.find((f) => fieldKey(f) === saved.key) || field;
    field.focus();
    if (saved.moved) {
      if (typeof field.select === "function" && field.tagName !== "BUTTON") field.select();
      return;
    }
    if (saved.value !== undefined && "value" in field) {
      field.value = saved.value;
      field.dataset.dirty = "1";
    }
    if (saved.start != null && typeof field.setSelectionRange === "function") {
      try {
        field.setSelectionRange(saved.start, saved.end);
      } catch (_e) {
        // fields without a text selection (number, checkbox)
      }
    }
  }

  // a value typed and not saved yet (no "change" so far)
  document.addEventListener("input", (e) => {
    if (e.target && e.target.dataset && $("properties").contains(e.target)) e.target.dataset.dirty = "1";
  });
  document.addEventListener(
    "change",
    (e) => {
      if (e.target && e.target.dataset) delete e.target.dataset.dirty;
    },
    true,
  );

  /**
   * Tab / Shift+Tab in a field of the panel: saves the value and goes to the
   * next / previous field, which is found again after the panel is rebuilt.
   */
  function tabInProperties(e) {
    const fields = propertyFields();
    const from = fields.indexOf(e.target);
    const to = from + (e.shiftKey ? -1 : 1);
    if (from < 0 || to < 0 || to >= fields.length) return;
    e.preventDefault();
    state.focusAfterRender = to;
    // leaving the field saves its value ("change"), which builds the panel again
    e.target.blur();
    if (state.focusAfterRender === undefined) return;
    // nothing changed: the panel is the same
    state.focusAfterRender = undefined;
    fields[to].focus();
    if (typeof fields[to].select === "function" && fields[to].tagName !== "BUTTON") fields[to].select();
  }

  function render() {
    const focus = captureFocus();
    // in tabs, selecting a control opens its properties
    const selectionKey = state.selection.join(",") + "|" + (state.page ? state.page.dialogIndex : "");
    if (state.layout.mode === "tabs" && selectionKey !== state.lastSelection && state.selection.length > 0)
      state.sideTab = "properties";
    state.lastSelection = selectionKey;
    renderToolbar();
    renderCanvas();
    renderProperties();
    applyPropFilter();
    renderTabOrder();
    applyLayout();
    restoreFocus(focus);
  }

  window.addEventListener("message", (e) => {
    const m = e.data;
    if (m.type === "prgLinked") {
      // the .prg just generated becomes the chosen one of its screen
      state.prgChoice[m.dialog] = m.prg;
      saveState();
      renderToolbar();
      return;
    }
    if (m.type === "removeTabCancelled") {
      // the tab stays: the folder is still selected, nothing to wait for
      state.keepAfterModel = undefined;
      render();
      return;
    }
    if (m.type !== "model") return;
    state.dialogs = m.dialogs;
    state.problems = m.problems || [];
    state.libraries = m.libraries;
    state.strings = m.strings;
    if (m.layout) state.layout = m.layout;
    if (m.idGroups) state.idGroups = m.idGroups;
    if (m.idNumbering) state.idNumbering = m.idNumbering;
    if (m.order) state.order = m.order;
    if (m.measurements) state.measure = m.measurements;
    state.fileName = m.fileName;
    state.universalImage = m.universalImage;
    // after removing a tab: the same screen and folder, found again by name
    // (removing a page may move the screen in the list)
    const keep = state.keepAfterModel;
    state.keepAfterModel = undefined;
    if (keep) {
      const kept = state.dialogs.findIndex((d) => d.name.toLowerCase() === keep.dialog.toLowerCase());
      if (kept >= 0) {
        state.index = kept;
        state.page = null;
        state.selection = [keep.control];
      }
    }
    if (state.index >= state.dialogs.length) state.index = 0;
    state.selection = state.selection.filter(
      (i) => controls()[i] && controls()[i].kind !== "COMMENT",
    );
    if (!drag) {
      renderPalette();
      render();
      if (keep) $("properties").scrollTop = keep.scroll;
    }
  });

  // ---------- keyboard shortcuts of the designer ----------
  // Keys VS Code does not use in an editor of this kind: F7 / Shift+F7, and
  // single letters while the focus is not in a field.
  document.addEventListener("keydown", (e) => {
    if (!dialog()) return;
    const tag = (e.target && e.target.tagName) || "";
    const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (e.key === "F7" && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      if (e.shiftKey) generatePrg();
      else openPrg();
      return;
    }
    if (typing) {
      if (e.key === "Tab" && !e.ctrlKey && !e.altKey && $("properties").contains(e.target)) {
        tabInProperties(e);
        return;
      }
      // Esc leaves the field, back to the drawing
      if (e.key === "Escape") {
        e.target.blur();
        $("canvasArea").focus();
      }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const actions = {
      t: toggleTabOrder,
      g: toggleGrid,
      m: cycleMeasureMode,
      c: () => focusSearch("palette"),
      p: () => focusSearch("properties"),
      "+": () => setZoom(state.zoom + 0.25),
      "=": () => setZoom(state.zoom + 0.25),
      "-": () => setZoom(state.zoom - 0.25),
      0: () => setZoom(1),
    };
    const action = actions[e.key.toLowerCase()];
    if (!action) return;
    e.preventDefault();
    action();
  });

  // Alt with the "alt" mode of the measurements: shows them while held
  document.addEventListener("keydown", (e) => altKey(e, true));
  document.addEventListener("keyup", (e) => altKey(e, false));
  window.addEventListener("blur", () => {
    if (!state.altDown) return;
    state.altDown = false;
    if (state.measure.mode === "alt") renderCanvas();
  });

  vscode.postMessage({ type: "ready", dialogVar: state.dialogVar });
})();
