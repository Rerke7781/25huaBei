# LangChain Tool 详解

## 什么是 LangChain Tool？

**LangChain Tool** 是 LangChain 框架中的一个核心概念，它是**AI Agent 可以调用的外部工具的抽象封装**。

简单来说：
- **Tool = 给AI装上"手"**，让AI能够执行具体操作
- **Tool = 函数 + 描述**，AI通过描述理解工具功能，通过函数执行操作

---

## 为什么需要 Tool？

### AI的局限性
大语言模型（如GPT、deepseek）虽然强大，但有明显局限：

1. **知识截止日期**：训练数据有时间限制，不知道最新信息
2. **无法执行操作**：不能查询数据库、调用API、执行计算
3. **容易产生幻觉**：会编造不存在的信息

### Tool的作用
通过Tool，AI可以：
- ✅ 查询实时数据（如火车票、天气）
- ✅ 执行计算（如复杂数学运算）
- ✅ 操作外部系统（如发送邮件、查询数据库）
- ✅ 获取准确信息（避免幻觉）

---

## LangChain Tool 的组成

一个 Tool 包含三个核心要素：

```python
from langchain.tools import Tool

tool = Tool(
    name="工具名称",           # 1. 名称：AI用来识别工具
    func=执行函数,             # 2. 函数：实际执行的操作
    description="工具描述"     # 3. 描述：告诉AI这个工具是干什么的
)
```

### 1. name（名称）
- AI用来识别和调用工具的标识符
- 应该简洁明了，如 `get_tickets`、`search_web`

### 2. func（函数）
- 实际执行操作的Python函数
- 接收字符串参数，返回字符串结果
- 例如：
```python
def get_weather(city: str) -> str:
    # 调用天气API
    return f"{city}今天晴天，25度"
```

### 3. description（描述）
- **最重要的部分**！AI通过这个描述决定何时使用工具
- 应该清晰说明：
  - 工具的功能
  - 输入参数格式
  - 使用场景
- 例如：
```python
description = """
查询指定城市的天气信息。
输入：城市名称（如"北京"）
输出：天气描述和温度
使用场景：当用户询问天气时使用此工具
"""
```

---

## 在你的项目中如何使用 Tool？

### 示例：get_tickets 工具

<augment_code_snippet path="mcp_tools.py" mode="EXCERPT">
```python
def create_http_tool_function(config: dict):
    """根据配置动态创建一个用于HTTP请求的函数"""
    
    def http_request_func(tool_input: str) -> str:
        """实际执行HTTP请求的内部函数"""
        # 1. 解析输入
        data = json.loads(tool_input)
        
        # 2. 构建请求
        payload = {
            "jsonrpc": "2.0",
            "method": "tools/call",
            "params": {
                "name": config["mcp_sub_tool"],
                "arguments": data
            }
        }
        
        # 3. 发送请求
        response = requests.post(config['baseUrl'], json=payload)
        
        # 4. 返回结果
        return response.json()['result']['content'][0]['text']
    
    return http_request_func

# 包装成 LangChain Tool
tool = Tool(
    name=config['name'],              # "get_tickets"
    func=http_request_func,           # 上面定义的函数
    description=config['description'] # "查询火车票信息..."
)
```
</augment_code_snippet>

### 配置文件

<augment_code_snippet path="mcp_config.json" mode="EXCERPT">
```json
{
  "name": "get_tickets",
  "description": "使用车站电报码查询具体的火车票信息。输入参数应为一个JSON对象，包含'fromStation', 'toStation', 'date'三个键。",
  "type": "streamableHttp",
  "baseUrl": "http://localhost:4123/mcp",
  "mcp_sub_tool": "get-tickets"
}
```
</augment_code_snippet>

---

## AI 如何使用 Tool？

### 完整流程示例

```
用户输入："我想明天从太原去大同"

↓

AI分析：
- 需要查询火车票
- 我有一个工具叫 get_tickets
- 描述说它可以"查询火车票信息"
- 需要参数：fromStation, toStation, date

↓

AI决定调用工具：
tool_name = "get_tickets"
tool_input = {
    "fromStation": "TYV",
    "toStation": "DTV", 
    "date": "2025-11-15"
}

↓

LangChain执行：
result = tool.func(json.dumps(tool_input))

↓

工具返回：
"D5366次，07:30-09:45，89.5元
 K7808次，08:15-12:30，45元"

↓

AI生成回复：
"为您查询到以下车次：
1. D5366次高铁，早上7:30出发..."
```

