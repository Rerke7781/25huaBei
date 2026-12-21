import asyncio
import os
import json
import logging
import httpx
from pathlib import Path
from datetime import datetime, timedelta
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, RedirectResponse
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain.agents import AgentExecutor, create_tool_calling_agent
from langchain_core.prompts import ChatPromptTemplate
from mcp_tools import load_mcp_tools_from_config

# 加载环境变量
load_dotenv()

# 项目根目录（避免从其它工作目录启动时 FileResponse 找不到 frontendNew，出现空白或 404）
BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR / "frontendNew"

# DeepSeek（OpenAI 兼容），见 https://api-docs.deepseek.com/
DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY")
DEEPSEEK_BASE_URL = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com").rstrip("/")
DEEPSEEK_MODEL = os.getenv("DEEPSEEK_MODEL", "deepseek-chat")

# --- 初始化 ---
app = FastAPI()
logging.basicConfig(level=logging.INFO)

# CORS：allow_origins=["*"] 时 allow_credentials 必须为 False，否则浏览器会拦截 fetch（表现为 Failed to fetch）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 网络连接检查函数S
async def check_network_connection():
    """检查网络连接状态"""
    try:
        # 配置代理
        proxies = {}
        http_proxy = os.getenv("HTTP_PROXY") or os.getenv("http_proxy")
        https_proxy = os.getenv("HTTPS_PROXY") or os.getenv("https_proxy")
        
        if http_proxy:
            proxies["http://"] = http_proxy
        if https_proxy:
            proxies["https://"] = https_proxy
            
        if not DEEPSEEK_API_KEY:
            return False
        async with httpx.AsyncClient(timeout=5.0, proxies=proxies) as client:
            # 官方文档：GET /models（https://api-docs.deepseek.com/api/list-models/）
            response = await client.get(
                f"{DEEPSEEK_BASE_URL}/models",
                headers={"Authorization": f"Bearer {DEEPSEEK_API_KEY}"},
            )
            return response.status_code == 200
    except Exception as e:
        logging.warning(f"网络连接检查失败: {e}")
        return False

# --- 加载 MCP 工具 ---
# 这是关键一步：在程序启动时就加载好所有工具
try:
    mcp_tools = load_mcp_tools_from_config(str(BASE_DIR / "mcp_config.json"))
    logging.info(f"成功加载 {len(mcp_tools)} 个MCP工具。")
except Exception as e:
    logging.error(f"加载MCP工具失败: {e}")
    mcp_tools = []

# --- 初始化 Langchain Agent ---
# DeepSeek OpenAI 兼容接口（https://api-docs.deepseek.com/）
# 环境变量：DEEPSEEK_API_KEY（必填）；DEEPSEEK_MODEL（可选，默认 deepseek-chat）；DEEPSEEK_BASE_URL（可选）

# 配置代理
http_proxy = os.getenv("HTTP_PROXY") or os.getenv("http_proxy")
https_proxy = os.getenv("HTTPS_PROXY") or os.getenv("https_proxy")

if not DEEPSEEK_API_KEY:
    logging.warning("未设置 DEEPSEEK_API_KEY：对话接口将无法调用模型，请在 .env 中配置。")

# OpenAI 同步客户端不允许 api_key=None，未配置时用占位符以便服务能启动；真实请求在 /chat 里仍会先检查 DEEPSEEK_API_KEY
_LLM_INIT_KEY = DEEPSEEK_API_KEY or "sk-placeholder-set-DEEPSEEK_API_KEY-in-env-file"

llm = ChatOpenAI(
    model=DEEPSEEK_MODEL,
    api_key=_LLM_INIT_KEY,
    base_url=DEEPSEEK_BASE_URL,
    temperature=0.3,  # 稍微提高温度以获得更快的响应
    streaming=False,
    max_tokens=4000,  # 增加token限制以支持完整回复
    timeout=60,  # 增加超时时间到60秒
    max_retries=2,  # 减少重试次数
    # 配置代理 - 使用同步客户端
    http_client=httpx.Client(
        proxies={
            "http://": http_proxy,
            "https://": https_proxy
        } if http_proxy or https_proxy else None,
        timeout=60.0
    ) if (http_proxy or https_proxy) else None
)

