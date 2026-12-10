// Fixture for client/test/dbgLibStack.test.ts (#75).
PROCEDURE Main()
   LOCAL cMain := "main"
   BEGIN SEQUENCE
      Foo()
   END SEQUENCE
   Baz( 10, 20 )
   cMain := cMain + "!"
RETURN
