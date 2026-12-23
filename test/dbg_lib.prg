// DO NOT REMOVE THIS PRAGMA
// if the debugger code has DEBUGINFO the program will crash for stack overflow
#pragma -B-

#ifndef DBG_PORT
#define DBG_PORT 6110
#endif

#include <hbdebug.ch>
#include <hbmemvar.ch>
#include <hboo.ch>
#include <hbclass.ch>
#ifdef __XHARBOUR__
#include <hbcompat.ch>
#define __dbgInvokeDebug hb_dbg_InvokeDEBUG
#define __dbgProcLevel hb_dbg_ProcLevel
#define __dbgVMVarLGet hb_dbg_vmVarLGet
#define __dbgVMVarSGet hb_dbg_vmVarSGet
#endif

//#define _DEBUGDEBUG
#ifdef _DEBUGDEBUG
#ifdef INAPACHE
#command ? [<explist,...>] => AP_RPuts( <explist>, "<br>" )
#else
#command ? [<explist,...>] => dbgQOut( <explist> )
#endif
#else
#command ? [<explist,...>] =>
#endif

#ifndef HB_DBG_CS_LEN
#define HB_DBG_CS_MODULE      1  /* module name (.prg file) */
#define HB_DBG_CS_FUNCTION    2  /* function name */
#define HB_DBG_CS_LINE        3  /* start line */
#define HB_DBG_CS_LEVEL       4  /* eval stack level of the function */
#define HB_DBG_CS_LOCALS      5  /* an array with local variables */
#define HB_DBG_CS_STATICS     6  /* an array with static variables */
#define HB_DBG_CS_LEN         6
#endif

#ifndef HB_DBG_VAR_LEN
#define HB_DBG_VAR_NAME          1  /* variable name */
#define HB_DBG_VAR_INDEX         2  /* index */
#define HB_DBG_VAR_TYPE          3  /* type of variable: "L", "S", "G" */
#define HB_DBG_VAR_FRAME         4  /* eval stack level of the function or static frame */
#define HB_DBG_VAR_LEN           4
#endif

/* hb_inetErrorCode() result codes. Harbour declares these in the C header
   hbznet.h, which is not reachable from PRG, so mirror them here. */
#ifndef HB_INET_ERR_OK
#define HB_INET_ERR_OK            0
#define HB_INET_ERR_TIMEOUT     ( -1 )
#define HB_INET_ERR_CLOSEDCONN  ( -2 )
#define HB_INET_ERR_BUFFOVERRUN ( -3 )
#define HB_INET_ERR_CLOSEDSOCKET ( -4 )
#endif

/* Max 0.2s polls to wait for the client's handshake reply before giving up
   and retrying the connection (10s - generous for a loopback connection). */
#ifndef HANDSHAKE_MAX_TRIES
#define HANDSHAKE_MAX_TRIES 50
#endif

#define CRLF e"\r\n"

/* Heartbeats a single thread may write before it stops ticking. The cap is on
   heartbeats alone - events (connect, teardown, disconnect) are always logged,
   however late they happen. A shared budget is worse than useless: heartbeats
   exhaust it in the first seconds and the teardown you were looking for is the
   line that gets dropped. */
#ifndef DBG_SOCKLOG_MAX
#define DBG_SOCKLOG_MAX 500
#endif

/* Source lines between heartbeats. Deliberately small: the threads worth
   watching are short-lived GUI ones that never execute enough lines to tick at
   a coarse interval, and pinning the moment a thread stops running is the whole
   point. Long-running threads simply exhaust DBG_SOCKLOG_MAX and fall silent -
   events keep being logged either way. */
#ifndef DBG_SOCKLOG_TICK
#define DBG_SOCKLOG_TICK 100
#endif

/* Per-thread socket diagnostics, off unless the environment variable
   HB_DBG_SOCKLOG is set - a runtime switch rather than a compile-time one so
   turning it on costs a rebuild of nothing. Writes DBGSOCK_<hb_threadID()>.LOG
   beside the executable: one file per thread, never a shared one, because
   fSeek(FS_END)+fWrite is not atomic and two threads sharing a FO_DENYNONE
   handle seek to the same offset and one silently overwrites the other.
   xHarbour builds have no THREAD STATIC: the calls compile to nothing. */
#ifdef __XHARBOUR__
#xtranslate SockLog( [<args,...>] ) =>
#else
static procedure SockLog( cMsg, lHeartbeat )
   THREAD STATIC t_nBeats := 0
   THREAD STATIC t_hLog := -1
   THREAD STATIC t_lOn := nil
   if t_lOn == nil
      t_lOn := .not. empty(GetEnv("HB_DBG_SOCKLOG"))
   endif
   if .not. t_lOn
      return
   endif
   if lHeartbeat == .T.
      if t_nBeats >= DBG_SOCKLOG_MAX
         return
      endif
      t_nBeats++
   endif
   if t_hLog == -1
      t_hLog := fCreate(hb_DirBase() + "DBGSOCK_" + ;
                        alltrim(str(hb_threadID())) + ".LOG")
   endif
   if t_hLog >= 0
      // seconds() rather than time(): correlating a thread with the client's
      // accept order needs better than one-second resolution - six threads
      // connect inside 150ms.
      fWrite(t_hLog, alltrim(str(seconds(),12,3)) + " " + procName(1) + "(" + ;
             alltrim(str(procLine(1))) + ") " + cMsg + CRLF)
   endif
return
#endif

// returns .T. if need step
static procedure CheckSocket(lStopSent)
   LOCAL tmp, lNeedExit := .F.
   // .T. only for the CheckSocket call that completed the handshake, so the
   // line we are parked on gets tested against the breakpoints that arrived
   // in that same batch. Deliberately a local: as persistent state it could
   // survive into a later call and re-fire the breakpoint we just resumed
   // from. See the lNeedExit branch below and #46.
   LOCAL lJustConnected := .F.
   LOCAL nSockError, nReady, nWaitTries
   LOCAL t_oDebugInfo := __DEBUGITEM()
#ifndef __XHARBOUR__
   // Heartbeat counter for SockLog: a healthy connected thread is otherwise
   // silent, so "the log stops" would not distinguish a thread that exited
   // from one that is running fine.
   THREAD STATIC t_nTick := 0
#endif
   lStopSent := iif(empty(lStopSent),.F.,lStopSent)
#ifndef __XHARBOUR__
   if ++t_nTick % DBG_SOCKLOG_TICK == 0
      SockLog("ALIVE lines=" + alltrim(str(t_nTick)) + ;
              " connected=" + iif(empty(t_oDebugInfo['socket']),"N","Y"), .T.)
   endif
#endif
   // if no server then search it.
   // 140+130+120+110+100+90+80+70+60+50+40+30+20+10=1050 wait 1sec at start, then 0
   do while (empty(t_oDebugInfo['socket']) .and. t_oDebugInfo['timeCheckForDebug']<=14)
      //? "try to connect to debug server",t_oDebugInfo['timeCheckForDebug'], seconds()," timeout:",140-t_oDebugInfo['timeCheckForDebug']*10
      hb_inetInit()
      t_oDebugInfo['socket'] := hb_inetCreate(140-t_oDebugInfo['timeCheckForDebug']*10)
      hb_inetConnect("127.0.0.1",DBG_PORT,t_oDebugInfo['socket'])
      if hb_inetErrorCode(t_oDebugInfo['socket']) <> 0
         //? "failed"         // no server found
         tmp := "NO"
      else
#ifdef INAPACHE
         hb_inetSend(t_oDebugInfo['socket'],GetAppName()+CRLF+str(__PIDNum())+CRLF)
#else
         hb_inetSend(t_oDebugInfo['socket'],HB_ARGV(0)+CRLF+str(__PIDNum())+CRLF)
#endif
         // Wait for the handshake reply. hb_inetDataReady() returns 0 for "no
         // data yet", 1 for "data ready" and -1 on a socket error; -1 can never
         // become 1, so the wait is bounded and any non-1 result is a failed
         // handshake, handled by the retry path below.
         nWaitTries := 0
         nReady := hb_inetDataReady(t_oDebugInfo['socket'])
         do while nReady == 0 .and. nWaitTries < HANDSHAKE_MAX_TRIES
            hb_idleSleep(0.2)
            nWaitTries++
            nReady := hb_inetDataReady(t_oDebugInfo['socket'])
         end do
         if nReady != 1
            tmp := "NO"
         else
            tmp := hb_inetRecvLine(t_oDebugInfo['socket']) // if the server does not respond "NO" it is ok
            ? "connected, returned ",tmp
         endif
         // End of handshake
      endif
      if tmp!="HELLO" //server not found or handshake failed
         SockLog("CONNECT-FAIL reply=" + hb_valToExp(tmp))
         t_oDebugInfo['socket'] := nil
         t_oDebugInfo['timeCheckForDebug']+=1
      else
         SockLog("CONNECTED")
         lJustConnected := .T.
      endif
   end do
   if empty(t_oDebugInfo['socket'])
      // no debug server. Logged per source line: a run of these after a
      // TEARDOWN is the proof that the thread is still executing and it was
      // only the socket that went away.
      // shares the heartbeat budget: this one fires on every source line
      SockLog("NO-SERVER retry=" + ;
              alltrim(str(t_oDebugInfo['timeCheckForDebug'])), .T.)
      t_oDebugInfo['timeCheckForDebug']-=1
      return
   endif
   do while .T.
      // Only a lost connection is a disconnect, and it has to be named
      // explicitly: hb_inetErrorCode() also reports plain socket timeouts and
      // raw OS/WSA codes (WSAEWOULDBLOCK, WSAEINTR and friends), none of which
      // mean the peer has gone. Treating "anything that is not OK" as a
      // disconnect drops the socket out from under a thread that is still
      // running perfectly well - it then reconnects on a later source line and
      // the client reports a thread that never exited. See #50.
      nSockError := iif(empty(t_oDebugInfo['socket']), HB_INET_ERR_OK, ;
                        hb_inetErrorCode(t_oDebugInfo['socket']))
      if empty(t_oDebugInfo['socket']) .or. ;
            nSockError == HB_INET_ERR_CLOSEDCONN .or. ;
            nSockError == HB_INET_ERR_CLOSEDSOCKET .or. ;
            nSockError == HB_INET_ERR_BUFFOVERRUN
         SockLog("TEARDOWN err=" + alltrim(str(nSockError)))
         t_oDebugInfo['socket'] := nil
         t_oDebugInfo['lRunning'] := .T.
         t_oDebugInfo['aBreaks'] := {=>}
         t_oDebugInfo['maxLevel'] := nil
         return
      endif

      do while hb_inetDataReady(t_oDebugInfo['socket']) = 1
         tmp := hb_inetRecvLine(t_oDebugInfo['socket'])
         // A closed connection stays "ready" and reads nothing: leave
         // this loop so the error check above sees the disconnect.
         if empty(tmp) .and. hb_inetErrorCode(t_oDebugInfo['socket']) <> HB_INET_ERR_OK
            exit
         endif
         if .not. empty(tmp)
               //? "<<", tmp
            if subStr(tmp,4,1)==":"
               sendCoumpoundVar(tmp, hb_inetRecvLine(t_oDebugInfo['socket']))
               loop
            endif
            if left(tmp,4)=="AREA"
               sendArea(hb_inetRecvLine(t_oDebugInfo['socket']), tmp)
               loop
            endif

