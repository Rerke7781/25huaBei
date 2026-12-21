@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "ROOT=%CD%"

echo 启动晋游智绘项目服务...
echo 项目目录: %ROOT%
echo.

echo [1/2] 启动 MCP 车票查询（端口 4123，将打开新窗口）...
start "MCP-12306" /D "%ROOT%" cmd /k "npx -y 12306-mcp --port 4123"

echo [2/2] 启动后端与网页（端口 8520，将打开新窗口）...
echo      说明: 前端由 FastAPI 一并提供，无需再单独启动 frontend。
start "晋游智绘-8520" /D "%ROOT%" cmd /k "python main.py"

echo.
echo ========================================
echo  浏览器打开: http://localhost:8520
echo  MCP: http://localhost:4123
echo.
echo  若 8520 窗口报错: pip install -r requirements.txt，且本目录有 .env（含 DEEPSEEK_API_KEY）
echo  若 4123 窗口报错: 需安装 Node.js；不需要车票查询可关掉该窗口
echo ========================================
echo 按任意键关闭本窗口（服务仍在另外两个窗口运行）...
pause >nul