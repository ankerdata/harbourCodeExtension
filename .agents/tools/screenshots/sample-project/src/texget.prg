#include "fivewin.ch"

CLASS TExGet FROM TGet

   DATA cLabel     AS CHARACTER INIT ""
   DATA lRequired  AS LOGICAL   INIT .F.
   DATA oLabel     AS OBJECT

   METHOD ReDefine( nId, oDlg, bVar, cLabel, lRequired )

ENDCLASS

METHOD ReDefine( nId, oDlg, bVar, cLabel, lRequired ) CLASS TExGet

   LOCAL cSuffix := iif( lRequired, " *", "" )

   DEFAULT cLabel    := ""
   DEFAULT lRequired := .F.

   ::Super:ReDefine( nId, bVar,,,,,,,,,, oDlg )

   ::cLabel    := cLabel
   ::lRequired := lRequired

   IF !Empty( cLabel )
      ::oLabel := TSay():ReDefine( nId - 1, { || cLabel + cSuffix }, oDlg )
   ENDIF

RETURN Self


CLASS TExDataSet
   DATA cTable AS CHARACTER
   DATA cKey   AS CHARACTER
   DATA lAuto  AS LOGICAL

   METHOD New( cTable, cKey, lAuto )

ENDCLASS

METHOD New( cTable, cKey, lAuto ) CLASS TExDataSet
   ::cTable := cTable
   ::cKey   := cKey
   ::lAuto  := lAuto
RETURN Self