#ifndef __XHARBOUR__
#define BEGIN_C switch tmp
#define COMMAND case
#define END_COM exit
#define END_C endswitch
#else
#define BEGIN_C do case
#define COMMAND case tmp=
#define END_COM
#define END_C endcase
#endif
            BEGIN_C
               COMMAND "PAUSE"
                  t_oDebugInfo['lRunning'] := .F.
                  //? "StopRun on pause"
                  if .not. lStopSent
                     hb_inetSend(t_oDebugInfo['socket'],"STOP:pause"+CRLF)
                     lStopSent := .T.
                  endif
                  END_COM
               COMMAND "GO"
                  t_oDebugInfo['lRunning'] := .T.
                  t_oDebugInfo['maxLevel'] := nil
                  t_oDebugInfo['inError'] := .F. // If it was on error, now it doesn't
                  lNeedExit := .T.
                  END_COM
               COMMAND "STEP" // go to next line of code even if is in another procedure
                  t_oDebugInfo['lRunning'] := .F.
                  t_oDebugInfo['inError'] := .F. // If it was on error, now it doesn't
                  //? "StopRun on step"
                  lNeedExit := .T.
                  END_COM
               COMMAND "NEXT" // go to next line of same procedure
                  t_oDebugInfo['lRunning'] := .T.
                  t_oDebugInfo['maxLevel'] := t_oDebugInfo['__dbgEntryLevel']
                  t_oDebugInfo['inError'] := .F. // If it was on error, now it doesn't
                  lNeedExit := .T.
                  END_COM
               COMMAND "EXIT" // go to callee procedure
                  t_oDebugInfo['lRunning'] := .T.
                  t_oDebugInfo['maxLevel'] := -1
                  t_oDebugInfo['inError'] := .F. // If it was on error, now it doesn't
                  lNeedExit := .T.
                  END_COM
               COMMAND "STACK"
                  sendStack()
                  END_COM
               COMMAND "BREAKPOINT"
                  setBreakpoint(hb_inetRecvLine(t_oDebugInfo['socket']))
                  END_COM
               COMMAND "LOCALS"
                  sendLocals(hb_inetRecvLine(t_oDebugInfo['socket']),tmp)
                  END_COM
               COMMAND "STATICS"
                  sendStatics(hb_inetRecvLine(t_oDebugInfo['socket']),tmp)
                  END_COM
               COMMAND "PRIVATES"
                  sendFromInfo(tmp,hb_inetRecvLine(t_oDebugInfo['socket']),HB_MV_PRIVATE, .T.)
                  END_COM
               COMMAND "PRIVATE_CALLEE"
                  sendFromInfo(tmp,hb_inetRecvLine(t_oDebugInfo['socket']),HB_MV_PRIVATE, .F.)
                  END_COM
               COMMAND "PUBLICS"
                  sendFromInfo(tmp,hb_inetRecvLine(t_oDebugInfo['socket']),HB_MV_PUBLIC)
                  END_COM
               COMMAND "WORKAREAS"
                  sendWorkAreas(hb_inetRecvLine(t_oDebugInfo['socket']),tmp)
                  END_COM
               COMMAND "EXPRESSION"
                  sendExpression(hb_inetRecvLine(t_oDebugInfo['socket']))
                  END_COM
               COMMAND "INERROR"
                  //? "INERROR",t_oDebugInfo['inError']
                  if t_oDebugInfo['inError']
                     hb_inetSend(t_oDebugInfo['socket'],"INERROR:True"+CRLF)
                  else
                     hb_inetSend(t_oDebugInfo['socket'],"INERROR:False"+CRLF)
                  endif
                  END_COM
               COMMAND "ERROR_VAR"
                  hb_inetRecvLine(t_oDebugInfo['socket'])
                  hb_inetSend(t_oDebugInfo['socket'],"ERROR_VAR 0"+CRLF)
                  if t_oDebugInfo['inError']
                     hb_inetSend(t_oDebugInfo['socket'],"ERR:0:0::Error:O:" + format(t_oDebugInfo['error'])+CRLF)
                  endif
                  hb_inetSend(t_oDebugInfo['socket'],"END"+CRLF)
                  END_COM
               COMMAND "ERRORTYPE"
                  SetErrorType(hb_inetRecvLine(t_oDebugInfo['socket']))
                  END_COM
               COMMAND "COMPLETITION"
                  sendCompletition(hb_inetRecvLine(t_oDebugInfo['socket']))
                  END_COM
               COMMAND "DISCONNECT"
                  SockLog("DISCONNECT from client")
                  t_oDebugInfo['socket'] := nil
                  t_oDebugInfo['lRunning'] := .T.
                  t_oDebugInfo['aBreaks'] := {=>}
                  t_oDebugInfo['maxLevel'] := nil
                  return
            END_C
#undef BEGIN_C
#undef COMMAND
#undef END_COM
#undef END_C
         endif
      enddo
      if lNeedExit
         // A thread parks on the first executable line of its function while it
         // handshakes, and the client sends the breakpoint set followed by GO
         // while it sits there. Returning here would consume that line without
         // ever testing it, so a breakpoint on the first executable line could
         // never fire (#46). This hits main as well as worker threads: main
         // escapes it only when a LOCAL declaration precedes the breakpoint,
         // since a LOCAL is itself a stop line and main parks on that instead.
         if lJustConnected
            lJustConnected := .F.
            if t_oDebugInfo['lRunning'] .and. inBreakpoint()
               t_oDebugInfo['lRunning'] := .F.
               lNeedExit := .F.
               if .not. lStopSent
                  hb_inetSend(t_oDebugInfo['socket'],"STOP:break"+CRLF)
                  lStopSent := .T.
               endif
               loop
            endif
         endif
         return
      endif
      if t_oDebugInfo['lRunning']
         if inBreakpoint()
            t_oDebugInfo['lRunning'] := .F.
            //? "StopRun on break"
            if .not. lStopSent
               hb_inetSend(t_oDebugInfo['socket'],"STOP:break"+CRLF)
               lStopSent := .T.
            endif
         endif
         if __dbgInvokeDebug(.F.)
            t_oDebugInfo['lRunning'] := .F.
            //? "StopRun on AltD"
            if .not. lStopSent
               hb_inetSend(t_oDebugInfo['socket'],"STOP:AltD"+CRLF)
               lStopSent := .T.
            endif
         endif
         if .not. empty(t_oDebugInfo['maxLevel']) .and. t_oDebugInfo['maxLevel']>0
            //? "maxLevel",t_oDebugInfo['maxLevel'], t_oDebugInfo['__dbgEntryLevel']
            if t_oDebugInfo['maxLevel'] < t_oDebugInfo['__dbgEntryLevel']
               // we are not in the same procedure
               return
            endif
            t_oDebugInfo['maxLevel'] := nil
            t_oDebugInfo['lRunning'] := .F.
            //? "StopRun on level"
            if .not. lStopSent
               hb_inetSend(t_oDebugInfo['socket'],"STOP:next"+CRLF)
               lStopSent := .T.
            endif
         endif
      endif
      if t_oDebugInfo['lRunning'] .or. empty(t_oDebugInfo['socket'])
         return
      else
         t_oDebugInfo['lInternalRun'] := .T.
         hb_idleSleep(0.1)
         t_oDebugInfo['lInternalRun'] := .F.
         if .not. lStopSent
            hb_inetSend(t_oDebugInfo['socket'],"STOP:step"+CRLF)
            lStopSent := .T.
         endif
      endif
   enddo
   // unreachable code
return

static procedure sendStack()
   local i,d, line, module, functionName, start := 3
   LOCAL t_oDebugInfo := __DEBUGITEM(), n, nLevel
   local aStack := t_oDebugInfo['aStack']
   if t_oDebugInfo['inError']
      start := 4
   endif
   //start := 0
   nLevel := __dbgProcLevel()
   d := nLevel-1
   //? "send stack---", start,d, t_oDebugInfo['__dbgEntryLevel']
   hb_inetSend(t_oDebugInfo['socket'],"STACK " + alltrim(str(d-start+1))+CRLF)
   for i:=start to d
      line := procLine(i)
      module := ProcFile(i)
      if (n:=aScan(aStack,{|x| (nLevel-x[HB_DBG_CS_LEVEL])==i}))>0
         module := aStack[n,HB_DBG_CS_MODULE]
      endif
#ifdef INAPACHE
      module := strTran(FixProcFile(module),":",";")
#else
      module := strTran(module,":",";")
#endif
      functionName := strTran(ProcName(i),":",";")
      hb_inetSend(t_oDebugInfo['socket'], module+":"+alltrim(str(line))+":"+functionName+CRLF)
   next

   //? "send stack---", t_oDebugInfo['__dbgEntryLevel'], nLevel
   //for i:=len(aStack) to 1 step -1
   //	? "memoStack",i,aStack[i,HB_DBG_CS_LEVEL],(nLevel-aStack[i,HB_DBG_CS_LEVEL]),aStack[i,HB_DBG_CS_MODULE],aStack[i,HB_DBG_CS_LINE]
   //next
   //for i:=start to d
   //	if (n:=aScan(aStack,{|x| (nLevel-x[HB_DBG_CS_LEVEL])==i}))>0
   //		? "sendStack",i,aStack[n,HB_DBG_CS_MODULE], ProcLine(i), "*"
   //	else
   //		? "sendStack",i,procFile(i), ProcLine(i)
   //	endif
   //next
