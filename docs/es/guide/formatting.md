# Formateando el código

## Por qué

El código que leen muchas personas es más fácil de seguir cuando todos lo indentan igual. El
formateador lo hace por ti, siguiendo las reglas de tu equipo.

## Formatear un archivo

- **Dar formato al documento**: <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> (o clic derecho → *Dar formato al documento*).
- Para formatear cada vez que guardas, activa la configuración de VS Code `editor.formatOnSave` para
  los archivos Harbour.

## Elige el estilo

Ejecuta **Harbour: setup code style** (paleta de comandos, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>):
una página muestra las opciones junto a un ejemplo que cambia según eliges. Las elecciones se guardan
en la configuración de abajo.

| Configuración | Predeterminado | Qué hace |
| :------------ | :------------- | :------- |
| `harbour.formatter.indent.funcBody` | `true` | Indenta el cuerpo de funciones y procedimientos |
| `harbour.formatter.indent.variables` | `true` | Indenta `LOCAL`, `PRIVATE`... dentro de la función |
| `harbour.formatter.indent.logical` | `true` | Indenta dentro de `IF` |
| `harbour.formatter.indent.cycle` | `true` | Indenta dentro de `FOR` y `WHILE` |
| `harbour.formatter.indent.switch` | `true` | Indenta dentro de `SWITCH` y `DO CASE` |
| `harbour.formatter.indent.case` | `true` | Indenta el cuerpo de cada `CASE` |
| `harbour.formatter.replace.not` | `use !` | `.NOT.` se escribe `!` (`use !`), al revés (`use .not.`), o se deja igual (`ignore`) |
| `harbour.formatter.replace.asterisk` | `use //` | Una línea de comentario que empieza por `*` pasa a `//`, `*` o `&&`, o se deja igual |
| `harbour.formatter.replace.amp` | `use //` | Un comentario con `&&` pasa a `//`, o se deja igual |
