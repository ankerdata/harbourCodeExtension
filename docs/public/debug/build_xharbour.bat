@echo off
rem Builds every .prg of this folder into program.exe, ready to debug line by line.
rem Compiler: xHarbour with Borland C++ (bcc32).
rem
rem Where the compilers are. Change the two paths below, or define the
rem environment variables HB_PATH and BCC_PATH once in Windows.
if not defined HB_PATH set "HB_PATH=C:\xharbour"
if not defined BCC_PATH set "BCC_PATH=C:\BCC73"

setlocal enabledelayedexpansion
cd /d "%~dp0"

if not exist "%HB_PATH%\bin\harbour.exe" goto NOHARBOUR
if not exist "%HB_PATH%\lib\debug.lib" goto NODEBUGLIB
if not exist "%BCC_PATH%\bin\bcc32.exe" goto NOBCC
if not exist dbg_lib.prg goto NODBGLIB

if not exist obj_debug mkdir obj_debug
set "CFILES="
for %%F in (*.prg) do (
   rem the debugger code is compiled without debug information
   set "DEBUGFLAG=-b"
   if /i "%%~nF"=="dbg_lib" set "DEBUGFLAG="
   "%HB_PATH%\bin\harbour.exe" "%%F" -i"%HB_PATH%\include" -n -m !DEBUGFLAG! -q0 -oobj_debug\%%~nF.c
   if errorlevel 1 goto FAILED
   set "CFILES=!CFILES! obj_debug\%%~nF.c"
)

"%BCC_PATH%\bin\bcc32.exe" -q -tWC -nobj_debug -eprogram.exe ^
   -I"%HB_PATH%\include;%BCC_PATH%\include;%BCC_PATH%\include\windows\crtl;%BCC_PATH%\include\windows\sdk;%BCC_PATH%\include\dinkumware" ^
   -L"%HB_PATH%\lib;%BCC_PATH%\lib;%BCC_PATH%\lib\PSDK" ^
   !CFILES! vm.lib rtl.lib gtwin.lib lang.lib codepage.lib rdd.lib macro.lib pp.lib common.lib debug.lib dbfntx.lib dbfcdx.lib hbsix.lib dbffpt.lib pcrepos.lib ws2_32.lib import32.lib cw32.lib
if errorlevel 1 goto FAILED
rem -n puts every output in obj_debug: the program goes next to the sources
move /y obj_debug\program.exe program.exe >nul
if errorlevel 1 goto FAILED

echo.
echo DONE: program.exe is ready. Press F5 in VS Code.
exit /b 0

:NOHARBOUR
echo ERROR: harbour.exe not found in "%HB_PATH%\bin". Set HB_PATH.
exit /b 1
:NODEBUGLIB
echo ERROR: debug.lib not found in "%HB_PATH%\lib".
exit /b 1
:NOBCC
echo ERROR: bcc32.exe not found in "%BCC_PATH%\bin". Set BCC_PATH.
exit /b 1
:NODBGLIB
echo ERROR: dbg_lib.prg is missing in this folder. In VS Code, run the command
echo "Harbour: Get debugger code" and save the file here as dbg_lib.prg.
exit /b 1
:FAILED
echo.
echo ERROR: the build failed. Read the messages above.
exit /b 1