return

static function formatString(value)
   value=StrTran(value,e"\n","\$\n")
   value=StrTran(value,e"\r","\$\r")
   if at('"',value)==0
      value='"'+value+'"'
   elseif at("'",value)==0
      value="'"+value+"'"
   elseif at("[",value)==0
      value="["+value+"]" //i don't like it decontexted
   else
      value='e"'+StrTran(value,'"','\"')+'"'
   endif
return hb_StrToUTF8(value)

static function format(value)
   switch valtype(value)
      case "U"
         return "nil"
      case "C"
      case "M"
         return formatString(value)
      case "N"
         return alltrim(str(value))
      case "L"
         return iif(value,".T.",".F.")
   #ifdef __XHARBOUR__
      case "D"
         return '{^ '+strTran(left(hb_TsToStr(value),10),"-","/")+' }'
      case "T"
         return '{^ '+strTran(hb_TsToStr(value),"-","/")+' }'
   #else
      case "D"
         return 'd"'+left(hb_TsToStr(value),10)+'"'
      case "T"
         return 't"'+hb_TsToStr(value)+'"'
   #endif
      case "A"
      case "H"
         return alltrim(str(len(value)))
      case "B"
         return "{|| ...}"
      case "O"
         //return value:ClassName()+" "+alltrim(str(len(value)))
         return value:ClassName()+" "+alltrim(str(len(__objGetMsgList(value,.T.,HB_MSGLISTALL))))
      case "P"
         return "Pointer"
      case "S"
         RETURN "@" + value:name + "()"
      endswitch
return ""

static function GetStackId(level,aStack)
   local l := __DEBUGITEM()['__dbgEntryLevel'] - level
   if __DEBUGITEM()['inError']
      l -= 1
   endif
   if empty(aStack)
      aStack := __DEBUGITEM()['aStack']
   endif
return AScan( aStack, {| a | a[ HB_DBG_CS_LEVEL ] == l } )

static function GetStackAndParams(cParams, aStack)
   local aParams := hb_aTokens(cParams,":")
   local iStack
   local iStart := val(aParams[2])
   local iCount := val(aParams[3])
   local idx := val(aParams[1])
   local l := __DEBUGITEM()['__dbgEntryLevel'] - idx
   iStack := GetStackId(idx,aStack)
return {iStack, iStart, iCount,l,idx} //l and idx used by sendFromInfo

static procedure sendLocals(cParams,prefix)
   LOCAL t_oDebugInfo := __DEBUGITEM()
   local aStack := t_oDebugInfo['aStack']
   local aParams := GetStackAndParams(cParams,aStack)
   local iStack := aParams[1]
   local iStart := aParams[2]
   local iCount := aParams[3]
   local iLevel := __dbgProcLevel()
   local i, aInfo, value, cLine
   //? "sendLocals ", cParams, alltrim(str(aParams[5])), iStack, iLevel, t_oDebugInfo['__dbgEntryLevel']
   hb_inetSend(t_oDebugInfo['socket'],prefix+" "+alltrim(str(aParams[5]))+CRLF)
   if iStack>0
      if iCount=0
         iCount := len(aStack[iStack,HB_DBG_CS_LOCALS])
      endif
      for i:=iStart to iStart+iCount
         if(i>len(aStack[iStack,HB_DBG_CS_LOCALS]))
            exit
         endif
         aInfo := aStack[iStack,HB_DBG_CS_LOCALS,i]
         value := __dbgVMVarLGet( iLevel-aInfo[ HB_DBG_VAR_FRAME ], aInfo[ HB_DBG_VAR_INDEX ] )
         // LOC:LEVEL:IDX::
         cLine := left(prefix,3) + ":" + alltrim(str(aInfo[ HB_DBG_VAR_FRAME ])) + ":" + ;
               alltrim(str(aInfo[ HB_DBG_VAR_INDEX ])) + "::" + ;
               aInfo[HB_DBG_VAR_NAME] + ":" + valtype(value) + ":" + format(value)
         hb_inetSend(t_oDebugInfo['socket'],cLine + CRLF )
      next
   endif
   hb_inetSend(t_oDebugInfo['socket'],"END"+CRLF)
return

static procedure sendStatics(cParams,prefix)
   LOCAL t_oDebugInfo := __DEBUGITEM()
   local aStack := t_oDebugInfo['aStack']
   // Module metadata is process-shared (only main runs _INITSTATICS at
   // startup, so per-thread aModules wouldn't see anything). Pull from the
   // C-level shared item directly rather than via t_oDebugInfo.
   local aModules := __DBG_SHAREDMODULES()
   local cModule, idxModule, nVarMod, nVarStack
   local aParams := GetStackAndParams(cParams,aStack)
   local iStack := aParams[1]
   local iStart := aParams[2]
   local iCount := aParams[3]
   local i, aInfo, value, cLine

   if iStack>0
      cModule := lower(allTrim(aStack[iStack,HB_DBG_CS_MODULE]))
      idxModule := aScan(aModules, {|v| v[1]=cModule})
   else
      idxModule := 0
   endif
   if idxModule>0
      nVarMod:=len(aModules[idxModule,4])
   else
      nVarMod:=0
   endif
   nVarStack := iif(iStack>0,len(aStack[iStack,HB_DBG_CS_STATICS]),0)
   iStart:= iif(iStart>nVarMod+nVarStack  , nVarMod+nVarStack , iStart )
   iStart:= iif(iStart<1				   , 1				   , iStart )
   iCount:= iif(iCount<1				   , nVarMod+nVarStack , iCount )

   hb_inetSend(t_oDebugInfo['socket'],prefix+" "+alltrim(str(aParams[5]))+CRLF)
   for i:=iStart to iStart+iCount
      if i<=nVarMod
         aInfo := aModules[idxModule,4,i]
      elseif i<=nVarMod+nVarStack
         aInfo := aStack[iStack,HB_DBG_CS_STATICS,i-nVarMod]
      else
         exit
      endif
      value := __dbgVMVarSGet( aInfo[ HB_DBG_VAR_FRAME ], aInfo[ HB_DBG_VAR_INDEX ] )
      // LOC:LEVEL:IDX::
      cLine := left(prefix,3) + ":"+alltrim(str(iStack))+":" + alltrim(str(i)) + "::" + ;
             aInfo[HB_DBG_VAR_NAME] + ":" + valtype(value) + ":" + format(value)
      hb_inetSend(t_oDebugInfo['socket'],cLine + CRLF )
   next
   hb_inetSend(t_oDebugInfo['socket'],"END"+CRLF)
return

static procedure sendWorkAreas(cParams,prefix)
   LOCAL t_oDebugInfo := __DEBUGITEM()
   local aParams := hb_aTokens(cParams,":")
   local iStart := val(aParams[2])
   local iCount := val(aParams[3]), iEnd
   local nArea, idxSend
   local nCurrent := Select()

   hb_inetSend(t_oDebugInfo['socket'],prefix+CRLF)
   //hb_inetSend(t_oDebugInfo['socket'],"END"+CRLF)
   iStart := iif(iStart<1				   , 1  , iStart )
   iCount := iif(iCount<1				   , 65535 , iCount )
   iEnd := iStart+iCount
   idxSend := 1
   if sendAreaInfo(t_oDebugInfo, nCurrent, idxSend>=iStart)
      idxSend++
   endif
   FOR nArea := 1 TO 65535
      if nArea!=nCurrent
         if sendAreaInfo(t_oDebugInfo, nArea, idxSend>=iStart)
            idxSend++
            if idxSend>iEnd
               exit
            endif
         endif
      endif
   next
   hb_inetSend(t_oDebugInfo['socket'],"END"+CRLF)
return

static func sendAreaInfo(t_oDebugInfo, nArea, lSend)
   LOCAL cAlias, cLine
   cAlias := Alias(nArea)
   if !empty(cAlias)
      if lSend
         // AREA:Alias:Area:fCount:recno:reccount:scope:
         cLine := "AREA:"+ cAlias+":"
         cLine += hb_ntos(nArea)+":"
         cLine += hb_ntos((nArea)->(FCount()))+":"
         cLine += hb_ntos((nArea)->(RecNo()))+":"
         cLine += hb_ntos((nArea)->(RecCount()))+":"
         cLine += (nArea)->(OrdName(IndexOrd()))+":"
         hb_inetSend(t_oDebugInfo['socket'], cLine+CRLF)
      endif
      return .T.
   endif
return .F.

static procedure sendArea(cParams,prefix)
   LOCAL t_oDebugInfo := __DEBUGITEM()
   local aParams := hb_aTokens(cParams,":")
   local iStart := val(aParams[2]), i
   local iCount := val(aParams[3]), iEnd, value
   local nArea, /*idxSend, cAlias, */cLine, nColCount

   hb_inetSend(t_oDebugInfo['socket'],prefix+CRLF)
   nArea := Val(substr(prefix,5))
   nColCount := (nArea)->(FCount())
   if nColCount==0
      hb_inetSend(t_oDebugInfo['socket'],"END"+CRLF)
      return
   endif
   iStart := iif(iStart>nColCount   , nColCount , iStart )
   iStart := iif(iStart<1           , 1         , iStart )
   iCount := iif(iCount<1           , nColCount , iCount )
   iEnd := iStart+iCount-1
   iEnd := iif(iEnd>nColCount, nColCount, iEnd)
   //idxSend := 0
   FOR i := iStart TO iEnd
      value := (nArea)->(FieldGet(i))
      cLine := prefix + ":"+hb_ntos(i)+"::" + ;
         (nArea)->(FieldName(i)) + ":" + valtype(value) + ":" + format(value)
         hb_inetSend(t_oDebugInfo['socket'],cLine + CRLF )

   next
   hb_inetSend(t_oDebugInfo['socket'],"END"+CRLF)
return

