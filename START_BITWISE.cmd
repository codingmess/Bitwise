@echo off
setlocal
cd /d "%~dp0project"
where node >nul 2>&1 || goto :node
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)" || goto :node
node preview.mjs || goto :failed
echo Keep this window open while you study.
node --env-file-if-exists=.env server/windows.js
if errorlevel 1 goto :failed
exit /b 0
:node
echo Install Node.js 24 LTS from https://nodejs.org then run this launcher again.
goto :stop
:failed
echo Setup or startup failed. See the message above. Is BITWISE already running in another window?
:stop
pause
exit /b 1
