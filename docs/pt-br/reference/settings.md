# Configurações

As configurações mudam em **Arquivo → Preferências → Configurações** (<kbd>Ctrl</kbd>+<kbd>,</kbd>):
pesquise `harbour` para ver todas. Escolha a aba **Workspace** para as configurações de um projeto
(gravadas em `.vscode/settings.json` e compartilhadas com o time) e a aba **Usuário** para as suas.

## Um settings.json para um projeto

```json
{
  "harbour.compilerExecutable": "C:\\harbour\\bin\\harbour.exe",
  "harbour.extraIncludePaths": ["C:\\harbour\\include"],
  "harbour.warningLevel": 2,
  "[harbour]": {
    "editor.formatOnSave": true
  }
}
```

## Todas as configurações

Esta lista é gerada a partir do código da extensão (`client/package.json`), então sempre corresponde à versão instalada. As páginas do guia explicam cada recurso com exemplos: [Conferindo o código](../guide/validation), [Formatando o código](../guide/formatting).

<SettingsTable lang="pt-br" />
