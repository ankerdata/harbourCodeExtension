# Compilando con tareas

Una **tarea** hace que VS Code compile tu código, y los errores del compilador van al panel
**Problemas**, con un clic hasta la línea.

## Crea una tarea

1. Abre la paleta de comandos (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>) y ejecuta
   **Tasks: Configure Task**.
2. Elige una de las tareas Harbour, o escríbela en `.vscode/tasks.json`:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "type": "HBMK2",
      "input": "${file}",
      "debugSymbols": true,
      "label": "Compilar con hbmk2",
      "group": { "kind": "build", "isDefault": true }
    }
  ]
}
```

3. Ejecútala con <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd>.

[![Tasks: Configure Task lista las tareas Harbour y HBMK2 de la extensión](/images/tasks-configure.png)](/images/tasks-configure.png)

## Los dos tipos de tarea

**`Harbour`** llama al compilador Harbour sobre un archivo.

| Opción | Qué es |
| :----- | :----- |
| `input` | El archivo que compilar (predeterminado: el archivo abierto, `${file}`) |
| `output` | `portable` (un `.hrb`) o `C code` |
| `c-type` | Con salida en C: `compact`, `normal`, `verbose` o `real C Code` |

**`HBMK2`** llama a `hbmk2`, la herramienta de construcción de Harbour, que compila y enlaza un ejecutable.

| Opción | Qué es |
| :----- | :----- |
| `input` | El archivo o el proyecto `.hbp` que construir |
| `output` | El nombre del ejecutable |
| `debugSymbols` | `true` añade lo que necesita el [depurador](./debugger) |
| `platform`, `compiler` | Plataforma de destino y compilador C, cuando no son los predeterminados |
| `extraArgs` | Otros argumentos para hbmk2 |
| `setupBatch` | Un batch o script de shell que prepara el entorno de hbmk2 antes de ejecutarlo |
