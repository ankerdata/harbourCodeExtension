import {
  idGroupIndex,
  idNumbering,
  nextControlId,
  normalizeIdGroups,
} from "../src/designer/idGroups";

const groups = normalizeIdGroups([
  { name: "01 Input", start: 101, components: ["EXGET", "GET", "CHECKBOX"], classes: ["Edit", "ComboBox"] },
  { name: "02 Lists", follows: "01 Input", components: ["XBROWSE"] },
  { name: "03 Static", start: 1001, components: ["GROUP", "EXFOLDER"] },
  { name: "04 Buttons", start: 501, components: ["EXBTNBMP"], classes: ["Button"] },
  { name: "05 Labels", start: 4001, classes: ["Static"] },
]);

describe("normalizeIdGroups", () => {
  it("resolves the sequence of a group that follows another", () => {
    expect(groups[1]).toMatchObject({ sequence: 0, start: 101 });
    expect(groups[2]).toMatchObject({ sequence: 2, start: 1001 });
  });

  it("lower-cases components and classes", () => {
    expect(groups[0].components).toEqual(["exget", "get", "checkbox"]);
    expect(groups[0].classes).toEqual(["edit", "combobox"]);
  });

  it("skips entries without a name and repeated names", () => {
    const list = normalizeIdGroups([{ start: 5 }, null, "x", { name: "A" }, { name: "a", start: 9 }]);
    expect(list.map((g) => g.name)).toEqual(["A"]);
  });

  it("uses 101 for a missing or invalid start", () => {
    expect(normalizeIdGroups([{ name: "A" }, { name: "B", start: -3 }, { name: "C", start: 2.5 }]).map((g) => g.start)).toEqual([
      101, 101, 101,
    ]);
  });

  it("ignores a follows that names no group or goes round in a circle", () => {
    const list = normalizeIdGroups([
      { name: "A", start: 10, follows: "B" },
      { name: "B", start: 20, follows: "A" },
      { name: "C", start: 30, follows: "nobody" },
    ]);
    expect(list.map((g) => [g.sequence, g.start])).toEqual([
      [0, 10],
      [1, 20],
      [2, 30],
    ]);
  });

  it("follows a chain to its first group", () => {
    const list = normalizeIdGroups([
      { name: "A", start: 7 },
      { name: "B", follows: "A" },
      { name: "C", follows: "b" },
    ]);
    expect(list[2]).toMatchObject({ sequence: 0, start: 7 });
  });

  it("treats a value that is not a list as no groups", () => {
    expect(normalizeIdGroups(undefined)).toEqual([]);
    expect(normalizeIdGroups({ name: "A" })).toEqual([]);
  });
});

describe("idNumbering", () => {
  it("is screen unless window is chosen", () => {
    expect(idNumbering("window")).toBe("window");
    expect(idNumbering("screen")).toBe("screen");
    expect(idNumbering(undefined)).toBe("screen");
    expect(idNumbering("other")).toBe("screen");
  });
});

describe("idGroupIndex", () => {
  it("prefers the idGroup of the library component", () => {
    expect(idGroupIndex(groups, { component: "EXGET", idGroup: "04 buttons", className: "Edit" })).toBe(3);
  });

  it("then the component listed by name, then the window class", () => {
    expect(idGroupIndex(groups, { component: "GROUP", className: "Button" })).toBe(2);
    expect(idGroupIndex(groups, { component: "BUTTON", className: "Button" })).toBe(3);
    expect(idGroupIndex(groups, { className: "Static" })).toBe(4);
  });

  it("falls back to the first group, and to -1 without groups", () => {
    expect(idGroupIndex(groups, { component: "MYCOMPONENT", className: "MyClass" })).toBe(0);
    expect(idGroupIndex([], { className: "Edit" })).toBe(-1);
  });

  it("ignores an idGroup that names no group", () => {
    expect(idGroupIndex(groups, { component: "EXGET", idGroup: "nope" })).toBe(0);
  });
});