static function MyGetSta(iStack,varIndex)
   LOCAL t_oDebugInfo := __DEBUGITEM()
   local aStack := t_oDebugInfo['aStack']
   local aModules := __DBG_SHAREDMODULES()
   LOCAL cModule, idxModule
   local nVarMod, aInfo, nVarStack
   if iStack>0 .and. iStack<=len(aStack)
      nVarStack := len(aStack[iStack,HB_DBG_CS_STATICS])
      cModule := lower(allTrim(aStack[iStack,HB_DBG_CS_MODULE]))
      idxModule := aScan(aModules, {|v| v[1]=cModule})
   else
      nVarStack := 0
      idxModule := 0
   endif
   if idxModule>0
      nVarMod:=len(aModules[idxModule,4])
   else
      nVarMod:=0
   endif
   if varIndex<=nVarMod
      aInfo := aModules[idxModule,4,varIndex]
   elseif varIndex<=nVarMod+nVarStack
      aInfo := aStack[iStack,HB_DBG_CS_STATICS,varIndex-nVarMod]
   else
      return nil
   endif
return  __dbgVMVarSGet( aInfo[ HB_DBG_VAR_FRAME ], aInfo[ HB_DBG_VAR_INDEX ] )

static procedure sendFromInfo(prefix, cParams, HB_MV, lLocal)
   LOCAL t_oDebugInfo := __DEBUGITEM()
   local aStack := t_oDebugInfo['aStack']
   local nVars := __mvDbgInfo( HB_MV )
   local aParams := GetStackAndParams(cParams,aStack)
   //local iStack := aParams[1]
   local iStart := aParams[2]
   local iCount := aParams[3]
   local iLevel := aParams[4]
   local i, cLine, cName, value
   #ifdef __XHARBOUR__
      local nLocal := nVars
   #else
      local nLocal := __mvDbgInfo( HB_MV_PRIVATE_LOCAL, iLevel )
   #endif
   hb_inetSend(t_oDebugInfo['socket'],prefix+" "+alltrim(str(aParams[5]))+CRLF)
   if iCount=0
      iCount := nVars
   endif
   //? "send From Info", cParams, alltrim(str(aParams[5])), nVars, HB_MV, iLevel
   for i:=iStart to iStart+iCount
   //for i:=1 to nVars
      if i > nVars
         loop
      endif
      if HB_MV = HB_MV_PRIVATE
         if lLocal .and. i>nLocal
            loop
         endif
         if .not.  lLocal .and. i<=nLocal
            loop
         endif
      endif
      value := __mvDbgInfo( HB_MV, i, @cName )
      // PRI::i:
      cLine := left(prefix,3) + "::" + alltrim(str(i)) + "::" +;
              cName + ":" + valtype(value) + ":" + format(value)
      hb_inetSend(t_oDebugInfo['socket'],cLine + CRLF )
   next

   hb_inetSend(t_oDebugInfo['socket'],"END"+CRLF)
return

static function getValue(req)
   local aInfos := hb_aTokens(req,":")
   local v, i, aIndices, cName
   //? "getValue", req
#ifndef __XHARBOUR__
#define BEGIN_T switch aInfos[1]
#define TYPE case
#define ENDTYPE exit
#define END_T endswitch
#else
#define BEGIN_T do case
#define TYPE case aInfos[1]=
#define ENDTYPE
#define END_T endcase
#endif

   BEGIN_T
      TYPE "ERR"
         v := __DEBUGITEM()["error"]
         ENDTYPE
      TYPE "LOC"
         v := __dbgVMVarLGet(__dbgProcLevel()-val(aInfos[2]),val(aInfos[3]))
         ENDTYPE
      TYPE "STA"
         v := MyGetSta(val(aInfos[2]),val(aInfos[3]))
         ENDTYPE
      TYPE "GLO"
         v := __dbgVMVarSGet(val(aInfos[2]),val(aInfos[3]))
         ENDTYPE
      TYPE "EXT"
         v := __dbgVMVarSGet(val(aInfos[2]),val(aInfos[3]))
         ENDTYPE
      TYPE "PRI"
         v := __mvDbgInfo(HB_MV_PRIVATE,val(aInfos[3]), @cName)
         ENDTYPE
      TYPE "PUB"
         v := __mvDbgInfo(HB_MV_PUBLIC,val(aInfos[3]), @cName)
         ENDTYPE
      TYPE "EXP"
         v := evalExpression( aInfos[3], val(aInfos[2]))
      END_T
#undef BEGIN_T
#undef TYPE
#undef END_T
   // some variable changes its type during execution. mha
   req := aInfos[1]+":"+aInfos[2]+":"+aInfos[3]+":"+aInfos[4]
   if !empty(aInfos[4])
      aIndices := hb_aTokens(aInfos[4],",")
      for i:=1 to len(aIndices)
         if at(valtype(v),"AHO") == 0
            return {}
         endif
         switch(valtype(v))
            case "A"
               if val(aIndices[i])>len(v)
                  v := {}
               else
                  v:=v[val(aIndices[i])]
               endif
               exit
            case "H"
               if val(aIndices[i])>len(v)
                  v := {}
               else
                  #ifdef __XHARBOUR__
                     v := HGetValueAt(v,val(aIndices[i]))
                  #else
                     v := hb_HValueAt(v,val(aIndices[i]))
                  #endif
               endif
               exit
            case "O"
               v :=  __dbgObjGetValue(val(aInfos[2]),v,aIndices[i])
         endswitch
      next
   endif
   if at(valtype(v),"AHO") == 0
      return {}
   endif
return v

STATIC FUNCTION __dbgObjGetValue( nProcLevel, oObject, cVar )

   LOCAL xResult
   LOCAL oErr
   LOCAL t_oDebugInfo := __DEBUGITEM()
#ifdef __XHARBOUR__
   LOCAL i
#endif
  t_oDebugInfo['lInternalRun'] := .T.

#ifdef __XHARBOUR__
   TRY
     //xResult := __objSendMsg( oObject, cVar )
     xResult := __objGetValueList( oObject )
     cVar := upper(cVar)
     i:=aScan(xResult,{|x| upper(x[1])=cVar})
     if i>0
      xResult := xResult[i,2]
     else
      xResult := nil
     endif
   CATCH oErr
      xResult := oErr
   END
#else
      BEGIN SEQUENCE WITH {|| Break() }
       xResult := __dbgSENDMSG( nProcLevel, oObject, cVar )

      RECOVER
       BEGIN SEQUENCE WITH {| oErr | Break( oErr ) }
           /* Try to access variables using class code level */
            xResult := __dbgSENDMSG( 0, oObject, cVar )
         RECOVER USING oErr
           xResult := oErr
         END SEQUENCE
      END SEQUENCE
#endif
   t_oDebugInfo['lInternalRun'] := .F.
RETURN xResult

static procedure sendCoumpoundVar(req, cParams )
   local value := getValue(@req)
   local aInfos := hb_aTokens(req,":")
   local aParams := GetStackAndParams(cParams)
   local iStart := aParams[2]
   local iCount := aParams[3], nMax := len(value)
   local i, idx,vSend, cLine, aData, idx2
   LOCAL t_oDebugInfo := __DEBUGITEM()
   if valtype(value) == "O"
#ifdef __XHARBOUR__
      aData := __objGetValueList(value) // , value:aExcept())
#else
      aData :=   __objGetMsgList( value )
#endif
      nMax := len(aData)
   endif
   hb_inetSend(t_oDebugInfo['socket'],req+CRLF)
   if right(req,1)<>":"
      req+=","
   endif
   if iCount=0
      iCount := nMax
   endif

   for i:=iStart to iStart+iCount
      if i > nMax
         loop
      endif
      switch(valtype(value))
         case "A"
            idx2 := idx := alltrim(str(i))
            vSend:=value[i]
            exit
         case "H"
            #ifdef __XHARBOUR__
               vSend:=HGetValueAt(value,i)
               idx2 := format(HGetKeyAt(value,i))
            #else
               vSend:=hb_HValueAt(value,i)
               idx2 := format(hb_HKeyAt(value,i))
            #endif
            idx := alltrim(str(i))
            exit
         case "O"
            #ifdef __XHARBOUR__
               idx2 := idx := aData[i,1]
               vSend := aData[i,2] //__dbgObjGetValue(VAL(aInfos[2]),value, aData[i])
            #else
               idx2 := idx := aData[i]
               vSend := __dbgObjGetValue(VAL(aInfos[2]),value, aData[i])
            #endif
            exit
      endswitch
      cLine := req + idx + ":" + idx2 + ":" + valtype(vSend) + ":" + format(vSend)
      hb_inetSend(t_oDebugInfo['socket'],cLine + CRLF )
   next

   hb_inetSend(t_oDebugInfo['socket'],"END"+CRLF)
return

static function IsValidFileName(cModule)
   LOCAL iModule
   //? "IsValidFileName: ", cModule
   cModule := ExtractFileName(cModule)
   iModule := aScan(__DBG_SHAREDMODULES(),{|v| v[1]=cModule})
   //? cModule, iif(iModule=0," not found","found")
return iModule


static function IsValidStopLine(iModule,nLine)
   local nIdx, nInfo, tmp
   local aModules := __DBG_SHAREDMODULES()
   if nLine<aModules[iModule,2]
      return .F.
   endif
   nIdx := nLine - aModules[iModule,2]
   tmp := Int(nIdx/8)
   if tmp>=len(aModules[iModule,3])
      return .F.
   endif
   nInfo = Asc(SubStr(aModules[iModule,3],tmp+1,1))
return HB_BITAND(HB_BITSHIFT(nInfo, -(nIdx-tmp*8)),1)=1

