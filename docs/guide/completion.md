# Completion of class members

## Why

When you type `oBrw:` the editor shows a list of what you can write next. Without this feature, that
list has **every** method and data of **every** class of the project: hundreds of names, most of them
from other classes. It is easy to pick a name the object does not have, and you only find out when the
program stops with *"Message not found"*.

## What it does

After `oObject:` the list has only the members of the class of that object **and of its parent
classes**. When the class cannot be found, the list is the old one (every member), so nothing is lost.

Inside a command (`REDEFINE GET ... |`), <kbd>Ctrl</kbd>+<kbd>Space</kbd> lists the **clauses** of that
command first, read from its `#xcommand` rule.

## Try it

```harbour
LOCAL oFont := TFont():New( "Tahoma", 0, -11 )
oFont:
```

After the `:` the list opens (or press <kbd>Ctrl</kbd>+<kbd>Space</kbd>) with the members of `TFont`
only. Classes written in your project work without any setup.

[![After oInvoice: the list has only the methods and data of the class TInvoice](/images/completion-members.png)](/images/completion-members.png)

## Classes of a library (FiveWin, for example)

The sources of a library are usually outside your project folder. Tell the extension where they are:

1. <kbd>Ctrl</kbd>+<kbd>,</kbd> → **Workspace** → search `harbour.libraryPaths` → **Edit in settings.json**.
2. Add the folder with the `.prg` files of the library:

   ```json
   {
     "harbour.libraryPaths": ["C:\\fwh\\source"]
   }
   ```

   A relative path starts at the workspace folder (`"..\\fwh\\source"`).
3. Wait a few seconds: the folder is read once, in the background.

Now `oDlg:` after `DEFINE DIALOG oDlg` shows the members of `TDialog` and of `TWindow`, its parent.

## How the class of an object is found

| You wrote | The class is |
| :-------- | :----------- |
| `oBrw := TXBrowse():New( oDlg )` or `oBrw := TXBrowse()` | `TXBrowse` |
| `LOCAL oFont AS CLASS TFont` | `TFont` (useful when the object comes from a parameter) |
| `::` or `Self` inside a `METHOD`; `::Super` | The class of that method; its parent |
| `DEFINE DIALOG oDlg ...` | The class the command creates, read from its `#xcommand` rule |
| `oDs := CreateDataSet()` | The class of the object that function returns with `RETURN` |
| `oBrw:AddColumn():Header( 'x' ):` | The class each method returns (`RETURN Self`, a `CONSTRUCTOR`...) |
| `oBrw:oFont:` | The class of the `DATA oFont` (`AS CLASS TFont`, or the object created in it) |

## Clauses of commands

With the cursor inside a command, press <kbd>Ctrl</kbd>+<kbd>Space</kbd>:

1. The clauses of that command come first in the list.
2. Choose one: it is written with a place for each value (`MAX_LENGTH nMaxLength`), already selected.
   Type the value and press <kbd>Tab</kbd> to go to the next one. A clause with a fixed list of words
   offers the list (`LAYOUT TOP|LEFT`).
3. Clauses already written in the command are not offered again, and the command can continue on the
   next lines with `;`.

They come from the `.ch` files your `.prg` includes, so they work with your own commands too. A new
clause in a `.ch` appears as soon as the `.ch` is saved.

[![Inside the command DEFINE INVOICE, Ctrl+Space lists its clauses first: CURRENCY, CUSTOMER, DATE, PAID](/images/completion-clauses.png)](/images/completion-clauses.png)

## When the list still shows every member

1. Is the object created in the same file? If it comes from a parameter, declare it:
   `LOCAL oBrw AS CLASS TXBrowse`.
2. Is the class in a library? Add its folder to `harbour.libraryPaths`.
3. Is the object created by a command? The `.ch` of that command must be `#include`d in the file.