describe("nextControlId", () => {
  const get = (id: string) => ({ id, component: "EXGET", className: "Edit" });
  const button = (id: string) => ({ id, component: "EXBTNBMP", className: "Button" });

  it("starts each group at its own start", () => {
    expect(nextControlId(groups, { component: "EXGET", className: "Edit" }, [])).toBe("101");
    expect(nextControlId(groups, { component: "EXBTNBMP", className: "Button" }, [])).toBe("501");
    expect(nextControlId(groups, { component: "GROUP", className: "Button" }, [])).toBe("1001");
    expect(nextControlId(groups, { className: "Static" }, [])).toBe("4001");
  });

  it("continues after the highest id of the group, whatever the others", () => {
    const scope = [get("101"), get("129"), button("501"), button("510"), { id: "1001", component: "GROUP", className: "Button" }];
    expect(nextControlId(groups, { component: "EXGET", className: "Edit" }, scope)).toBe("130");
    expect(nextControlId(groups, { component: "EXBTNBMP", className: "Button" }, scope)).toBe("511");
    expect(nextControlId(groups, { component: "EXFOLDER", className: "TFolderex" }, scope)).toBe("1002");
  });

  it("shares the sequence of the group it follows", () => {
    const scope = [get("101"), get("102")];
    expect(nextControlId(groups, { component: "XBROWSE", className: "TxBrowse" }, scope)).toBe("103");
    expect(nextControlId(groups, { component: "EXGET", className: "Edit" }, [...scope, { id: "103", component: "XBROWSE" }])).toBe("104");
  });

  it("skips an id used by another group", () => {
    const scope = [get("500"), button("501"), button("502")];
    expect(nextControlId(groups, { component: "EXGET", className: "Edit" }, scope)).toBe("503");
  });

  it("does not count ids that are not plain numbers", () => {
    expect(nextControlId(groups, { component: "EXGET", className: "Edit" }, [get("IDOK"), get("-1"), get("0105")])).toBe("101");
  });

  it("keeps the first rule without groups: labels from 4001, the rest from 101", () => {
    expect(nextControlId([], { className: "Static" }, [{ id: "4003", className: "Static" }])).toBe("4004");
    expect(nextControlId([], { className: "Edit" }, [get("150"), { id: "4003", className: "Static" }])).toBe("151");
  });
});

describe("the default of harbour.designer.idGroups", () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const pkg = require("../package.json");
  const configuration = [].concat(pkg.contributes.configuration);
  const setting = configuration
    .map((c: { properties: Record<string, { default?: unknown }> }) => c.properties["harbour.designer.idGroups"])
    .find((s: unknown) => s !== undefined);

  it("is read whole, with the starts agreed", () => {
    const list = normalizeIdGroups(setting.default);
    expect(list.length).toBe(setting.default.length);
    expect(list.map((g) => [g.name, g.start])).toEqual([
      ["01 Input fields", 101],
      ["02 Lists and grids", 101],
      ["03 Static and containers", 1001],
      ["04 Buttons", 501],
      ["05 Labels", 4001],
    ]);
    expect(list[1].sequence).toBe(0);
  });

  it("puts the built-in components in their groups", () => {
    const list = normalizeIdGroups(setting.default);
    const groupOf = (component: string, className: string) => list[idGroupIndex(list, { component, className })].name;
    expect(groupOf("GET", "Edit")).toBe("01 Input fields");
    expect(groupOf("CHECKBOX", "Button")).toBe("01 Input fields");
    expect(groupOf("GROUP", "Button")).toBe("03 Static and containers");
    expect(groupOf("BUTTON", "Button")).toBe("04 Buttons");
    expect(groupOf("SAY", "Static")).toBe("05 Labels");
    expect(groupOf("XBROWSE", "TxBrowse")).toBe("02 Lists and grids");
  });
});