static procedure setBreakpoint(cInfo)
   LOCAL aInfos := hb_aTokens(cInfo,":"), idLine
   local nReq, nLine, lFound, nExtra, iModule
   LOCAL t_oDebugInfo := __DEBUGITEM()
   //? " BRAEK - ", cInfo
   nReq := val(aInfos[3])
   aInfos[2] := lower(aInfos[2])
   if aInfos[1]=="-"
      // remove
      if hb_HHasKey(t_oDebugInfo['aBreaks'],aInfos[2])
         idLine := aScan(t_oDebugInfo['aBreaks'][aInfos[2]], {|v| v[1]=nReq })
         if idLine>0
            aDel(t_oDebugInfo['aBreaks'][aInfos[2]],idLine)
            aSize(t_oDebugInfo['aBreaks'][aInfos[2]],len(t_oDebugInfo['aBreaks'][aInfos[2]])-1)
         endif
      endif
      hb_inetSend(t_oDebugInfo['socket'],"BREAK:"+aInfos[2]+":"+aInfos[3]+":-1:request"+CRLF)
      //? "BREAK:"+aInfos[2]+":"+aInfos[3]+":-1:request"
      return
   endif
   if aInfos[1]<>"+"
      hb_inetSend(t_oDebugInfo['socket'],"BREAK:"+aInfos[2]+":"+aInfos[3]+":-1:invalid request"+CRLF)
      //? "BREAK:"+aInfos[2]+":"+aInfos[3]+":-1:invalid request"
      return
   endif
   iModule := IsValidFileName(@aInfos[2])
   if iModule==0
      hb_inetSend(t_oDebugInfo['socket'],"BREAK:"+aInfos[2]+":"+aInfos[3]+":-1:not found"+CRLF)
      return
   endif
   nLine := nReq
   while .not. (lFound:=IsValidStopLine(iModule,nLine))
      nLine++
      if (nLine-nReq)>2
         exit
      endif
   enddo
   if !lFound
      nLine := nReq - 1
      while .not. (lFound:=IsValidStopLine(iModule,nLine))
         nLine--
         if (nReq-nLine)>2
            exit
         endif
      enddo
   endif
   if !lFound
      hb_inetSend(t_oDebugInfo['socket'],"BREAK:"+aInfos[2]+":"+aInfos[3]+":-1:invalid"+CRLF)
      return
   endif
   if .not. hb_HHasKey(t_oDebugInfo['aBreaks'],aInfos[2])
      t_oDebugInfo['aBreaks'][aInfos[2]] := {}
   endif
   idLine := aScan(t_oDebugInfo['aBreaks'][aInfos[2]], {|v| v[1]=nLine })
   if idLine=0
      aAdd(t_oDebugInfo['aBreaks'][aInfos[2]],{nLine})
      idLine = len(t_oDebugInfo['aBreaks'][aInfos[2]])
   else
      // Re-setting a line REPLACES its condition / hit-count / logpoint extras;
      // it must not append to them. The client re-sends "+" for a line whenever
      // its breakpoint changes (that is how a condition is edited, or cleared),
      // and inBreakpoint() requires EVERY '?' extra to hold. Appending therefore
      // left the old condition in force: edit "a" to "b" and the breakpoint can
      // never fire again, because both must be true at once; clear a condition
      // and the breakpoint stays silently conditional. Truncating to {nLine}
      // drops the stale extras (and resets hit counters, which is what a
      // re-set should do anyway). See #47.
      aSize(t_oDebugInfo['aBreaks'][aInfos[2]][idLine], 1)
   endif
   nExtra := 4
   do While len(aInfos) >= nExtra
      if .not. (aInfos[nExtra] $ "?CL")
         hb_inetSend(t_oDebugInfo['socket'],"BREAK:"+aInfos[2]+":"+aInfos[3]+":-1:invalid request "+ aInfos[nExtra]+CRLF)
         //? "BREAK:"+aInfos[2]+":"+aInfos[3]+":-1:invalid request "+ aInfos[nExtra]
         return
      endif
      if aInfos[nExtra]='C' //count
         aInfos[nExtra+1] := Val(aInfos[nExtra+1])
      endif
      aAdd(t_oDebugInfo['aBreaks'][aInfos[2]][idLine],aInfos[nExtra])
      aAdd(t_oDebugInfo['aBreaks'][aInfos[2]][idLine],aInfos[nExtra+1])
      aAdd(t_oDebugInfo['aBreaks'][aInfos[2]][idLine],0)
      nExtra += 2
   enddo
   hb_inetSend(t_oDebugInfo['socket'],"BREAK:"+aInfos[2]+":"+aInfos[3]+":"+alltrim(str(nLine))+CRLF)
   //? "BREAK:"+aInfos[2]+":"+aInfos[3]+":"+alltrim(str(nLine))
return

static function inBreakpoint()
   LOCAL aBreaks := __DEBUGITEM()['aBreaks']
   LOCAL nLine := procLine(3), aBreakInfo
   local idLine
   #ifdef INAPACHE
   local cFile := ExtractFileName(FixProcFile(ProcFile(3)))
   #else
   local cFile := ExtractFileName(ProcFile(3))
   #endif
   local nExtra := 2
   LOCAL ck
   if .not. hb_HHasKey(aBreaks,cFile)
      return .F.
   endif
   idLine := aScan(aBreaks[cFile], {|v| iif(!empty(v),(aBreakInfo:=v, v[1]=nLine),.F.) })
   if idLine = 0
      return  .F.
   endif
   //? "BRK in line " + str(nLine)
   do while len(aBreakInfo) >= nExtra
      switch aBreakInfo[nExtra]
         case '?'
         #ifndef __XHARBOUR__
            BEGIN SEQUENCE WITH {|| Break() }
               ck:=evalExpression(aBreakInfo[nExtra+1],1)
            END SEQUENCE
         #else
            TRY
               ck:=evalExpression(aBreakInfo[nExtra+1],1)
            catch
            END
         #endif
            if valtype(ck)<>'L' .or. ck=.F.
               return .F.
            endif
            exit
         case 'C'
            aBreakInfo[nExtra+2]+=1
            if aBreakInfo[nExtra+2] < aBreakInfo[nExtra+1]
               return .F.
            endif
            exit
         case 'L'
            BreakLog(aBreakInfo[nExtra+1])
            return .F.
      endswitch
      nExtra +=3
   end if
return .T.

static procedure BreakLog(cMessage)
   LOCAL cResponse := "", cCur, cExpr
   LOCAL nCurly:=0, i
   for i:=1 to len(cMessage)
      cCur := subStr(cMessage,i,1)
      if nCurly=0
         if cCur = "{"
            nCurly := 1
            cExpr := ""
         else
            cResponse+=cCur
         endif
      else
         if cCur = "{"
            nCurly+=1
            cExpr+=cCur
         elseif cCur = "}"
            nCurly-=1
            if nCurly=0
               cResponse+=format(evalExpression(cExpr,1))
            endif
         else
            cExpr+=cCur
         endif
      endif
   next
   hb_inetSend(__DEBUGITEM()['socket'],"LOG:"+cResponse+CRLF)
return

static function ExtractFileName(cFileName)
   LOCAL idx
   //? "ExtractFileName before",cFileName
   #ifdef __PLATFORM__WINDOWS
      // case insensitive
      cFileName := lower(alltrim(cFileName))
   #else
      cFileName := alltrim(cFileName)
   #endif
   idx := rat(hb_osPathSeparator(), cFileName)
   if idx>0
      cFileName:=substr(cFileName,idx+1)
   endif
   //? "ExtractFileName after ",cFileName
return cFileName


//#define SAVEMODULES
static procedure AddModule(aInfo)
   local i, idx
   #ifdef SAVEMODULES
      local j, tmp, cc,fFileModules
      fFileModules := fopen("modules.dbg",1+64)
      fSeek(fFileModules,0,2)
   #endif
   for i:=1 to len(aInfo)
      aInfo[i,1] := ExtractFileName(aInfo[i,1])
      if len(aInfo[i,1])=0
         loop
      endif
      // aModules is shared across threads via __DBG_SHAREDMODULES — see
      // BEGINDUMP. Always read/write through the shared item directly.
      idx := aScan(__DBG_SHAREDMODULES(), {|v| aInfo[i,1]=v[1]})
      if idx=0
         aAdd(aInfo[i],{}) //statics
         aadd(__DBG_SHAREDMODULES(),aInfo[i])
      else
         aAdd(aInfo[i],__DBG_SHAREDMODULES()[idx,4])
         __DBG_SHAREDMODULES()[idx] := aInfo[i]
      endif

      #ifdef SAVEMODULES
         fWrite(fFileModules,aInfo[i,1]+str(aInfo[i,2])+e"\r\n")
         for j:=1 to len(aInfo[i,3])*8
            tmp := Int(j/8)
            cc := asc(substr(aInfo[i,3],tmp+1,1))
            fWrite(fFileModules,str(j+aInfo[i,2])+str(HB_BITAND(HB_BITSHIFT(cc, -(j-tmp*8)),1))+str(cc)+e"\r\n")
            //? j, HB_BITAND(HB_BITSHIFT(cc, -(j-tmp*8)),1), cc
         next
      #endif
   next
   #ifdef SAVEMODULES
      fclose(fFileModules)
   #endif
return

/* Drops every aStack frame at eval stack level nLevel or deeper.

   aStack cannot rely on HB_DBG_ENDPROC to pop frames. The VM sends ENDPROC
   for a function left through a BREAK (BEGIN SEQUENCE / RECOVER, or an error
   block that calls Break()) while the BREAK is still pending, and a pending
   BREAK aborts __dbgEntry at its first opcode, so the pop never runs. Those
   dead frames would then shadow live ones at the same level: every lookup
   scans aStack from the start, so the stack, locals, statics and expressions
   of a later call at that level would be taken from the dead function's
   frame (wrong module, and its local names laid over the live values).

   Levels in aStack only ever increase, and no frame at or above the level of
   the function now running can still be live, so trimming by level keeps
   aStack exact however frames were left. */
static procedure DropFrames(aStack, nLevel)
   LOCAL nLen := len(aStack)
   do while nLen > 0 .and. aStack[nLen,HB_DBG_CS_LEVEL] >= nLevel
      nLen--
   enddo
   aSize(aStack, nLen)
return

static procedure AddStaticModule(idx,name,frame)
   LOCAL t_oDebugInfo := __DEBUGITEM()
   local currModule := t_oDebugInfo['aStack'][len(t_oDebugInfo['aStack']),HB_DBG_CS_MODULE]
   local idxModule
   local aModules := __DBG_SHAREDMODULES()
   currModule := lower(alltrim(currModule))
   idxModule := aScan(aModules, {|v| v[1]==currModule})
   if idxModule=0
      aadd(aModules,{currModule,0,{},{}})
      idxModule := len(aModules)
   endif
   aAdd(aModules[idxModule,4],{name,idx,"S",frame})
