@echo off
rem ----------------------------------------------------------------
rem  start-rupewise.bat — double-click this file to run RupeeWise.
rem  It starts the backend server and opens the website in your browser.
rem ----------------------------------------------------------------
title RupeeWise Launcher
cd /d "%~dp0"

rem RupeeWise uses port 5050. Port 3000 may belong to an old program, so we avoid it.
set "PORT=5050"

rem Stop here if another program is already using the port
netstat -ano | findstr /C:":%PORT% " | findstr /C:"LISTENING" >nul
if not errorlevel 1 (
  echo.
  echo  Port %PORT% is already in use by another program.
  echo  Close the older "RupeeWise Server" window, then run this file again.
  echo.
  pause
  exit /b 1
)

rem Node.js may be installed in the user's own folder (no admin rights needed)
if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"

rem Check that Node.js is installed
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js is not installed on this computer.
  echo  1. Go to https://nodejs.org and download the LTS version.
  echo  2. Install it, then double-click this file again.
  echo.
  pause
  exit /b 1
)

echo Starting RupeeWise server...
rem The server runs in its own window. Close that window to stop RupeeWise.
start "RupeeWise Server (close this window to stop)" cmd /k node server.js

echo Opening RupeeWise in your browser...
timeout /t 2 /nobreak >nul
start "" http://localhost:%PORT%

exit /b 0