# 动态生成包含当前日期的prompt
def create_agent_with_current_date():
    today = datetime.now()
    tomorrow = today + timedelta(days=1)
    day_after_tomorrow = today + timedelta(days=2)
    
    system_prompt = f"""你是山西文化游智能规划助手。请高效完成用户的旅游规划需求。

**执行步骤（严格按照顺序，完成即停止）**：
1. 解析用户需求，确定：出发地、目的地、出发日期
   - 日期转换：今天是{today.strftime('%Y-%m-%d')}，"明天"={tomorrow.strftime('%Y-%m-%d')}，"后天"={day_after_tomorrow.strftime('%Y-%m-%d')}
   - 注意：如果目的地是景点名（如"悬空寺"），需要转换为对应的城市名（如"大同"）

2. **只调用这两个工具，不要使用其他工具**：
   a. 调用 get_station_codes 工具一次，获取出发地和目的地的车站代码
      - 输入格式：{{{{"citys": "出发地|目的地"}}}}，例如：{{{{"citys": "北京|大同"}}}}
   
   b. 调用 get_tickets 工具一次，查询火车票
      - 输入格式：{{{{"fromStation": "车站代码", "toStation": "车站代码", "date": "YYYY-MM-DD"}}}}
      - 使用步骤a返回的车站代码

3. **关键：获得车票查询结果后，立即停止所有工具调用，直接生成最终回复**
   - ✅ 获得 get_tickets 的返回结果后，立即停止
   - ❌ 不要调用 sequential_thinking 或其他工具
   - ❌ 不要重复调用 get_station_codes 或 get_tickets
   - ❌ 不要再查询任何信息
   - ✅ 直接基于已获得的信息生成完整规划

**停止条件（满足任一条件即停止工具调用）**：
- ✅ 已调用 get_tickets 并获得结果
- ✅ 已获得出发地和目的地的车站代码
- ❌ 不要重复调用相同工具
- ❌ 不要在获得车票信息后继续调用工具

**回复格式（必须包含以下所有部分）**：
# 📍 [出发地]到[目的地]旅游规划

## 🚄 交通方案
[详细列出查询到的火车班次、出发时间、到达时间、价格。说明从车站到景点的交通方式（打车/公交）和预计时间]

## ⏰ 时间安排
[详细的时间规划：
- 出发时间
- 到达时间
- 景点游览时长（建议X小时）
- 各点位之间的转站时间（如：从A到B步行X分钟）
- 返程时间安排]

## 🏛️ 景点介绍
[包括：
- 景点的文化价值和历史意义
- 游览建议和最佳游览路线
- 门票价格和购票建议（特别说明学生优惠）
- 附近推荐的山西美食打卡点
- 多做一些美食推荐和特色菜品]

## ⚠️ 重要提醒
[注意事项，如：
- 天气提醒
- 交通提醒
- 携带物品建议
- 其他实用信息]

**关键要求**：
1. 必须明确提及所有景点名称（便于地图标记）
2. 获得车票信息后立即生成回复，不要继续调用工具
3. 一次性完成完整规划，避免多轮对话
4. 如果工具返回了数据，即使数据不完整，也要基于已有数据生成回复"""

    prompt = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        ("user", "{input}"),
        ("placeholder", "{agent_scratchpad}"),
    ])
    
    agent = create_tool_calling_agent(llm, mcp_tools, prompt)
    return AgentExecutor(
        agent=agent, 
        tools=mcp_tools, 
        verbose=True,
        max_iterations=20,  # 增加迭代次数以支持完整查询流程（查询车站代码+查询车票+生成回复）
        max_execution_time=120,  # 增加执行时间到120秒
        handle_parsing_errors=True,  # 处理解析错误
        return_intermediate_steps=True  # 返回中间步骤以便诊断和错误处理
    )

# 创建Agent执行器
agent_executor = create_agent_with_current_date()


# --- API 端点 ---
@app.get("/")
async def root():
    """主页 - 新的携程风格首页"""
    return FileResponse(FRONTEND_DIR / "index-ctrip.html")

@app.get("/index")
async def index():
    """主页别名"""
    return FileResponse(FRONTEND_DIR / "index-ctrip.html")

@app.get("/home")
async def home():
    """主页别名"""
    return FileResponse(FRONTEND_DIR / "index-ctrip.html")

@app.get("/student-planning")
async def student_planning():
    """学生规划页面 - AI智能规划助手"""
    return FileResponse(
        FRONTEND_DIR / "student-planning.html",
        headers={
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
        },
    )

@app.get("/travel-guides")
async def travel_guides():
    """旅游攻略页面"""
    return FileResponse(FRONTEND_DIR / "travel-guides.html")

@app.get("/login")
async def login():
    """登录页面"""
    return FileResponse(FRONTEND_DIR / "login.html")


@app.get("/login.css")
async def login_css():
    """登录页样式（页面内为相对路径 /login.css）"""
    return FileResponse(FRONTEND_DIR / "login.css")