return

static function replaceExpression(xExpr, __dbg, name, value)
   local aMatches := HB_REGEXALL("\b"+name+"\b",xExpr,.F./*CASE*/,/*line*/,/*nMat*/,/*nGet*/,.F.)
   local i, cVal
   if empty(aMatches)
      return xExpr
   endif
   aadd(__dbg, value )
   cVal := "__dbg[" + allTrim(str(len(__dbg))) +"]"
   for i:=len(aMatches) to 1 step -1
      xExpr := left(xExpr,aMatches[i,1,2]-1) + cVal + substr(xExpr,aMatches[i,1,3]+1)
   next
return xExpr

static function evalExpression( xExpr, level )
   local oErr, xResult, __dbg := {}
   local i, cName, v
   LOCAL t_oDebugInfo := __DEBUGITEM()
   local aStack := t_oDebugInfo['aStack']
   LOCAL iStack := GetStackId(level,aStack)
   local aModules := __DBG_SHAREDMODULES()
   LOCAL cModule, idxModule := 0
   if iStack>0
      cModule := lower(aStack[iStack,HB_DBG_CS_MODULE])
      idxModule := aScan(aModules, {|v| v[1]=cModule})
   endif
   ? "EXP:"+xExpr
   xExpr := strTran(xExpr,";",":")
   xExpr := strTran(xExpr,"::","self:")
   if iStack>0
      // replace all locals
      for i:=1 to len(aStack[iStack,HB_DBG_CS_LOCALS])
         xExpr := replaceExpression(xExpr, @__dbg, aStack[iStack,HB_DBG_CS_LOCALS,i,HB_DBG_VAR_NAME], ;
                  __dbgVMVarLGet(__dbgProcLevel()-aStack[iStack,HB_DBG_CS_LOCALS, i, HB_DBG_VAR_FRAME], aStack[iStack,HB_DBG_CS_LOCALS, i, HB_DBG_VAR_INDEX]))
      next
      // replace all proc statics
      for i:=1 to len(aStack[iStack,HB_DBG_CS_STATICS])
         xExpr := replaceExpression(xExpr, @__dbg, aStack[iStack,HB_DBG_CS_STATICS,i,HB_DBG_VAR_NAME], ;
                  __dbgVMVarSGet(aStack[iStack,HB_DBG_CS_STATICS, i, HB_DBG_VAR_FRAME],aStack[iStack,HB_DBG_CS_STATICS,i,HB_DBG_VAR_INDEX]))
      next
   endif
   // replace all public
   for i:=1 to __mvDbgInfo( HB_MV_PUBLIC )
      v:=__mvDbgInfo( HB_MV_PUBLIC, i, @cName )
      xExpr := replaceExpression(xExpr, @__dbg, cName, v)
   next
   // replace all private
   for i:=1 to __mvDbgInfo( HB_MV_PRIVATE )
      v:=__mvDbgInfo( HB_MV_PRIVATE, i, @cName )
      xExpr := replaceExpression(xExpr, @__dbg, cName, v)
   next
   // replace all module statics
   if idxModule>0
      for i:=1 to len(aModules[idxModule,4])
         xExpr := replaceExpression(xExpr, @__dbg, aModules[idxModule,4,i,HB_DBG_VAR_NAME], ;
                  __dbgVMVarSGet(aModules[idxModule,4,i,HB_DBG_VAR_FRAME],aModules[idxModule,4,i,HB_DBG_VAR_INDEX]))
      next
   endif
   // ******
   t_oDebugInfo['lInternalRun'] := .T.
#ifndef __XHARBOUR__
   BEGIN SEQUENCE WITH {|oErr| BREAK( oErr ) }
      xResult := Eval(&("{|__dbg| "+xExpr+"}"),__dbg)
   RECOVER USING oErr
      xResult := oErr
   END SEQUENCE
#else
   TRY
      xResult := Eval(&("{|__dbg| "+xExpr+"}"),__dbg)
   CATCH oErr
      xResult := oErr
   END
#endif
   t_oDebugInfo['lInternalRun'] := .F.
return xResult

static procedure sendExpression( xExpr )
   LOCAL xResult
   LOCAL cType, level, iDots := at(":",xExpr)
   LOCAL t_oDebugInfo := __DEBUGITEM()
   level := val(left(xExpr,iDots))
   xResult :=  evalExpression( substr(xExpr,iDots+1), level)
   if valtype(xResult)="O" .and. xResult:ClassName() == "ERROR"
      cType := "E"
      xResult := xResult:description
   else
      cType := valtype(xResult)
      xResult := format(xResult)
   ENDIF
   hb_inetSend(t_oDebugInfo['socket'],"EXPRESSION:"+alltrim(str(level))+":"+cType+":"+xResult+CRLF)
return

static procedure sendCompletition( cLine )
   LOCAL iDots := at(":",cLine), cResult:="COMPLETITION"+CRLF
   LOCAL level := val(left(cLine,iDots-1))
   LOCAL t_oDebugInfo := __DEBUGITEM()
   cLine := substr(cLine,iDots+1)
   if at(":",cLine)>0 //contains : ?
      cResult+=classSymbols(cLine,level)
   else
      cResult+=normalSymbols(cLine,level)
   endif
   cResult+="END"+CRLF
   hb_inetSend(t_oDebugInfo['socket'],cResult)
return

static func classSymbols(cLine,level)
   local oClass, aData, aMethods
   local cResult := "", i,cName, iLen
   LOCAL iDots := rat(":",cLine)
   if(iDots>0)
      oClass := evalExpression(left(cLine,iDots-1),level)
   else
      return ""
   endif
   if valtype(oClass)<>"O"
      return ""
   endif
   cLine := upper(substr(cLine, iDots+1))
   iLen := len(cLine)
   aData :=  __objGetMsgList( oClass )
   aMethods :=  __objGetMethodList( oClass )
   for i:=1 to len(aData)
      cName := aData[i]
      if iLen=0 .or. left(cName,iLen)=cLine
         cResult+="D:"+cName+CRLF
      endif
   next
   for i:=1 to len(aMethods)
      cName := aMethods[i]
      if iLen=0 .or. left(cName,iLen)=cLine
         cResult+="M:"+cName+CRLF
      endif
   next
return cResult

static func normalSymbols(cLine,level)
   LOCAL t_oDebugInfo := __DEBUGITEM()
   local aStack := t_oDebugInfo['aStack']
   local aModules := __DBG_SHAREDMODULES()
   LOCAL iLen:=len(cLine), cName
   LOCAL cResult:="", i
   LOCAL iStack := GetStackId(level,aStack)
   local cModule, idxModule
   if iStack>0
      cModule := lower(aStack[iStack,HB_DBG_CS_MODULE])
      idxModule := aScan(aModules, {|v| v[1]=cModule})
   endif
   cLine := upper(cLine)
   if iStack>0
      // returns all locals
      for i:=1 to len(aStack[iStack,HB_DBG_CS_LOCALS])
         cName := aStack[iStack,HB_DBG_CS_LOCALS,i,HB_DBG_VAR_NAME]
         if left(cName,iLen)=cLine
            cResult+="L:"+cName+CRLF
         endif
      next
      // returns all proc statics
      for i:=1 to len(aStack[iStack,HB_DBG_CS_STATICS])
         cName := aStack[iStack,HB_DBG_CS_STATICS,i,HB_DBG_VAR_NAME]
         if left(cName,iLen)=cLine
            cResult+="S:"+cName+CRLF
         endif
      next
   endif
   // returns all public
   for i:=1 to __mvDbgInfo( HB_MV_PUBLIC )
      __mvDbgInfo( HB_MV_PUBLIC, i, @cName )
      if left(cName,iLen)=cLine
         cResult+="PB:"+cName+CRLF
      endif
   next
   // returns all private
   for i:=1 to __mvDbgInfo( HB_MV_PRIVATE )
      __mvDbgInfo( HB_MV_PRIVATE, i, @cName )
      if left(cName,iLen)=cLine
         cResult+="PR:"+cName+CRLF
      endif
   next
   // returns all module statics
   if idxModule>0
      for i:=1 to len(aModules[idxModule,4])
         cName :=  aModules[idxModule,4,i,HB_DBG_VAR_NAME]
         if left(cName,iLen)=cLine
            cResult+="S:"+cName+CRLF
         endif
      next
   endif
   if len(cLine)>0
      cResult+=AddDynSymbols(cLine)
   endif
return cResult

static func AddDynSymbols(cmd)
    LOCAL uiFirst := 0,uiLast := __DynSCount()
    local uiMiddle, cCurrent, cRet := ""
    //cmd := upper(cmd)
    do while  uiFirst < uiLast
        uiMiddle = hb_bitshift(( uiFirst + uiLast ), -1)
        cCurrent := __DynSGetName(uiMiddle)
        if cCurrent==cmd
            exit
        endif
        if cCurrent<cmd
          uiLast := uiMiddle
        else
          uiFirst := uiMiddle + 1
        endif
    enddo
    do while __DynSGetName(uiMiddle)<cmd
        uiMiddle -= 1
    enddo
    for uiMiddle:= uiMiddle to 0 step -1
        cCurrent := __DynSGetName(uiMiddle)
        if left(cCurrent,len(cmd))<>cmd
            exit
      endif
      if __DynSIsFun(uiMiddle)
         cRet+="F:"+cCurrent+CRLF
      endif
    next
return cRet

STATIC PROCEDURE SetErrorType( nType )
   LOCAL t_oDebugInfo := __DEBUGITEM()
   t_oDebugInfo["errorType"] := val(nType)
   //? "errorType = ",t_oDebugInfo["errorType"]
   __DEBUGITEM(t_oDebugInfo)
return

