#include "hbclass.ch"

/**
 * An invoice: customer, date and the items sold.
 */
CLASS TInvoice

    DATA cCustomer
    DATA dDate
    DATA cCurrency INIT "USD"
    DATA lPaid     INIT .F.
    DATA aItems    INIT {}

    METHOD New( cCustomer, dDate, cCurrency, lPaid ) CONSTRUCTOR
    METHOD AddItem( cProduct, nQuantity, nPrice )
    METHOD Total()
    METHOD MarkAsPaid()

ENDCLASS

METHOD New( cCustomer, dDate, cCurrency, lPaid ) CLASS TInvoice

    ::cCustomer := cCustomer
    ::dDate     := dDate
    ::cCurrency := cCurrency
    ::lPaid     := lPaid

RETURN Self

METHOD AddItem( cProduct, nQuantity, nPrice ) CLASS TInvoice

    AAdd( ::aItems, { cProduct, nQuantity, nPrice } )

RETURN Self

METHOD Total() CLASS TInvoice

RETURN InvoiceTotal( ::aItems )

METHOD MarkAsPaid() CLASS TInvoice

    ::lPaid := .T.

RETURN Self
