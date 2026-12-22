# Tus propios componentes (bibliotecas)


La paleta siempre trae los controles de Windows y los comandos habituales de FiveWin (SAY, GET,
BUTTON, CHECKBOX, RADIO, COMBOBOX, LISTBOX, XBROWSE, FOLDEREX, METER). Tus propios comandos
(`REDEFINE MYGET ...`) vienen de una **biblioteca**: un archivo JSON llamado
`*.harbour-designer.json`.

Lo más fácil es dejar que la extensión construya la biblioteca a partir de tus `.ch`:

1. Ejecuta **Harbour: Generate designer library from .ch** (Paleta de Comandos).
2. Elige los `.ch` con tus reglas `#xcommand REDEFINE` / `#xcommand DEFINE`.
3. Escribe el nombre de la biblioteca (el que aparece en la paleta) y dónde guardar el JSON.
4. Pulsa **Add to harbour.designer.libraries**: el archivo se agrega a la configuración del
   espacio de trabajo:

   ```json
   {
     "harbour.designer.libraries": ["source\\components\\ex-components.harbour-designer.json"]
   }
   ```

5. Abre una pantalla: tus componentes están en la paleta, en un grupo con el nombre de la
   biblioteca.

La biblioteca lista los `.ch` en `generateFrom`, así que los componentes se reconstruyen cada vez
que el diseñador los lee: un comando o cláusula nuevo en el `.ch` aparece en la paleta por sí
solo (los diseñadores abiertos se actualizan cuando un `.ch` o la biblioteca cambian). El JSON
guarda solo lo que modificas a mano (etiquetas, tamaños, descripciones...). Volver a ejecutar el
comando sobre el mismo archivo conserva tus cambios.

[![Paleta de Comandos con el comando Harbour: Generate designer library from .ch](/images/designer-library-command.png)](/images/designer-library-command.png)

## Qué se lee del .ch

| En el `.ch` | En el diseñador |
| :---------- | :-------------- |
| `#xcommand REDEFINE MYGET ...` | Un componente de la paleta y su `REDEFINE` |
| `#xcommand DEFINE MYDATASET <oDs> ...` | Un componente no visual (bandeja), creado antes del diálogo |
| `#xcommand DEFINE MYDIALOG ...` cuya clase viene de `TDialog` | Un componente que abre la pantalla |
| La clase que crea la regla (`MyGet():ReDefine()`) y sus padres | La clase Windows del control (`FROM TGet` → `Edit`) |
| Las cláusulas opcionales `[ ... ]` | Las cláusulas del panel de propiedades |
| Cláusulas fuera de `[ ]` | Cláusulas obligatorias (`*`) |
| El prefijo del marcador: `<cTable>`, `<cCol,...>`, `<nTop>`, `<lFlag>`, `<oDs>`, `<bAction>` / `<uValue>` | Texto, textos, número, `.T.`/`.F.`, objeto, código |
| `<layout: TOP, LEFT>` | Una lista de palabras |
| `<lFlat: FLAT>` | Una casilla |
| `#define` nombrado por la cláusula (`TYPE` → `BTN_TYPE_SAVE`) | Valores sugeridos |
| `// designer-image: ..\assets\dataset.png` justo encima de la regla | La imagen del componente (ruta relativa al `.ch`) |

La clase Windows se encuentra entre las clases del espacio de trabajo, o de las carpetas de
`classPaths`.

## Ajustar la biblioteca generada

`components` guarda solo las modificaciones, emparejadas por `name`; un campo escrito ahí
reemplaza al generado:

```json
{
  "name": "EX components",
  "generateFrom": ["source\\components\\includes\\*.ch"],
  "classPaths": ["source\\components\\classes"],
  "includes": ["ex.ch"],
  "exclude": ["EXOLDBUTTON"],
  "components": [
    {
      "name": "EXBUTTON",
      "label": "Button (EXBUTTON)",
      "width": 70,
      "height": 20,
      "properties": [
        { "name": "TYPE" },
        { "name": "DATASET", "description": "Dataset que guarda el botón" },
        { "name": "COLOR", "hidden": true },
        { "name": "FILTER", "excludeValues": ["EXBROWSE_FILTER_LENGTH"] }
      ]
    }
  ]
}
```

Las cláusulas listadas en una modificación van primero, en ese orden (las demás siguen tal como
se generaron); `hidden` oculta una cláusula, `values` reemplaza sus sugerencias y `excludeValues`
quita algunas de ellas. Mientras escribes, VS Code valida el JSON y explica cada campo.

