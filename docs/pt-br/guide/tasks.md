# Compilando com tarefas

Uma **tarefa** faz o VS Code compilar o código para você, e os erros do compilador vão para o painel
**Problemas**, com um clique até a linha.

## Crie uma tarefa

1. Abra a Paleta de Comandos (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>) e rode
   **Tasks: Configure Task**.
2. Escolha uma das tarefas Harbour, ou escreva-a em `.vscode/tasks.json`:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "type": "HBMK2",
      "input": "${file}",
      "debugSymbols": true,
      "label": "Compilar com o hbmk2",
      "group": { "kind": "build", "isDefault": true }
    }
  ]
}
```

3. Rode com <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd>.

[![Tasks: Configure Task lista as tarefas Harbour e HBMK2 da extensão](/images/tasks-configure.png)](/images/tasks-configure.png)

## Os dois tipos de tarefa

**`Harbour`** chama o compilador Harbour num arquivo.

| Opção | O que é |
| :---- | :------ |
| `input` | O arquivo a compilar (padrão: o arquivo aberto, `${file}`) |
| `output` | `portable` (um `.hrb`) ou `C code` |
| `c-type` | Com saída em C: `compact`, `normal`, `verbose` ou `real C Code` |

**`HBMK2`** chama o `hbmk2`, a ferramenta de build do Harbour, que compila e linka um executável.

| Opção | O que é |
| :---- | :------ |
| `input` | O arquivo ou o projeto `.hbp` a compilar |
| `output` | O nome do executável |
| `debugSymbols` | `true` acrescenta o que o [depurador](./debugger) precisa |
| `platform`, `compiler` | Plataforma de destino e compilador C, quando não são os padrões |
| `extraArgs` | Outros argumentos para o hbmk2 |
| `setupBatch` | Um batch ou script de shell que prepara o ambiente do hbmk2 antes de rodar |
