@echo off
setlocal
cd /d "%~dp0"

set "PORT=%~1"
if "%PORT%"=="" set "PORT=8765"

set "PY="
where py >nul 2>nul && set "PY=py"
if not defined PY where python >nul 2>nul && set "PY=python"

if not defined PY (
  echo.
  echo [ERROR] Python 3 was not found.
  echo Install Python from https://www.python.org/downloads/ and enable "Add Python to PATH".
  echo.
  pause
  exit /b 1
)

echo.
echo ==========================================
echo   Smart Library Recommendation System
echo ==========================================
echo   Local:    http://127.0.0.1:%PORT%/index.html
echo   LAN:      http://YOUR-IP:%PORT%/index.html
echo   Tip: run ipconfig to find your IPv4 address.
echo   Press Ctrl+C to stop the server.
echo ==========================================
echo.

start "" /b powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 1; Start-Process 'http://127.0.0.1:%PORT%/index.html'"
%PY% -m http.server %PORT% --bind 0.0.0.0
pause
