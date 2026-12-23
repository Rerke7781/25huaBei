@echo off
cd /d "%~dp0"
call "%USERPROFILE%\anaconda3\condabin\conda.bat" activate jinyou
if errorlevel 1 goto failed
python -m rag.model
if errorlevel 1 goto lexical
python -m rag.build
if not errorlevel 1 goto services
:lexical
echo Vector index unavailable. Using BM25.
python -m rag.build --lexical-only
if errorlevel 1 goto failed
:services
if not exist "node_modules\12306-mcp\build\index.js" goto install
if exist "node_modules\@modelcontextprotocol\server-sequential-thinking\package.json" goto run
:install
call npm.cmd ci --ignore-scripts --no-audit --no-fund
if errorlevel 1 echo MCP installation failed. Continuing with local guides.
:run
python main.py
if not errorlevel 1 exit /b 0
:failed
pause
