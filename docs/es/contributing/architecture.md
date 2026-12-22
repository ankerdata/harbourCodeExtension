# Arquitectura

El repositorio tiene dos paquetes npm y algunas carpetas a su alrededor.

```
client/   la extensión de VS Code: arranca el servidor de lenguaje, validación, formateador,
          adaptador del depurador, tareas, decorador, páginas de configuración
server/   el servidor de lenguaje: lee los fuentes Harbour y responde al editor
test/     fuentes Harbour usados por las pruebas y el módulo del depurador (dbg_lib.prg)
scripts/  la compilación (esbuild) y la instalación de los dos paquetes
docs/     este sitio (VitePress)
```

## Cliente (`client/src`)

| Archivo | Hace |
| :------ | :--- |
| `extension.ts` | Punto de entrada: arranca todo lo de abajo cuando se abre un archivo Harbour |
| `validation.ts` | Ejecuta el compilador al abrir / guardar y convierte sus mensajes en diagnósticos |
| `formatEditor.ts` | La página de **Harbour: setup code style** |
| `decorator.ts` | Resalta las palabras del bloque bajo el cursor |
| `taskProvider.ts` | Las tareas `Harbour` y `HBMK2` |
| `debugger.ts`, `debugProvider.ts` | El adaptador de depuración: habla con `dbg_lib.prg` dentro del programa por un socket |
| `docCreator.ts` | Escribe comentarios de documentación |
| `messageBundle.ts` | Textos traducidos de la extensión (`package.nls*.json`) |

## Servidor (`server/src`)

| Archivo | Hace |
| :------ | :--- |
| `main.ts` | La conexión del Language Server Protocol: símbolos, definición, referencias, renombrar, resaltado, hover, ayuda de firma, autocompletado, plegado, tokens semánticos, formato |
| `provider.ts` | El parser: lee un `.prg` / `.ch` y guarda sus funciones, clases, variables y los lugares donde se usan los nombres |
| `rename.ts`, `highlight.ts` | Alcance de un nombre (local, archivo, workspace) y sus apariciones |
| `workspaceScan.ts` | Recorre las carpetas del workspace buscando fuentes |

## Cómo se responde una pregunta

```
editor ──(petición LSP: "definición en la línea 10, columna 5")──► server/main.ts
                                                                   │ encuentra la palabra
                                                                   │ la busca en los archivos leídos (provider.ts)
editor ◄──(ubicación: archivo, línea, columna)─────────────────────┘
```

El servidor lee todos los archivos del workspace una vez, en segundo plano, y vuelve a leer solo el
archivo que cambió.