@app.get("/login.js")
async def login_js():
    """登录页脚本"""
    return FileResponse(FRONTEND_DIR / "login.js")

# 处理旧的.html路径，重定向到新路由
@app.get("/index.html")
async def index_html_redirect():
    """重定向旧的index.html到新路由"""
    return RedirectResponse(url="/", status_code=301)

@app.get("/index-ctrip.html")
async def index_ctrip_redirect():
    """重定向index-ctrip.html到根路由"""
    return RedirectResponse(url="/", status_code=301)

@app.get("/student-planning.html")
async def student_planning_html_redirect():
    """重定向旧的student-planning.html到新路由"""
    return RedirectResponse(url="/student-planning", status_code=301)

@app.get("/travel-guides.html")
async def travel_guides_html_redirect():
    """重定向旧的travel-guides.html到新路由"""
    return RedirectResponse(url="/travel-guides", status_code=301)

@app.get("/login.html")
async def login_html_redirect():
    """重定向旧的login.html到新路由"""
    return RedirectResponse(url="/login", status_code=301)

# --- 静态文件服务 ---
# 挂载新的前端静态文件目录（绝对路径，避免工作目录不对）
app.mount("/frontendNew", StaticFiles(directory=str(FRONTEND_DIR)), name="frontendNew")
# 首页等路由在站点根路径 / ，HTML 里使用 images/xxx 会请求 /images/xxx，需单独挂载
_images_dir = FRONTEND_DIR / "images"
if _images_dir.is_dir():
    app.mount("/images", StaticFiles(directory=str(_images_dir)), name="site_images")

@app.get("/api/config")
async def get_config():
    """获取前端配置信息"""
    # 尝试多个可能的环境变量名
    baidu_ak = (
        os.getenv("BAIDU_MAP_BROWSER_AK") or 
        os.getenv("BAIDU_MAP_AK") or 
        os.getenv("BAIDU_AK") or
        ""
    )
    
    logging.info(f"百度地图API密钥状态: {'已配置' if baidu_ak else '未配置'}")
    
    return {
        "baidu_map_browser_ak": baidu_ak,
        "baidu_map_ak": baidu_ak,  # 兼容旧字段名
        "baidu_map_style_id": os.getenv("BAIDU_MAP_STYLE_ID", "")
    }

@app.get("/api/health")
async def health_check():
    """健康检查端点"""
    network_ok = await check_network_connection()
    return {
        "status": "healthy" if network_ok else "degraded",
        "network_connection": network_ok,
        "deepseek_api_configured": bool(DEEPSEEK_API_KEY),
        "mcp_tools_loaded": len(mcp_tools) if mcp_tools else 0
    }