## Escribir una biblioteca a mano

Una biblioteca sin `generateFrom` lista cada componente:

```json
{
  "name": "My components",
  "components": [
    {
      "name": "MYGET",
      "label": "Field (MYGET)",
      "className": "Edit",
      "style": "WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP | ES_AUTOHSCROLL",
      "width": 100,
      "height": 12,
      "icon": "symbol-field",
      "redefine": "REDEFINE MYGET {var} VAR {value} ID {id} OF {dialog}",
      "varPrefix": "oGet",
      "valuePrefix": "c",
      "valueInit": "Space( 20 )",
      "properties": [
        { "name": "PICTURE", "kind": "text" },
        { "name": "VALID", "kind": "expression" },
        { "name": "READONLY", "kind": "flag" }
      ]
    }
  ]
}
```

## Referencia: el archivo de biblioteca

| Campo | Significado |
| :---- | :---------- |
| `name` | Nombre de la biblioteca, también el grupo de la paleta |
| `generateFrom` | Archivos `.ch` (`*` permitido en el nombre del archivo) cuyas reglas se convierten en componentes |
| `classPaths` | Carpetas con las clases de los componentes (por defecto: todo el espacio de trabajo) |
| `exclude` | Componentes generados a excluir |
| `includes` | Líneas `#include` del `.prg` de una pantalla (`["ex.ch"]`); por defecto `fivewin.ch` |
| `attachedLabel` (en un componente) | La etiqueta que el componente crea junto a su control, dibujada por el diseñador ([Etiquetas dibujadas con el control](./properties#etiquetas-dibujadas-con-el-control)): `text` (obligatorio), `position`, `spacing`, `align`, `width`, `hidden` y `required` nombran las cláusulas; `positions` y `aligns` mapean sus valores a `top`/`left`/`right`/`bottom` y `left`/`center`/`right`; `requiredMark` (por defecto ` *`), `defaultPosition` (por defecto `top`) y `defaultSpacing` (por defecto `{ "vertical": 2, "horizontal": 6 }`, píxeles) |
| `uniqueClauses` | Grupos de cláusulas cuyos valores no pueden repetirse en dos controles de la misma pantalla (el diálogo y las páginas de sus carpetas): `[["DATASET", "FIELD"]]`. Verificado en el dibujo, en los Problemas del `.rc` y del `.prg`, y antes de generar el `.prg` ([Problemas encontrados mientras dibujas](./code#problemas-encontrados-mientras-dibujas)) |
| `clauseSuggestions` | Valores sugeridos para una cláusula en todos los componentes, por su nombre: `{ "DATASET": { "nonVisual": true } }` sugiere los componentes no visuales de la bandeja; `{ "FIELD": { "from": "DATASET", "values": ["KEY", "FIELDS"] } }` sugiere los valores de `KEY` y `FIELDS` del componente elegido en `DATASET` |
| `components` | Los componentes (o, con `generateFrom`, las modificaciones) |

| Campo de un componente | Significado |
| :--------------------- | :---------- |
| `name` | Nombre único, guardado en el `.rc` (`// component: NAME`) |
| `label`, `group`, `icon`, `image` | Texto, grupo e imagen en la paleta (`icon` es un [codicon](https://microsoft.github.io/vscode-codicons/)) |
| `idGroup` | Grupo de IDs del componente: un `name` de `harbour.designer.idGroups`. Un control nuevo continúa los IDs de ese grupo ([IDs de controles nuevos](./drawing#ids-de-controles-nuevos)) |
| `className`, `style`, `exStyle` | Clase y estilo Windows escritos en el `.rc` |
| `width`, `height`, `text` | Tamaño (unidades de diálogo) y texto de un control recién soltado |
| `redefine` | Línea del `.prg`; marcadores debajo |
| `varPrefix` | Prefijo de la variable del control (`oGet` → `oGetNome`) |
| `valuePrefix`, `valueInit` | Prefijo y valor inicial de la variable de valor (`{value}`): `l`, `.F.` → `LOCAL lAtivo := .F.` |
| `defaults` | Valores de las cláusulas de un control recién soltado (`{ "VAR": "{value}" }`) |
| `properties` | Las cláusulas (siguiente tabla) |
| `parts` | Controles de un componente compuesto de más de uno (`[{ "name": "Inicial" }, { "name": "Final" }]`) |
| `nonVisual`, `define` | Componente no visual y su comando |
| `createIn`, `functionName` | Dónde se escribe el comando: `inline` (por defecto, en la función de la pantalla, antes del diálogo) o `function` (una `STATIC FUNCTION` nombrada por `functionName`, por defecto `Create{name}`) |
| `dialog`, `default`, `activate` | Componente que abre la pantalla; el predeterminado; su línea `ACTIVATE` |
| `pageExpression`, `pagesByName` | Carpetas: cómo se escribe una página en el código (`{var}:Aba( {n} )`); páginas encontradas por el nombre del diálogo |
| `skeleton` | `false` deja al componente fuera del código (etiquetas, por ejemplo) |
| `includes`, `setup` | Líneas `#include` que el componente necesita además de las de su biblioteca (`["dtpicker.ch"]`, también añadidas a un `.prg` previamente creado), y líneas escritas una vez antes de que el diálogo se cree (`["LoadLibrary( \"riched20.dll\" )"]`) |
| `varOptional`, `varNotNeededWith` | El comando acepta el control sin su variable (generado de `[<oX>]` solo en el `.ch`): vaciar **Variable** la deja fuera. Con `varNotNeededWith` (`["DATASET"]`) relleno, queda fuera a menos que se escriba un nombre |
| `entryPoint` | Un componente no visual que abre la pantalla ([Una búsqueda que abre la pantalla](./properties#una-busqueda-que-abre-la-pantalla-entry-point)): `when` (valores de cláusulas que lo activan, como en `requiredWhen`), `parameters` de la función de la pantalla (`nAcao, hDados`; el primero NIL abre el componente), `activate` (`ACTIVATE TELALISTAGEM {var}`), `fill` (cláusulas vacías del componente: `{ "FORM": "{function}( nAcao, hDados )" }`) y `dialog` (cláusulas vacías del diálogo: `{ "MODE": "nAcao", "DATASET": "{DATASET}" }`). `{function}` es la función de la pantalla; `{CLAUSE}` una cláusula del componente (un valor que necesita una vacía se deja fuera) |

| Marcador | Se vuelve |
| :------- | :-------- |
| `{var}` | La variable del control: `varPrefix` + texto o id (`oGetNome`) |
| `{value}` | La variable de valor: `valuePrefix` + texto o id (`cNome`), declarada con `valueInit` |
| `{id}`, `{text}` | El id y el texto del control |
| `{dialog}` | La variable del diálogo (o la página de una carpeta) |
| `{clauses}` | Las cláusulas rellenadas (sin él, van antes de ` ID {id}`) |
| `{id1}`, `{id2}`, `{value1}`, `{value2}` | Ids y valores de las partes |

| Campo de una cláusula | Significado |
| :-------------------- | :---------- |
| `name` | La cláusula como se escribe en el comando: `TYPE`, `ON CHANGE` |
| `kind` | Cómo se rellena y se escribe: `value`, `text`, `textList`, `textArray`, `expression`, `logical`, `flag`, `choice`, `list`, `raw` (solo el valor, sin el nombre de la cláusula) |
| `valueType` | Lo que el panel dice que acepta: `text`, `number`, `date`, `logical`, `object`, `array`, `block`, `any` |
| `values` | Valores sugeridos (cualquier texto sigue siendo aceptado) |
| `required`, `emptyValue` | Obligatoria por el comando (`*`); el valor escrito mientras esté vacía |
| `notNeededWith` | Requerida por el comando salvo que todas estas cláusulas tengan un valor; dejada vacía, recibe `emptyValue`. Para un control ligado a un dataset: `VAR` con `"kind": "raw"`, `"emptyValue": "{value}"` y `"notNeededWith": ["DATASET", "FIELD"]` declara una variable solo cuando el control no está ligado (y conserva la escrita en `VAR`), de modo que el valor se lee del dataset por el nombre de la columna |
| `requiredWhen` | Obligatoria mientras otras cláusulas tengan estos valores (`*` en el panel y un problema en la pantalla mientras esté vacía): `{ "ACTIONS": "fAcaoDaTelaListagem" }`; para una cláusula de lista, el elemento está en la lista |
| `requiredWithout` | Obligatoria mientras todas estas cláusulas estén vacías (`*` y un problema en la pantalla): `TABLE` de una búsqueda con `["DATASET"]` |
| `ordered` | Una cláusula `list` editada como lista ordenada: añade desde `values` (**Add...**) o escribe, mueve arriba/abajo, elimina. Escrita como los elementos separados por comas, en orden |
| `description` | Ayuda mostrada sobre el nombre de la cláusula |
| `hidden`, `excludeValues` | En una biblioteca generada: oculta la cláusula; elimina sugerencias |
