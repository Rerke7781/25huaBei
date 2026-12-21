@echo off
cd /d "%~dp0"
call "%USERPROFILE%\anaconda3\condabin\conda.bat" activate jinyou
if errorlevel 1 goto failed
python data\build_rag_db.py
if errorlevel 1 goto failed
if /I "%~1"=="tickets" start "12306" cmd /k "npx -y 12306-mcp --port 4123"
python main.py
:failed
pause