// The value an error block returns is the recovery value: for a retryable or
// substitutable error the runtime resumes with it, and for the rest the app's
// own handler decides what happens next. This wrapper stands in for the app's
// error block while debugging, so it has to be a FUNCTION and hand that value
// straight back - swallowing it turns an error the app handles into an
// unhandled one. In a worker thread that quits the thread (the process itself
// survives), so the connection drops and the debugger reports a thread that
// only died because it was being debugged. See #50.
STATIC FUNCTION ErrorBlockCode( e )
   LOCAL t_oDebugInfo := __DEBUGITEM()
   if t_oDebugInfo["inError"]
      return nil
   endif
   //? "error with ",t_oDebugInfo["errorType"]
   if t_oDebugInfo["errorType"]==0 // 0 is no stop on error
      if !empty(t_oDebugInfo['userErrorBlock'])
         return eval(t_oDebugInfo['userErrorBlock'], e)
      endif
      return nil
   endif
   if t_oDebugInfo["errorType"]==1 .and. IsBegSeq() // 1 is no stop on error in sequence
      if !empty(t_oDebugInfo['userErrorBlock'])
         return eval(t_oDebugInfo['userErrorBlock'], e)
      endif
      return nil
   endif
   t_oDebugInfo['__dbgEntryLevel'] := __dbgProcLevel()
   if !empty(t_oDebugInfo['socket'])
      t_oDebugInfo["error"] := e
      t_oDebugInfo["inError"] := .T.
      t_oDebugInfo['lRunning'] := .F.
      //? "StopRun on error"
      hb_inetSend(t_oDebugInfo['socket'],"ERROR:"+e:Description+CRLF)
      __DEBUGITEM(t_oDebugInfo)
      CheckSocket(.T.)
   endif
   t_oDebugInfo := __DEBUGITEM()
   if !empty(t_oDebugInfo['userErrorBlock'])
      return eval(t_oDebugInfo['userErrorBlock'], e)
   endif
return nil

#ifdef INAPACHE
static function GetAppName()
   local cAppName := HB_ArgV( 0 )
  do case
   case "Darwin" $ OS()
       cAppName = "/System/Library/CoreServices/Dock.app/Contents/MacOS/Dock"
   case "Linux" $ OS()
       cAppName = "..."
  endcase
return cAppName

static function FixProcFile( cProcFile,lRemoveDriveLetter )
   local cResult := cProcFile
   if ("{SOURCE}" $ upper(cResult)) .or. ("pcode.hrb" $ lower(cResult))
      cResult := AP_FileName()
      if hb_DefaultValue(lRemoveDriveLetter,.f.)
         cResult := SubStr( cResult, At( ":", cResult ) + 1 )
     endif
   endif
return cResult
#endif

PROCEDURE __dbgEntry( nMode, uParam1, uParam2, uParam3 )
   local tmp, i
   LOCAL t_oDebugInfo, lAdd
   if nMode = HB_DBG_GETENTRY
      return
   endif
   #ifdef INAPACHE
   if nMode == HB_DBG_VMQUIT
      return
   endif
   #endif
   t_oDebugInfo := __DEBUGITEM()
   switch nMode
      case HB_DBG_MODULENAME
         if(empty(t_oDebugInfo))
            // Module metadata (line bitmaps, module statics) is process-wide
            // and accessed via __DBG_SHAREDMODULES() directly — see the
            // s_pSharedModules comment in BEGINDUMP. It's deliberately NOT
            // in t_oDebugInfo because hb_itemCopy on hashes clones the value
            // arrays rather than preserving references, which would defeat
            // sharing across threads.
            t_oDebugInfo := { ;
               'socket' =>  nil, ;
               'lRunning' =>  .F., ;
               'lInternalRun' => .F., ;
               'aBreaks' =>  {=>}, ;
               'aStack' =>  {}, ;
               'maxLevel' =>  nil, ;
               'bInitStatics' => .F., ;
               'bInitGlobals' =>  .F., ;
               'bInitLines' =>  .F., ;
               'errorBlock' => nil, ;
               'userErrorBlock' => nil, ;
               'errorType' => 1, ;
               'errorBlockHistory' => {}, ;
               'error' => nil, ;
               'inError' => .F., ;
               '__dbgEntryLevel' => 0, ;
               'timeCheckForDebug' => 0 ;
            }
            __DEBUGITEM(t_oDebugInfo)
            #ifdef SAVEMODULES
               ferase("modules.dbg")
               fclose(fcreate("modules.dbg"))
            #endif
         endif

         i := rat(":",uParam1)
         tmp := ATail(t_oDebugInfo['aStack'])
         lAdd := (empty(tmp) .or. __dbgProcLevel()-1!=tmp[HB_DBG_CS_LEVEL])
         lAdd := lAdd .or. t_oDebugInfo['bInitStatics']
         lAdd := lAdd .or. t_oDebugInfo['bInitGlobals']
         lAdd := lAdd .or. t_oDebugInfo['bInitLines']
         if lAdd
            tmp := Array(HB_DBG_CS_LEN)
         endif

#ifdef INAPACHE
         if i=0
            tmp[HB_DBG_CS_MODULE] := FixProcFile(uParam1)
            tmp[HB_DBG_CS_FUNCTION] := procName(1)
         else
            tmp[HB_DBG_CS_MODULE] := FixProcFile(left(uParam1,i-1),.t.)
            tmp[HB_DBG_CS_FUNCTION] := substr(uParam1,i+1)
         endif
#else
         if i=0
            tmp[HB_DBG_CS_MODULE] := uParam1
            tmp[HB_DBG_CS_FUNCTION] := procName(1)
         else
            tmp[HB_DBG_CS_MODULE] := left(uParam1,i-1)
            tmp[HB_DBG_CS_FUNCTION] := substr(uParam1,i+1)
         endif
#endif
         //? "moduleName",uParam1,t_oDebugInfo['maxLevel'], t_oDebugInfo['__dbgEntryLevel'], procFile(1), __dbgProcLevel()-1, lAdd

         tmp[HB_DBG_CS_LINE] := procLine(1) // line
         tmp[HB_DBG_CS_LEVEL] := __dbgProcLevel()-1 // level
         tmp[HB_DBG_CS_LOCALS] := {} // locals
         tmp[HB_DBG_CS_STATICS] := {} // statics
         #ifdef SAVEMODULES
            i := fopen("modules.dbg",1+64)
            fSeek(i,0,2)
            fWrite(i,"HB_DBG_MODULENAME "+tmp[HB_DBG_CS_MODULE]+" "+ tmp[HB_DBG_CS_FUNCTION]+e"\r\n")
            fclose(i)
         #endif
         if at("_INITSTATICS", tmp[HB_DBG_CS_FUNCTION])<>0
            tmp[HB_DBG_CS_MODULE] := ProcFile(1)
            t_oDebugInfo['bInitStatics'] := .T.
         elseif at("_INITGLOBALS", tmp[HB_DBG_CS_FUNCTION])<>0
            t_oDebugInfo['bInitGlobals'] := .T.
         elseif at("_INITLINES", tmp[HB_DBG_CS_FUNCTION])<>0
            t_oDebugInfo['bInitLines'] := .T.
         endif
         if lAdd
            DropFrames(t_oDebugInfo['aStack'], tmp[HB_DBG_CS_LEVEL])
            aAdd(t_oDebugInfo['aStack'], tmp)
            if .not. empty(t_oDebugInfo['maxLevel']) .and. t_oDebugInfo['maxLevel']<0
               t_oDebugInfo['maxLevel']-=1
            endif
         endif
         exit
      case HB_DBG_LOCALNAME
         if t_oDebugInfo['bInitGlobals']
            //? "LOCALNAME - bInitGlobals", uParam1, uParam2, uParam3, valtype(uParam1), valtype(uParam2), valtype(uParam3),  __dbgProcLevel()-1,procLine(__dbgProcLevel()-1)
         else
            aAdd(aTail(t_oDebugInfo['aStack'])[HB_DBG_CS_LOCALS], {uParam2, uParam1, "L", __dbgProcLevel()-1})
         endif
         exit
      case HB_DBG_STATICNAME
         #ifdef SAVEMODULES
            i := fopen("modules.dbg",1+64)
            fSeek(i,0,2)
            fWrite(i,"STATICNAME "+valtype(uParam1)+" "+ valtype(uParam2)+" "+valtype(uParam3)+" " + ;
                  iif(t_oDebugInfo['bInitStatics'],"InitStat","") + ;
                  iif(t_oDebugInfo['bInitGlobals'],"InitGlob","") + ;
                  e"\r\n")
            fclose(i)
         #endif

         if t_oDebugInfo['bInitStatics']
            //? "STATICNAME - bInitStatics", len(uParam1), uParam2, uParam3, valtype(uParam1), valtype(uParam2), valtype(uParam3)
            //aEval(uParam1,{|x,n| QOut(n,valtype(x),x)})
            AddStaticModule(uParam2, uParam3, uParam1)
         elseif t_oDebugInfo['bInitGlobals']
            //? "STATICNAME - bInitGlobals", uParam1, uParam2, uParam3
         else
            //? "STATICNAME", uParam1, uParam2, uParam3, valtype(uParam1), valtype(uParam2), valtype(uParam3),  __dbgProcLevel()
            //aEval(uParam1,{|x,n| QOut(n,valtype(x),x)})
            aAdd(aTail(t_oDebugInfo['aStack'])[HB_DBG_CS_STATICS], {uParam3, uParam2, "S", uParam1})
         endif
         exit
      case HB_DBG_ENDPROC
         //uParam1 := __GETLASTRETURN(12)
         //? "EndPROC", uParam1, uParam2, uParam3, valtype(uParam1), valtype(uParam2), valtype(uParam3)
         //? "EndPROC",procName(1),t_oDebugInfo['maxLevel'], t_oDebugInfo['__dbgEntryLevel'], __dbgProcLevel()
         if .not. empty(t_oDebugInfo['maxLevel'])  .and. t_oDebugInfo['maxLevel']<0
            t_oDebugInfo['maxLevel']+=1
            if t_oDebugInfo['maxLevel']==0
               //? "stopped for OUT"
               t_oDebugInfo['lRunning']:=.F.
               t_oDebugInfo['maxLevel']:=nil
            endif
         endif
         DropFrames(t_oDebugInfo['aStack'], __dbgProcLevel()-1)
         if t_oDebugInfo['bInitLines']
            // I don't like this hack, shoud be better if in case of HB_DBG_ENDPROC
            // uParam1 is the returned value, it allow to show it in watch too...
            // * Harbour is 13
            // * xHarbur is 14
            #ifdef __XHARBOUR__
               tmp := __GETLASTRETURN(14) //; ? 14,valtype(tmp),tmp
            #else
               tmp := __GETLASTRETURN(13) //; ? 13,valtype(tmp),tmp
            #endif
            AddModule(tmp)
         endif

         t_oDebugInfo['bInitStatics'] := .F.
         t_oDebugInfo['bInitGlobals'] := .F.
         t_oDebugInfo['bInitLines'] := .F.
         exit
      case HB_DBG_SHOWLINE
         //? "show line:" + procFile(1) + "("+alltrim(str(uParam1))+")", __dbgProcLevel()
         //for i:= 1 to len(t_oDebugInfo['aStack'])
         //	? i,t_oDebugInfo['aStack',i,HB_DBG_CS_FUNCTION],t_oDebugInfo['aStack',i,HB_DBG_CS_LINE]
         //next
         //TODO check if ErrorBlock is setted by user and save user's errorBlock
         if t_oDebugInfo['lInternalRun']
            exit
         endif
         t_oDebugInfo['__dbgEntryLevel'] := __dbgProcLevel()
         tmp := ErrorBlock()
         #ifndef __XHARBOUR__ //temp
             if empty(tmp) .or. empty(t_oDebugInfo['errorBlock']) .or. !(t_oDebugInfo['errorBlock']==tmp)
               //? "Error block changed " + procFile(1) + "("+alltrim(str(uParam1))+")", len(t_oDebugInfo['aStack'])
               //check if the new error block is an oldone
               i:=aScan(t_oDebugInfo['errorBlockHistory'], {|x| x[1]==tmp })
               if i>0 // it is an old one!
                  //? "OLD:" + alltrim(str(i))
                  t_oDebugInfo['userErrorBlock'] := t_oDebugInfo['errorBlockHistory',i,2]
                  t_oDebugInfo['errorBlock'] :=  t_oDebugInfo['errorBlockHistory',i,1]
               else
                  //? "NEW:" + alltrim(str(i))
                  t_oDebugInfo['userErrorBlock'] := tmp
                  t_oDebugInfo['errorBlock'] :=  {| e | ErrorBlockCode( e ) }
                  aAdd(t_oDebugInfo['errorBlockHistory'],{t_oDebugInfo['errorBlock'], tmp })
               endif
               __DEBUGITEM(t_oDebugInfo)
               ErrorBlock( t_oDebugInfo['errorBlock'] )
            endif
         #endif
         t_oDebugInfo['error'] := nil
         t_oDebugInfo['inError'] := .F.
         // anything deeper than the line now running has returned
         DropFrames(t_oDebugInfo['aStack'], __dbgProcLevel())
         t_oDebugInfo['aStack',len(t_oDebugInfo['aStack']),HB_DBG_CS_LINE] := uParam1
         CheckSocket()
         __dbgInvokeDebug(.F.)
         exit
   endswitch
