// Fixture for client/test/dbgLibStack.test.ts (#75).
PROCEDURE Baz( nBaz1, nBaz2 )
   LOCAL cBaz := "baz"
   cBaz := cBaz + Str( nBaz1 + nBaz2 )
RETURN
