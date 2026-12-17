#include "invoice.ch"

PROCEDURE Main()

    LOCAL oInvoice := TInvoice():New( "ACME Ltd.", Date(), "USD", .F. )
    LOCAL nTotal

    oInvoice:AddItem( "Keyboard", 2, 35.50 )
    oInvoice:AddItem( "Mouse", 1, 19.90 )

    nTotal := oInvoice:Total()

    IF nTotal > 100
        PrintLine( "Total (discount)", nTotal * 0.95 )
    ELSE
        PrintLine( "Total", nTotal )
    ENDIF

RETURN
