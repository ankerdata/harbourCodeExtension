// Constants and commands shared by the invoice routines
#define TAX_RATE       0.12
#define MAX_ITEMS      50

#xcommand DEFINE INVOICE <oInvoice> [CUSTOMER <cCustomer>] [DATE <dDate>] [CURRENCY <cCurrency>] [<lPaid: PAID>] ;
    => <oInvoice> := TInvoice():New( <cCustomer>, <dDate>, <cCurrency>, <.lPaid.> )
