STATIC sUsada := 0
STATIC sNaoUsada
STATIC sSombreada := 1

FUNCTION Principal( nUsado, cNaoUsado )
   LOCAL nTotal := 0
   LOCAL nSoEscrita
   LOCAL nNunca
   LOCAL cTexto := 'nNunca dentro da string' // nNunca no comentario
   LOCAL nComposta := 0
   STATIC sDaFuncao
   nSoEscrita := 10
   nSoEscrita := 20
   nTotal := nUsado + sUsada
   nComposta += 1
   ? cTexto
RETURN nTotal

FUNCTION Lacos( aLista )
   LOCAL nI, xItem, nPadrao, nPorReferencia
   FOR nI := 1 TO 3
   NEXT
   FOR EACH xItem IN aLista
   NEXT
   DEFAULT nPadrao := 5
   Altera( @nPorReferencia )
RETURN NIL

FUNCTION Sombra()
   LOCAL sSombreada := 2
RETURN sSombreada

PROCEDURE SoBloco()
   LOCAL nNoBloco := 1
   Eval( { |x| x + nNoBloco } )
RETURN

CLASS TTeste
   METHOD Soma( nA, nB )
ENDCLASS

METHOD Soma( nA, nB ) CLASS TTeste
RETURN nA

PROCEDURE Saida( lSaida, nDefinido )
   LOCAL lInicial := .T.
   lSaida := .T.
RETURN

PROCEDURE Memoria()
   PRIVATE cPrivada := 1
   PUBLIC cPublica := 2
RETURN
