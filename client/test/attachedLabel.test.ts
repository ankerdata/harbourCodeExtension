import { attachedLabelOf, DesignerComponent } from "../src/designer/library";
import { RcControl } from "../src/designer/rcModel";

const exget: DesignerComponent = {
  name: "EXGET",
  className: "Edit",
  attachedLabel: {
    text: "LABEL",
    position: "LABEL_POSITION",
    spacing: "LABEL_SPACING",
    align: "LABEL_ALIGN",
    width: "LABEL_WIDTH",
    hidden: "HIDE_LABEL",
    required: "REQUIRED",
    positions: {
      GET_LABEL_POSITION_TOP: "top",
      GET_LABEL_POSITION_LEFT: "left",
      GET_LABEL_POSITION_RIGHT: "right",
      GET_LABEL_POSITION_BOTTOM: "bottom",
    },
    aligns: { GET_LABEL_ALIGN_LEFT: "left", GET_LABEL_ALIGN_CENTER: "center", GET_LABEL_ALIGN_RIGHT: "right" },
  },
};

const control = (props: Record<string, string>): RcControl => ({
  kind: "CONTROL",
  text: "",
  id: "101",
  className: "Edit",
  style: "",
  exStyle: "",
  x: 10,
  y: 20,
  width: 80,
  height: 12,
  component: "EXGET",
  props,
});

describe("attached label of a control", () => {
  test("no rule, no text or hidden: no label", () => {
    expect(attachedLabelOf(control({ LABEL: "Nome" }), { ...exget, attachedLabel: undefined })).toBeUndefined();
    expect(attachedLabelOf(control({}), exget)).toBeUndefined();
    expect(attachedLabelOf(control({ LABEL: "Nome", HIDE_LABEL: "true" }), exget)).toBeUndefined();
  });

  test("defaults: above, 2 px, aligned left; text with or without quotes", () => {
    expect(attachedLabelOf(control({ LABEL: "Nome" }), exget)).toEqual({ text: "Nome", side: "top", spacing: 2, align: "left" });
    expect(attachedLabelOf(control({ LABEL: "'Nome'" }), exget)?.text).toBe("Nome");
  });

  test("at the left: 6 px and aligned right by default, any case of the value", () => {
    expect(attachedLabelOf(control({ LABEL: "CPF:", LABEL_POSITION: "get_label_position_left" }), exget)).toEqual({
      text: "CPF:",
      side: "left",
      spacing: 6,
      align: "right",
    });
  });

  test("the label alignment is its own clause, with a fixed width", () => {
    const layout = attachedLabelOf(
      control({
        LABEL: "Cidade:",
        LABEL_POSITION: "GET_LABEL_POSITION_LEFT",
        LABEL_ALIGN: "GET_LABEL_ALIGN_LEFT",
        LABEL_WIDTH: "90",
        LABEL_SPACING: "10",
      }),
      exget,
    );
    expect(layout).toEqual({ text: "Cidade:", side: "left", spacing: 10, align: "left", width: 90 });
  });

  test("required fields get the mark", () => {
    expect(attachedLabelOf(control({ LABEL: "Razão social", REQUIRED: ".T." }), exget)?.text).toBe("Razão social *");
    expect(attachedLabelOf(control({ LABEL: "Razão social", REQUIRED: ".F." }), exget)?.text).toBe("Razão social");
  });

  test("an unknown position or a code value falls back to the default", () => {
    expect(attachedLabelOf(control({ LABEL: "X", LABEL_POSITION: "nPosicao", LABEL_SPACING: "nDist" }), exget)).toEqual({
      text: "X",
      side: "top",
      spacing: 2,
      align: "left",
    });
  });
});
