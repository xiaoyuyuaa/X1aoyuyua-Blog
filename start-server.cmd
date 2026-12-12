@echo off
chcp 65001 >nul
cd /d "%~dp0"

set "PY="
where python >nul 2>nul && set "PY=python"
if not defined PY ( where py >nul 2>nul && set "PY=py -3" )

if not defined PY (
  echo.
  echo [!] 没有找到 Python。
  echo     请安装 Python 后重试，或者用任意静态服务器打开本目录。
  echo.
  pause
  exit /b 1
)

echo.
echo   正在启动本地服务器: http://127.0.0.1:8080
echo   首次打开文章页必须用这种方式，否则浏览器读不到 .md 文件。
echo.

start "" /b %PY% -m http.server 8080
timeout /t 2 >nul
start "" http://127.0.0.1:8080

echo   服务器运行中。别关这个窗口，关掉就停了。
echo.
pause >nul
