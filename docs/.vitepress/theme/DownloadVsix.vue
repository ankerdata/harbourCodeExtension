<script setup lang="ts">
// Button that downloads the .vsix packaged by the documentation workflow
// (docs.yml writes it to docs/public/downloads/ before building the site).
import { computed } from "vue";
import { useData, withBase } from "vitepress";
import { data } from "../version.data";

const { lang } = useData();

const texts: Record<string, { button: string; note: string }> = {
  en: { button: "Download version {version} (.vsix)", note: "Built from the {branch} branch, the same code this site describes." },
  pt: { button: "Baixar a versão {version} (.vsix)", note: "Gerada da branch {branch}, o mesmo código que este site descreve." },
  es: { button: "Descargar la versión {version} (.vsix)", note: "Generada desde la rama {branch}, el mismo código que describe este sitio." },
  it: { button: "Scarica la versione {version} (.vsix)", note: "Generata dal branch {branch}, lo stesso codice descritto da questo sito." },
};

const text = computed(() => texts[lang.value.slice(0, 2).toLowerCase()] || texts.en);
const fill = (template: string) => template.replace("{version}", data.version).replace("{branch}", data.branch);
const href = withBase("/downloads/harbour-extension.vsix");
const fileName = computed(() => `harbour-extension-${data.version}.vsix`);
</script>

<template>
  <div class="download-vsix">
    <a class="download-vsix-button" :href="href" :download="fileName" target="_self">{{ fill(text.button) }}</a>
    <p class="download-vsix-note">{{ fill(text.note) }}</p>
  </div>
</template>

<style scoped>
.download-vsix {
  margin: 12px 0 4px;
}
.download-vsix-button {
  display: inline-block;
  padding: 8px 18px;
  border-radius: 20px;
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text) !important;
  font-weight: 600;
  text-decoration: none !important;
}
.download-vsix-button:hover {
  background: var(--vp-button-brand-hover-bg);
}
.download-vsix-note {
  margin: 6px 0 0 !important;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
</style>
