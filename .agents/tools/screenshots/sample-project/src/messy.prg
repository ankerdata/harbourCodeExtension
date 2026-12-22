FUNCTION Greet( cName,cGreeting )
LOCAL cMessage:=""
IF Empty(cGreeting)
cGreeting:="Hello"
ENDIF
cMessage:=cGreeting+", "+cName+"!"
? cMessage
RETURN NIL
