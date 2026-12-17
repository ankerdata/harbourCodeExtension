# Unused code while you type

## Why

A variable declared and never used, or a `STATIC FUNCTION` that nobody calls, is noise: it makes the
code longer and hides mistakes (a typo in a name leaves the right variable unused). The compiler warns
about some of them, but only when the file is saved and checked. These checks show them **while you
type**, without compiling.

## Unused variables

`LOCAL` and `STATIC` variables and parameters that are not used are shown faded, with a message when
the mouse is over them:

| Message | When |
| :------ | :--- |
| *Local variable 'x' is declared but never used.* | `x` appears only in its declaration |
| *Local variable 'x' is assigned but its value is never read.* | `x` only receives values (`x := ...`) |
| *Parameter 'x' is declared but never used.* | The routine never mentions `x` |

[![A LOCAL never used is faded; the mouse over it shows the message](/images/unused-variable.png)](/images/unused-variable.png)

What is **not** reported, to avoid false alarms:

- `PRIVATE`, `PUBLIC` and `MEMVAR` variables: another routine, or a macro, can use them.
- A parameter that only receives values: it can be an output parameter passed by reference (`Foo( @x )`).
- `x += 1`, `x++`, `FOR x := ...` and `DEFAULT x := ...` count as reading `x`.
- Parameters of a method declared inside `CLASS ... ENDCLASS`: the implementation is checked instead.

## Unused static routines

A `STATIC FUNCTION` or `STATIC PROCEDURE` can only be called from its own file, so the extension can
tell when it is never called. Its name is shown faded, with *Static function 'x' is never called.* The
compiler gives no warning for this.

Any mention of the name outside strings and comments counts as a use: a call (`Foo()`), `@Foo()`, a
codeblock (`{|| Foo() }`) or a command (`SET KEY K_F2 TO Foo`). A method call (`oObj:Foo()`) does not,
and neither does a call from inside the routine itself.

```harbour
FUNCTION Main()
   // ? Validate()
RETURN NIL

STATIC FUNCTION Validate()        // faded: never called (the call is in a comment)
RETURN .T.

STATIC PROCEDURE Recalculate( n ) // faded: it only calls itself
   IF n > 0
      Recalculate( n - 1 )
   ENDIF
RETURN
```

[![A STATIC FUNCTION never called is faded, with the message Static function is never called](/images/unused-static-function.png)](/images/unused-static-function.png)

## Set it up

Both checks are on by default, as hints.

1. Open the settings (<kbd>Ctrl</kbd>+<kbd>,</kbd>), **User** or **Workspace**.
2. Search for `harbour.diagnostics`.
3. For **Unused Variables** and **Unused Functions** choose:
   - `hint`: the name is faded and a hint shows on hover (not in the Problems panel);
   - `warning`: also listed in the Problems panel, useful to review a whole file;
   - `off`: not reported.

```json
{
  "harbour.diagnostics.unusedVariables": "warning",
  "harbour.diagnostics.unusedFunctions": "warning"
}
```

The checks read the source as written, so they do not see uses that exist only after the
preprocessor. With [validation](./validation) on, the compiler checks again on save; a compiler warning
for a variable already marked here is not repeated.

## Questions

| Question | Answer |
| :------- | :----- |
| A routine is faded but it is used | Check that the call is not inside a comment or a string. A call built at run time (`&( "Foo()" )`) is not seen, but Harbour cannot call a `STATIC` routine that way either. |
| Nothing is faded | The file must be in the open folder and be a `.prg`; check that the settings are not `off`. |