return

#ifdef _DEBUGDEBUG
static proc dbgQOut(...)
   LOCAL nPar := PCOUNT()
   LOCAL cMsg := ""
   LOCAL oSocket := __DEBUGITEM()['socket']
   IF nPar == 0
         RETURN
   ENDIF
   aEval(HB_APARAMS(), {|x| cMsg += hb_ValToStr(x)+" " })
   wapi_OutputDebugString(cMsg+CRLF)
   if !empty(oSocket)
      hb_inetSend(oSocket,"LOG:"+cMsg+CRLF)
   endif
RETURN
#endif

#pragma BEGINDUMP

#include <hbapi.h>
#include <hbstack.h>
//#include <hbvmint.h>
#include <hbapiitm.h>
#if !defined( __XHARBOUR__ )
#include <hbthread.h>  /* HB_CRITICAL_NEW, hb_threadEnter/LeaveCriticalSection */
#endif
#include <stdio.h>

#if defined( HB_OS_UNIX ) || defined( __DJGPP__ )
#  include <sys/types.h>
#  include <unistd.h>
#elif defined( HB_OS_WIN )
#  include <windows.h>
#elif defined( HB_OS_OS2 ) || defined( HB_OS_DOS )
#  include <process.h>
#endif

HB_FUNC( __GETLASTRETURN )
{
   PHB_ITEM pItem = hb_stackItemFromTop( -1-hb_parni(1) );
   hb_itemReturn( HB_IS_BYREF( pItem ) ? hb_itemUnRef( pItem ) : pItem );
}

/* Per-thread storage for the debug-info hash.
 *
 * Up through Harbour-extension v1.0.11 this was a single C-level static
 * (PHB_ITEM sDebugInfo), which meant every thread of a multi-threaded
 * Harbour program shared one socket / one aStack / one breakpoint table
 * etc.  Concurrent debugger hooks from different threads would clobber
 * each other.  HB_TSD_NEW (Harbour 3.2+) gives each Harbour thread its
 * own slot, so each thread independently opens its own socket to the
 * client (see CheckSocket) and maintains its own debug state.
 *
 * xHarbour and pre-3.2 Harbour fall back to the original single-thread
 * global; multi-threaded debugging is a Harbour-3.2-only feature. */
#if !defined( __XHARBOUR__ ) && defined( HB_TSD_NEW )

static void s_dbgInfo_init( void * cargo )
{
   *( ( PHB_ITEM * ) cargo ) = NULL;
}

static void s_dbgInfo_clean( void * cargo )
{
   PHB_ITEM * ppItem = ( PHB_ITEM * ) cargo;
   if( *ppItem )
   {
      hb_itemRelease( *ppItem );
      *ppItem = NULL;
   }
}

static HB_TSD_NEW( s_dbgInfo, sizeof( PHB_ITEM ), s_dbgInfo_init, s_dbgInfo_clean );

HB_FUNC( __DEBUGITEM )
{
   PHB_ITEM * ppItem = ( PHB_ITEM * ) hb_stackGetTSD( &s_dbgInfo );
   if( !*ppItem )
   {
      *ppItem = hb_itemNew( NULL );
   }
   if( hb_pcount() > 0 )
   {
      hb_itemCopy( *ppItem, hb_param( 1, HB_IT_ANY ) );
   }
   hb_itemReturn( *ppItem );
}

/* Process-wide shared modules table.
 *
 * t_oDebugInfo is per-thread (above), but `aModules` (module name -> line
 * bitmap + module-static metadata) is identical for every thread of a
 * given program. It's populated by HB_DBG_MODULENAME / HB_DBG_STATICNAME /
 * HB_DBG_ENDPROC during the _INITLINES / _INITSTATICS phases, which run
 * once per program in the main thread before any user thread spawns.
 * Pre-1.1.0 this happened to work because t_oDebugInfo itself was a single
 * global; HB_TSD_NEW broke it because worker threads got their own (empty)
 * aModules and could no longer resolve module statics in evalExpression /
 * sendStatics / inBreakpoint (Watch panel returned "Variable does not
 * exist" for any module-level static viewed from a non-main thread). This
 * shared array restores that visibility without giving up per-thread
 * isolation for the rest of the debug state. See #34.
 *
 * Mutation happens only in main during program startup; after that all
 * accesses are reads, so no per-access locking is needed. The critical
 * section guards only the lazy first-touch allocation. */
static PHB_ITEM s_pSharedModules = NULL;
static HB_CRITICAL_NEW( s_sharedModulesMutex );

HB_FUNC( __DBG_SHAREDMODULES )
{
   hb_threadEnterCriticalSection( &s_sharedModulesMutex );
   if( !s_pSharedModules )
   {
      s_pSharedModules = hb_itemArrayNew( 0 );
   }
   hb_threadLeaveCriticalSection( &s_sharedModulesMutex );
   hb_itemReturn( s_pSharedModules );
}

#else /* xHarbour or pre-3.2 Harbour — fall back to the single-thread global */

static PHB_ITEM sDebugInfo = NULL;
HB_FUNC( __DEBUGITEM )
{
   if( !sDebugInfo )
   {
      sDebugInfo = hb_itemNew( 0 );
   }
   if( hb_pcount() > 0 )
   {
      hb_itemCopy( sDebugInfo, hb_param( 1, HB_IT_ANY ) );
   }
   hb_itemReturn( sDebugInfo );
}

/* xHarbour fallback: no MT support so a plain process-wide static suffices.
 * Provided so PRG callers can use __DBG_SHAREDMODULES() unconditionally. */
static PHB_ITEM s_pSharedModules = NULL;

HB_FUNC( __DBG_SHAREDMODULES )
{
   if( !s_pSharedModules )
   {
      s_pSharedModules = hb_itemArrayNew( 0 );
   }
   hb_itemReturn( s_pSharedModules );
}

#endif

HB_FUNC( __PIDNUM )
{
#if defined( HB_OS_WIN_CE )
   hb_retni( 0 );
#elif defined( HB_OS_WIN )
   hb_retnint( GetCurrentProcessId() );
#elif ( defined( HB_OS_OS2 ) && defined( __GNUC__ ) )
   hb_retnint( _getpid() );
#else
   hb_retnint( getpid() );
#endif
}

#ifndef __XHARBOUR__
#if !defined( _HB_API_INTERNAL_ ) && !defined( _HB_STACK_MACROS_ )
extern HB_EXPORT HB_ISIZ     hb_stackGetRecoverBase( void );
#endif

HB_FUNC( ISBEGSEQ )
{
   hb_retl( hb_stackGetRecoverBase() != 0 );
}
#else

HB_FUNC( ISBEGSEQ )
{
#ifndef _HB_API_INTERNAL_
   hb_retl( HB_FALSE );
#else
   hb_retl( HB_VM_STACK.lRecoverBase!=0 );
#endif
}

#endif

#ifdef INAPACHE
#include <hbapicls.h>
/* Written through a macro: xHarbour registers every HB_FUNC it reads inside a
 * dump block, even one the C preprocessor drops, and the link then fails. */
#define DBG_APACHE_FUNC HB_FUNC
DBG_APACHE_FUNC( __DBGSENDMSG )
{
   hb_dbg_objSendMessage( hb_parnl( 1 ), hb_param( 2, HB_IT_ANY ),
                          hb_param( 3, HB_IT_ANY ), 4 );
}
#endif

#pragma ENDDUMP
