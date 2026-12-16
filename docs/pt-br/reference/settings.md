# Configurações

As configurações mudam em **Arquivo → Preferências → Configurações** (<kbd>Ctrl</kbd>+<kbd>,</kbd>):
pesquise `harbour` para ver todas. Escolha a aba **Workspace** para as configurações de um projeto
(gravadas em `.vscode/settings.json` e compartilhadas com o time) e a aba **Usuário** para as suas.

## Conferência do código

| Configuração | Padrão | O que faz |
| :----------- | :----- | :-------- |
| `harbour.validating` | `true` | Confere cada arquivo Harbour com o compilador quando ele é aberto ou salvo. Veja [Conferindo o código](../guide/validation). |
| `harbour.compilerExecutable` | `harbour` | O compilador Harbour: o nome dele, quando está no `PATH`, ou o caminho completo. |
| `harbour.extraIncludePaths` | (nenhum) | Pastas onde estão os arquivos de `#include`, uma por item. |
| `harbour.warningLevel` | `1` | Nível de aviso da conferência, de `0` a `3`. |
| `harbour.extraOptions` | `""` | Outras opções para o compilador, separadas por espaço. |

## Editor e leitura do código

| Configuração | Padrão | O que faz |
| :----------- | :----- | :-------- |
| `harbour.decorator` | `true` | Destaca as outras palavras de um bloco (`IF` / `ELSE` / `ENDIF`...) quando o cursor está numa delas. |
| `harbour.workspaceDepth` | `0` | Quantos níveis de subpastas do workspace o servidor de linguagem lê procurando fontes. |

## Formatação

Veja [Formatando o código](../guide/formatting) para o que cada uma faz. Elas também são escolhidas
na página do **Harbour: setup code style**.

| Configuração | Padrão | Valores |
| :----------- | :----- | :------ |
| `harbour.formatter.indent.funcBody` | `true` | `true`, `false` |
| `harbour.formatter.indent.variables` | `true` | `true`, `false` |
| `harbour.formatter.indent.logical` | `true` | `true`, `false` |
| `harbour.formatter.indent.cycle` | `true` | `true`, `false` |
| `harbour.formatter.indent.switch` | `true` | `true`, `false` |
| `harbour.formatter.indent.case` | `true` | `true`, `false` |
| `harbour.formatter.replace.not` | `use !` | `ignore`, `use .not.`, `use !` |
| `harbour.formatter.replace.asterisk` | `use //` | `ignore`, `use //`, `use *`, `use &&` |
| `harbour.formatter.replace.amp` | `use //` | `ignore`, `use //`, `use &&` |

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
