import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import SettingsTable from "./SettingsTable.vue";
import DownloadVsix from "./DownloadVsix.vue";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("SettingsTable", SettingsTable);
    app.component("DownloadVsix", DownloadVsix);
  },
} satisfies Theme;
