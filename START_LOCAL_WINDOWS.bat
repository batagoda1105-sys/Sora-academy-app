@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Please install Node.js 24 LTS from https://nodejs.org/ first.
 pause
 exit /b 1
)
node -e "if(Number(process.versions.node.split('.')[0]) !== Math.max(24,Number(process.versions.node.split('.')[0])))process.exit(1)"
if errorlevel 1 (
 echo Please upgrade to Node.js 24 or newer.
 pause
 exit /b 1
)
echo Building Sora Academy local application...
node build.mjs
if errorlevel 1 (
 echo Build failed.
 pause
 exit /b 1
)
echo Open http://127.0.0.1:3000 in your browser.
node local.mjs --open
pause
