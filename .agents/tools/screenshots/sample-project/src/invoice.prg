#include "invoice.ch"

/**
 * Calculates the total of an invoice, with tax.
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

/**
 * Prints one line of the invoice.
 *
 * @param {String} cProduct - Name of the product
 * @param {Numeric} nAmount - Amount of the line
 */
PROCEDURE PrintLine( cProduct, nAmount )

    ? PadR( cProduct, 30 ), Transform( nAmount, "@E 999,999.99" )

RETURN
