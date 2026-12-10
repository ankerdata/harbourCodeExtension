// Fixture for client/test/dbgLibStack.test.ts (#75).
// Leaves Bar() and its caller Foo() through a BREAK, not a RETURN.
PROCEDURE Bar()
   LOCAL lBar := .T.
   Break( lBar )
RETURN
