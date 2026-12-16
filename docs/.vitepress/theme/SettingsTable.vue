<script setup lang="ts">
import { computed } from "vue";
import { data } from "../settings.data";

// Table of every setting of the extension, in the language of the page.
const props = defineProps<{ lang?: string }>();
const titles: Record<string, Record<string, string>> = {
  en: { setting: "Setting", default: "Default", description: "What it does", values: "Values", none: "(none)" },
  "pt-br": { setting: "Configuração", default: "Padrão", description: "O que faz", values: "Valores", none: "(nenhum)" },
  es: { setting: "Configuración", default: "Predeterminado", description: "Qué hace", values: "Valores", none: "(ninguno)" },
  it: { setting: "Impostazione", default: "Predefinito", description: "Cosa fa", values: "Valori", none: "(nessuno)" },
};
const lang = computed(() => props.lang ?? "en");
const groups = computed(() => data[lang.value] ?? data.en);
const t = computed(() => titles[lang.value] ?? titles.en);
</script>

<template>
  <div v-for="group in groups" :key="group.prefix">
    <h3 :id="group.prefix">
      <code>{{ group.prefix }}{{ group.prefix === "harbour" ? "" : ".*" }}</code>
    </h3>
    <table>
      <thead>
        <tr>
          <th>{{ t.setting }}</th>
          <th>{{ t.default }}</th>
          <th>{{ t.description }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="s in group.settings" :key="s.key">
          <td :id="s.key"><code>{{ s.key }}</code></td>
          <td>
            <code v-if="s.default && s.default !== 'null'">{{ s.default }}</code>
            <span v-else>{{ t.none }}</span>
          </td>
          <td>
            <span v-html="s.description" />
            <ul v-if="s.values.length">
              <li v-for="v in s.values" :key="v.value">
                <code>{{ v.value }}</code><span v-if="v.description">: </span><span v-html="v.description" />
              </li>
            </ul>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
