#include "invoice.ch"

FUNCTION ReportTitle( cCompany )

    LOCAL cTitle := "Sales report"
    LOCAL nPage

    cHeader := cTitle + " - " + cCompany

RETURN cHeader

STATIC FUNCTION FormatPage( nPage )

RETURN "Page " + LTrim( Str( nPage ) )
