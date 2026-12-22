FUNCTION Principal()
   LOCAL bBloco := { || NoBloco() }
   LOCAL pFuncao := @PorPonteiro()
   ? Usada()
   ? "NaString()" // NaString() no comentario
   oObjeto:Metodo()
   SET KEY 28 TO PorComando
   #define DEPOIS_DO_DEFINE 1
   ? DepoisDoDefine( DEPOIS_DO_DEFINE )
RETURN Eval( bBloco ) + pFuncao

STATIC FUNCTION Usada()
RETURN 1

STATIC FUNCTION NaoUsada()
RETURN 2

STATIC PROCEDURE Recursiva( nVezes )
   IF nVezes > 0
      Recursiva( nVezes - 1 )
   ENDIF
RETURN

STATIC FUNCTION NoBloco()
RETURN 3

STATIC FUNCTION PorPonteiro()
RETURN 4

STATIC FUNCTION NaString()
RETURN 5

STATIC FUNCTION Metodo()
RETURN 6

STATIC PROCEDURE PorComando()
RETURN

STATIC FUNCTION DepoisDoDefine( nValor )
RETURN nValor

STAT FUNC Abreviada()
RETURN 7

STATIC FUNCTION Ajudante()
RETURN 8

FUNCTION Publica()
RETURN Ajudante()
