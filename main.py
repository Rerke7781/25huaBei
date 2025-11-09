import asyncio
import os
import json
import logging
import httpx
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

# --- 初始化 ---
app = FastAPI()
logging.basicConfig(level=logging.INFO)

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
            
        async with httpx.AsyncClient(timeout=5.0, proxies=proxies) as client:
            # 检查Kimi API连接
            response = await client.get("https://api.moonshot.cn/v1/models", 
                                     headers={"Authorization": f"Bearer {os.getenv('KIMI_API_KEY')}"})
            return response.status_code == 200
    except Exception as e:
        logging.warning(f"网络连接检查失败: {e}")
        return False

# --- 加载 MCP 工具 ---
# 这是关键一步：在程序启动时就加载好所有工具
try:
    mcp_tools = load_mcp_tools_from_config('mcp_config.json')
    logging.info(f"成功加载 {len(mcp_tools)} 个MCP工具。")
except Exception as e:
    logging.error(f"加载MCP工具失败: {e}")
    mcp_tools = []

# --- 初始化 Langchain Agent ---
# 使用支持工具调用的模型，这里以Kimi为例
# 注意: Langchain的ChatOpenAI可以适配很多类OpenAI接口的模型

# 配置代理
http_proxy = os.getenv("HTTP_PROXY") or os.getenv("http_proxy")
https_proxy = os.getenv("HTTPS_PROXY") or os.getenv("https_proxy")

llm = ChatOpenAI(
    model="kimi-k2-turbo-preview",  # 确认你的模型标识符
    api_key=os.getenv("KIMI_API_KEY"),
    base_url="https://api.moonshot.cn/v1",
    temperature=0.3,  # 稍微提高温度以获得更快的响应
    streaming=False,
    max_tokens=1000,  # 限制最大token数以加快响应
    timeout=30,  # 设置30秒超时
    max_retries=2,  # 减少重试次数
    # 配置代理 - 使用同步客户端
    http_client=httpx.Client(
        proxies={
            "http://": http_proxy,
            "https://": https_proxy
        } if http_proxy or https_proxy else None
    ) if (http_proxy or https_proxy) else None
)

# 动态生成包含当前日期的prompt
def create_agent_with_current_date():
    today = datetime.now()
    tomorrow = today + timedelta(days=1)
    day_after_tomorrow = today + timedelta(days=2)
    
    system_prompt = f"""你是山西文化游智能规划助手。请高效完成用户的旅游规划需求。

**处理流程**：
1. 解析用户需求（出发地、目的地、时间）
2. 如需火车票信息，调用工具查询
3. 提供完整的旅游规划

**时间处理**（今天是{today.strftime('%Y-%m-%d')}）：
- "明天" = {tomorrow.strftime('%Y-%m-%d')}
- "后天" = {day_after_tomorrow.strftime('%Y-%m-%d')}

**回复格式**：
# 📍 [出发地]到[目的地]旅游规划

## 🚄 交通方案
[火车票查询结果，包含班次、时间、价格]

## ⏰ 时间安排
[详细的时间规划]

## 🏛️ 景点介绍
[目的地的文化价值和游览建议]

## ⚠️ 重要提醒
[注意事项和建议]

**要求**：
- 明确提及所有景点名称（便于地图标记）
- 提供实用的时间安排
- 包含文化背景介绍
- 一次性完成完整规划，避免多轮对话"""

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
        max_iterations=8,  # 进一步增加迭代次数支持复杂查询
        max_execution_time=40,  # 增加执行时间到40秒
        handle_parsing_errors=True  # 处理解析错误
    )

# 创建Agent执行器
agent_executor = create_agent_with_current_date()


# --- API 端点 ---
@app.get("/")
async def root():
    """主页 - 新的携程风格首页"""
    return FileResponse('frontendNew/index-ctrip.html')

@app.get("/index")
async def index():
    """主页别名"""
    return FileResponse('frontendNew/index-ctrip.html')

@app.get("/home")
async def home():
    """主页别名"""
    return FileResponse('frontendNew/index-ctrip.html')

@app.get("/student-planning")
async def student_planning():
    """学生规划页面 - AI智能规划助手"""
    return FileResponse('frontendNew/student-planning.html')

@app.get("/travel-guides")
async def travel_guides():
    """旅游攻略页面"""
    return FileResponse('frontendNew/travel-guides.html')

@app.get("/login")
async def login():
    """登录页面"""
    return FileResponse('frontendNew/login.html')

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
# 挂载新的前端静态文件目录
app.mount("/frontendNew", StaticFiles(directory="frontendNew"), name="frontendNew")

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
        "openai_api_configured": bool(os.getenv("OPENAI_API_KEY")),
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
                    # 最后一次尝试失败，返回友好的错误信息
                    error_msg = "网络连接出现问题，请检查网络连接后重试。"
                    if "Connection error" in str(e):
                        error_msg = "无法连接到AI服务，请检查网络连接或稍后重试。"
                    elif "API key" in str(e):
                        error_msg = "API配置出现问题，请联系管理员。"
                    
                    return {"reply": f"抱歉，{error_msg}"}

        # --- NEW DIAGNOSTIC CODE ---
        logging.info("--- RAW AGENT RESPONSE ---")
        logging.info(f"Type: {type(response)}")
        logging.info(f"Content: {response}")
        # --- END DIAGNOSTIC ---

        # 提取实际回复内容
        if isinstance(response, dict) and 'output' in response:
            return {"reply": response['output']}
        else:
            return {"reply": str(response)}

    except Exception as e:
        # --- NEW DIAGNOSTIC EXCEPTION BLOCK ---
        logging.critical("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
        logging.critical("!!!! EXCEPTION CAUGHT IN /chat ENDPOINT !!!!")
        logging.critical(f"!!!! Exception Type: {type(e)} !!!!")
        logging.critical(f"!!!! Exception Details: {e} !!!!")
        logging.error(f"聊天处理出错: {e}", exc_info=True) # Keep original error log
        logging.critical("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
        # --- END DIAGNOSTIC ---
        raise HTTPException(status_code=500, detail=f"服务器内部发生严重错误: {str(e)}")


# --- CORS 配置 ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Uvicorn 启动入口 ---
if __name__ == "__main__":
    import uvicorn
    # 修改为0.0.0.0以支持公网访问，端口改为8520配合Cloudflare Tunnels
    uvicorn.run(app, host="0.0.0.0", port=8520)
