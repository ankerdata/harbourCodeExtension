// A small program to practise debugging: no database, no screen libraries
PROCEDURE Main()
   LOCAL aPrices := { 10, 25.5, 4 }
   LOCAL nTotal := 0
   LOCAL i

   FOR i := 1 TO Len( aPrices )
      nTotal := AddPrice( nTotal, aPrices[ i ] )
   NEXT

   ? "Total:", nTotal
   WAIT
   RETURN

FUNCTION AddPrice( nTotal, nPrice )
   LOCAL nResult

   nResult := nTotal + nPrice
   RETURN nResult
