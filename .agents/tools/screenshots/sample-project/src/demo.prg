// Small file used by the motion scenes: unused variables, an unused STATIC
// routine, a call that go-to-definition can jump from, and a block to format.

#include "fivewin.ch"

/**
 * Entry point of the demo.
 */
FUNCTION Main()

   LOCAL nTotal    := 0
   LOCAL cUnused   := ""
   LOCAL aItems    := { { "Pen", 2, 3.50 }, { "Book", 1, 12.00 } }

   nTotal := InvoiceTotal( aItems )

   ? "Total:", nTotal

RETURN NIL


/**
 * Sum of (quantity * price) over the items.
 *
 * @param {Array} aItems - Items as { cProduct, nQuantity, nPrice }
 * @return {Numeric} Total with tax
 */
FUNCTION InvoiceTotal( aItems )

   LOCAL nSubtotal := 0
   LOCAL aItem

   FOR EACH aItem IN aItems
      nSubtotal += aItem[ 2 ] * aItem[ 3 ]
   NEXT

RETURN nSubtotal * ( 1 + TAX_RATE )


STATIC FUNCTION NeverCalled()
   LOCAL cHello := "Hello"
RETURN cHello


STATIC FUNCTION TAX_RATE()
RETURN 0.10
