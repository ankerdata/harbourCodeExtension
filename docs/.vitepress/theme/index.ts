import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import SettingsTable from "./SettingsTable.vue";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("SettingsTable", SettingsTable);
  },
} satisfies Theme;