---

## Tool 的类型

### 1. HTTP API Tool（你项目中使用的）
```python
def http_tool(query: str) -> str:
    response = requests.post(api_url, json={"query": query})
    return response.text
```

### 2. 数据库查询 Tool
```python
def db_query_tool(sql: str) -> str:
    result = database.execute(sql)
    return str(result)
```

### 3. 计算 Tool
```python
def calculator_tool(expression: str) -> str:
    result = eval(expression)  # 实际应该用安全的计算方法
    return str(result)
```

### 4. 搜索 Tool
```python
def search_tool(query: str) -> str:
    results = google_search(query)
    return results[:500]  # 返回前500字符
```

### 5. 命令行 Tool（你项目中的 sequential_thinking）
```python
def command_tool(input_text: str) -> str:
    result = subprocess.run(['command'], input=input_text, capture_output=True)
    return result.stdout
```

---

## Tool 的关键设计原则

### 1. 描述要清晰准确
```python
# ❌ 不好的描述
description = "查询信息"

# ✅ 好的描述
description = """
查询12306火车票信息。
输入格式：JSON对象，包含fromStation（出发站代码）、toStation（到达站代码）、date（日期YYYY-MM-DD）
输出格式：车次列表，包含车次号、时间、价格
使用时机：当用户需要查询火车票时
注意：必须先使用get_station_codes工具获取车站代码
"""
```

### 2. 输入输出都是字符串
```python
# Tool的函数签名
def tool_function(input: str) -> str:
    # 输入是字符串（通常是JSON格式）
    # 输出也是字符串
    pass
```

### 3. 错误处理要完善
```python
def safe_tool(input: str) -> str:
    try:
        # 执行操作
        result = do_something(input)
        return result
    except Exception as e:
        # 返回友好的错误信息
        return f"工具执行失败：{str(e)}"
```

### 4. 返回结果要简洁
```python
# ❌ 返回太多信息
return json.dumps(huge_data_object)  # 10000字符

# ✅ 返回关键信息
return f"找到3个结果：{result1}, {result2}, {result3}"  # 100字符
```

---

## 在你的项目中的实际应用

### 工具加载

<augment_code_snippet path="main.py" mode="EXCERPT">
```python
# 加载所有MCP工具
mcp_tools = load_mcp_tools_from_config('mcp_config.json')
# 返回：[Tool(name="get_station_codes"), Tool(name="get_tickets"), ...]

# 创建Agent，传入工具列表
agent = create_tool_calling_agent(llm, mcp_tools, prompt)

# 创建执行器
agent_executor = AgentExecutor(agent=agent, tools=mcp_tools)
```
</augment_code_snippet>

### AI自动选择工具

```python
# 用户输入
user_input = "明天从太原去大同"

# Agent执行
response = agent_executor.invoke({"input": user_input})

# 内部过程：
# 1. AI分析：需要查车票
# 2. AI发现：需要先获取车站代码
# 3. AI调用：get_station_codes("太原|大同")
# 4. 获得结果：{"太原":"TYV", "大同":"DTV"}
# 5. AI调用：get_tickets(fromStation="TYV", toStation="DTV", date="2025-11-15")
# 6. 获得结果：车次列表
# 7. AI生成：完整的旅游规划
```

---

## 总结

### LangChain Tool 是什么？
- **本质**：函数 + 描述的封装
- **作用**：让AI能调用外部工具
- **价值**：扩展AI能力，避免幻觉

### 三个核心要素
1. **name**：工具名称
2. **func**：执行函数
3. **description**：功能描述（最重要！）

### 在你项目中的应用
- 封装12306 API为Tool
- AI自动决定何时调用
- 获取真实车票数据
- 生成准确的旅游规划

### 类比理解
```
AI = 大脑（思考、决策）
Tool = 手（执行、操作）
LangChain = 神经系统（连接大脑和手）
```

没有Tool，AI只能"想"不能"做"；
有了Tool，AI既能"想"又能"做"！


