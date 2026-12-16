# Conferindo o código (validação)

## Por quê

Um erro achado enquanto você escreve custa segundos; o mesmo erro achado com o programa rodando custa
muito mais. A extensão pede ao compilador Harbour que confira cada arquivo quando você o abre e
quando salva, e mostra os erros e avisos direto nas linhas.

## Como funciona

1. Você abre ou salva um `.prg`.
2. A extensão roda o compilador nesse arquivo só para conferir (`harbour -s`: nenhum `.c` ou `.obj`
   é gravado), com o nível de aviso e as pastas de include das suas configurações.
3. Cada mensagem do compilador vira um sublinhado na linha dela e um item no painel **Problemas**
   (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>). Erros em vermelho, avisos em amarelo. Uma variável
   que nunca é usada aparece apagada.

## Configure

| Configuração | O que colocar |
| :----------- | :------------ |
| `harbour.validating` | `true` (padrão) confere os arquivos; `false` desliga a conferência. |
| `harbour.compilerExecutable` | O compilador: `harbour` quando está no `PATH`, ou o caminho completo (`C:\harbour\bin\harbour.exe`). |
| `harbour.extraIncludePaths` | As pastas dos seus `.ch`, um item por pasta (`C:\fwh\include`). Sem elas, as linhas `#include` dão erro *Cannot open ...*. |
| `harbour.warningLevel` | De `0` (sem avisos) a `3` (todos os avisos); padrão `1`. Os níveis `2` e `3` avisam de variáveis declaradas e nunca usadas. |
| `harbour.extraOptions` | Outras opções para o compilador, separadas por espaço (`-DDEBUG -ge1`). |

Coloque-as nas configurações do **Workspace**, para o time inteiro conferir o código do mesmo jeito.
Um `.vscode/settings.json` pode ficar assim:

```json
{
  "harbour.compilerExecutable": "C:\\harbour\\bin\\harbour.exe",
  "harbour.extraIncludePaths": ["C:\\harbour\\include", "C:\\fwh\\include"],
  "harbour.warningLevel": 2
}
```

## Quando não funciona

- **Nenhum sublinhado**: confira se `harbour.validating` está ligado e se o compilador roda: abra um
  terminal (<kbd>Ctrl</kbd>+<kbd>'</kbd>) e digite o caminho de `harbour.compilerExecutable` seguido
  de `-build`. Se o terminal não o encontrar, corrija o caminho na configuração.
- **"Cannot open include file"**: acrescente a pasta desse `.ch` em `harbour.extraIncludePaths`.
- **Avisos demais em código antigo**: baixe o `harbour.warningLevel`.
