# Explanations of compiler messages

## Why

A message like `W0001 Ambiguous reference: 'cTitle'` says *what* the compiler found, but not *why* it
matters or *how* to fix it. A beginner has to search the web; an experienced developer still fixes
the same warning by hand a hundred times.

## What it does

For the most common messages there is a page that explains what the message means, why it happens and
how to fix it, with an example. And the light bulb offers the fix.

- **In the hover**: put the mouse on the underline. Below the message of the compiler comes the
  explanation, with the names of your code in the example.
- **The code is a link** (`W0001`) to the page, in the hover, in the Problems panel and in
  *View Problem* (<kbd>Alt</kbd>+<kbd>F8</kbd>).
- **Language**: English or Brazilian Portuguese, following VS Code or the setting
  `harbour.diagnostics.explanationLanguage` (`auto`, `en`, `pt-br`). The hover has a
  **Language: English | Português** line that switches it on the spot.

Pages exist for `W0001`, `W0002`, `W0003`, `W0004`, `W0032`, `W0033` and `F0029`.

[![Mouse over an underlined name: below the message W0001 comes its explanation, with the Language line to switch between English and Portuguese](/images/compiler-message-hover.png)](/images/compiler-message-hover.png)

## Quick fixes

Put the cursor on the underline and press <kbd>Ctrl</kbd>+<kbd>.</kbd> (or click the light bulb):

[![Ctrl+. on the warning opens the quick fixes: declare MEMVAR in the routine or in the file, write M->name, or explain W0001](/images/compiler-message-quick-fix.png)](/images/compiler-message-quick-fix.png)

| Code | Fixes offered |
| :--- | :------------ |
| `W0001`, `W0002` *Ambiguous reference* | Declare `MEMVAR name` in this routine, or for the whole file; write `M->name` |
| `W0003` *Variable declared but not used* | Remove the variable from its `LOCAL` / `STATIC` declaration |
| `W0032` *Variable is assigned but not used* | Remove the initial value (`LOCAL lFound := .F.` → `LOCAL lFound`) |
| `F0029` *Can't open #include file* | Open the setting `harbour.extraIncludePaths` |
| Every code with a page | **Explain**: opens the page |

::: tip
Read the explanation before applying a fix. A warning sometimes points to a real mistake (a typo in a
variable name), and the right fix is not to silence it.
:::
