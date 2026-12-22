# Autocompletado de miembros de clase

## Por qué

Cuando escribes `oBrw:` el editor muestra una lista de lo que puedes escribir a continuación. Sin esta
función, la lista tiene **todos** los métodos y datos de **todas** las clases del proyecto: cientos de
nombres, la mayoría de otras clases. Es fácil elegir un nombre que el objeto no tiene, y solo te enteras
cuando el programa se detiene con *"Message not found"*.

## Qué hace

Después de `oObjeto:` la lista tiene solo los miembros de la clase de ese objeto **y de sus clases padre**.
Cuando no se encuentra la clase, la lista es la de siempre (todos los miembros), así que no se pierde nada.

Dentro de un comando (`REDEFINE GET ... |`), <kbd>Ctrl</kbd>+<kbd>Espacio</kbd> lista primero las
**cláusulas** de ese comando, leídas de su regla `#xcommand`.

## Pruébalo

```harbour
LOCAL oFont := TFont():New( "Tahoma", 0, -11 )
oFont:
```

Después de `:` se abre la lista (o pulsa <kbd>Ctrl</kbd>+<kbd>Espacio</kbd>) solo con los miembros de
`TFont`. Las clases escritas en tu proyecto funcionan sin configurar nada.

[![Después de oInvoice: la lista tiene solo los métodos y datos de la clase TInvoice](/images/completion-members.png)](/images/completion-members.png)

## Clases de una biblioteca (FiveWin, por ejemplo)

Los fuentes de una biblioteca suelen estar fuera de la carpeta del proyecto. Indica a la extensión dónde están:

1. <kbd>Ctrl</kbd>+<kbd>,</kbd> → **Workspace** → busca `harbour.libraryPaths` → **Edit in settings.json**.
2. Añade la carpeta con los `.prg` de la biblioteca:

   ```json
   {
     "harbour.libraryPaths": ["C:\\fwh\\source"]
   }
   ```

   Una ruta relativa parte de la carpeta del workspace (`"..\\fwh\\source"`).
3. Espera unos segundos: la carpeta se lee una vez, en segundo plano.

Ahora `oDlg:` después de `DEFINE DIALOG oDlg` muestra los miembros de `TDialog` y de `TWindow`, su clase padre.

## Cómo se encuentra la clase de un objeto

| Escribiste | La clase es |
| :--------- | :---------- |
| `oBrw := TXBrowse():New( oDlg )` o `oBrw := TXBrowse()` | `TXBrowse` |
| `LOCAL oFont AS CLASS TFont` | `TFont` (útil cuando el objeto viene de un parámetro) |
| `::` o `Self` dentro de un `METHOD`; `::Super` | La clase de ese método; su clase padre |
| `DEFINE DIALOG oDlg ...` | La clase que crea el comando, leída de su regla `#xcommand` |
| `oDs := CreaDataSet()` | La clase del objeto que la función devuelve con `RETURN` |
| `oBrw:AddColumn():Header( 'x' ):` | La clase que devuelve cada método (`RETURN Self`, un `CONSTRUCTOR`...) |
| `oBrw:oFont:` | La clase de la `DATA oFont` (`AS CLASS TFont`, o el objeto creado en ella) |

## Cláusulas de los comandos

Con el cursor dentro de un comando, pulsa <kbd>Ctrl</kbd>+<kbd>Espacio</kbd>:

1. Las cláusulas del comando aparecen primero en la lista.
2. Elige una: se escribe con un lugar para cada valor (`MAX_LENGTH nMaxLength`), ya seleccionado. Escribe
   el valor y pulsa <kbd>Tab</kbd> para ir al siguiente. Una cláusula con una lista fija de palabras ofrece
   la lista (`LAYOUT TOP|LEFT`).
3. Las cláusulas ya escritas en el comando no se ofrecen otra vez, y el comando puede seguir en las líneas
   siguientes con `;`.

Vienen de los `.ch` que incluye tu `.prg`, así que funcionan también con tus propios comandos. Una
cláusula nueva en un `.ch` aparece en cuanto se guarda el `.ch`.

[![Dentro del comando DEFINE INVOICE, Ctrl+Espacio lista primero sus cláusulas: CURRENCY, CUSTOMER, DATE, PAID](/images/completion-clauses.png)](/images/completion-clauses.png)

## Cuando la lista sigue mostrando todos los miembros

1. ¿El objeto se crea en el mismo archivo? Si viene de un parámetro, decláralo:
   `LOCAL oBrw AS CLASS TXBrowse`.
2. ¿La clase está en una biblioteca? Añade su carpeta a `harbour.libraryPaths`.
3. ¿El objeto lo crea un comando? El `.ch` de ese comando tiene que estar en el `#include` del archivo.
