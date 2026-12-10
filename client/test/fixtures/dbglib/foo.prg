// Fixture for client/test/dbgLibStack.test.ts (#75).
PROCEDURE Foo()
   LOCAL nFooA := 1, nFooB := 2
   Bar()
   nFooA := nFooA + nFooB
RETURN