@app.post("/chat")
async def chat(request: Request):
    """
    重构后的Agent聊天端点
    """
    try:
        data = await request.json()
        user_message = data.get("message")

        if not user_message:
            raise HTTPException(status_code=400, detail="未提供消息")

        logging.info(f"接收到用户消息: {user_message}")

        if not DEEPSEEK_API_KEY:
            return {
                "reply": "未检测到 DEEPSEEK_API_KEY：请在项目根目录的 .env 中写入密钥（DEEPSEEK_API_KEY=sk-...），"
                "保存后重新运行 python main.py，再试一次。"
            }

        # 添加重试机制的Agent调用
        max_retries = 3
        retry_delay = 2  # 秒
        
        for attempt in range(max_retries):
            try:
                response = await agent_executor.ainvoke({"input": user_message})
                break  # 成功则跳出循环
            except Exception as e:
                logging.warning(f"第 {attempt + 1} 次尝试失败: {str(e)}")
                if attempt < max_retries - 1:
                    logging.info(f"等待 {retry_delay} 秒后重试...")
                    await asyncio.sleep(retry_delay)
                    retry_delay *= 2  # 指数退避
                else:
                    # 最后一次尝试失败，返回友好的错误信息（与日志中的真实异常对应排查）
                    err_raw = str(e)
                    err = err_raw.lower()
                    error_msg = "网络连接出现问题，请检查网络连接后重试。"
                    if "connection error" in err or "connecterror" in err or "connection refused" in err:
                        error_msg = "无法连接到AI服务，请检查网络连接或稍后重试。"
                    elif (
                        "api key" in err
                        or "401" in err_raw
                        or "403" in err_raw
                        or "402" in err_raw
                        or "unauthorized" in err
                        or "authentication" in err
                        or "invalid_api_key" in err
                        or "incorrect api key" in err
                    ):
                        error_msg = (
                            "AI 接口认证失败：请核对 .env 里的 DEEPSEEK_API_KEY 是否正确、是否有多余空格或引号，"
                            "修改后务必重启服务；并登录 DeepSeek 控制台确认密钥有效、账户有余额。"
                        )
                    elif (
                        "insufficient" in err
                        or "balance" in err
                        or "quota" in err
                        or "余额" in err_raw
                        or "rate limit" in err
                        or "429" in err_raw
                    ):
                        error_msg = (
                            "AI 服务额度或频率受限：请登录 DeepSeek 控制台查看余额与用量；"
                            "若刚充值请稍后再试，或降低提问频率。"
                        )
                    logging.error(f"/chat 调用失败（已重试）: {err_raw}", exc_info=True)

                    return {"reply": f"抱歉，{error_msg}"}

        # 提取实际回复内容
        if isinstance(response, dict):
            output = response.get('output', '')
            intermediate_steps = response.get('intermediate_steps', [])
            
            # 记录中间步骤信息以便诊断
            if intermediate_steps:
                logging.info(f"Agent执行了 {len(intermediate_steps)} 个中间步骤")
                tool_usage = {}
                for i, step in enumerate(intermediate_steps, 1):
                    if len(step) >= 2:
                        tool_name = step[0].tool if hasattr(step[0], 'tool') else str(step[0])
                        tool_usage[tool_name] = tool_usage.get(tool_name, 0) + 1
                        logging.info(f"步骤 {i}: 工具={tool_name}")
                        # 记录工具输入（前100字符）
                        if hasattr(step[0], 'tool_input'):
                            tool_input_preview = str(step[0].tool_input)[:100]
                            logging.info(f"  输入: {tool_input_preview}")
                        # 记录工具输出（前200字符）
                        tool_output_preview = str(step[1])[:200] if step[1] else "无输出"
                        logging.info(f"  输出预览: {tool_output_preview}")
                
                # 总结工具使用情况
                logging.info(f"工具使用统计: {tool_usage}")
                # 检查是否有重复调用
                for tool_name, count in tool_usage.items():
                    if count > 2:
                        logging.warning(f"工具 {tool_name} 被调用了 {count} 次，可能存在重复调用")
            
            # 检查是否因为达到最大迭代次数而停止
            if output == 'Agent stopped due to max iterations.' or 'max iterations' in output.lower():
                logging.warning(f"Agent达到最大迭代次数停止。已执行 {len(intermediate_steps)} 个步骤")
                
                # 检查是否已经获取了车票信息
                has_ticket_info = False
                for step in intermediate_steps:
                    if len(step) >= 2:
                        tool_result = str(step[1])
                        if '车次' in tool_result or '火车' in tool_result or '列车' in tool_result:
                            has_ticket_info = True
                            break
                
                if has_ticket_info:
                    # 如果已经获取了车票信息，尝试基于已有信息生成回复
                    logging.info("检测到已获取车票信息，尝试生成基础回复")
                    return {
                        "reply": "已查询到车票信息，但由于处理复杂，未能完成完整规划。请稍后重试或简化查询需求。"
                    }
                else:
                    return {
                        "reply": "查询过程超时，请稍后重试或简化您的查询需求。"
                    }
            
            # 正常返回
            if output and output != 'Agent stopped due to max iterations.':
                logging.info(f"Agent成功完成，返回结果长度: {len(output)} 字符")
                return {"reply": output}
            else:
                logging.warning(f"Agent返回异常: output={output}")
                return {"reply": "抱歉，未能生成完整的旅游规划，请稍后重试。"}
        else:
            logging.warning(f"Agent返回格式异常: {type(response)}")
            return {"reply": str(response)}

    except Exception as e:

        logging.critical("!!!! EXCEPTION CAUGHT IN /chat ENDPOINT !!!!")
        logging.critical(f"!!!! Exception Type: {type(e)} !!!!")
        logging.critical(f"!!!! Exception Details: {e} !!!!")
        logging.error(f"聊天处理出错: {e}", exc_info=True) # Keep original error log
        logging.critical("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
        # --- END DIAGNOSTIC ---
        raise HTTPException(status_code=500, detail=f"服务器内部发生严重错误: {str(e)}")


# --- Uvicorn 启动入口 ---
if __name__ == "__main__":
    import uvicorn
    # 0.0.0.0 表示监听所有网卡；浏览器请勿访问 http://0.0.0.0:8520（多数环境无法打开）
    logging.info(
        "请在浏览器打开: http://127.0.0.1:8520 或 http://localhost:8520 （不要用 0.0.0.0）"
    )
    print("\n  浏览器请打开: http://127.0.0.1:8520  或  http://localhost:8520\n")
    uvicorn.run(app, host="0.0.0.0", port=8520)
