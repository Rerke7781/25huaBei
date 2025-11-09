# 晋游智绘 - 山西文化游智能规划系统

基于AI的山西文化深度游规划平台，专为大学生设计，提供智能对话规划、景点推荐、路线定制等功能。

## 项目结构

```
25huaBei/
├── main.py                 # FastAPI后端主程序
├── mcp_tools.py            # MCP工具集成（车票查询等）
├── mcp_config.json         # MCP服务配置
├── requirements.txt        # Python依赖
├── start_services.bat      # Windows一键启动脚本
├── .env                    # 环境变量配置（需自行创建）
└── frontendNew/            # 前端文件目录
    ├── index-ctrip.html    # 主页（携程风格）
    ├── student-planning.html # 学生规划页面（AI对话）
    ├── travel-guides.html  # 旅游攻略页面
    ├── login.html          # 登录页面
    ├── login.css           # 登录页面样式
    ├── login.js            # 登录页面脚本
    ├── style.css           # 主样式文件
    ├── images/             # 图片资源
    └── assets/             # JS组件和数据
```

## 环境配置

### 1. 安装Python依赖

```bash
pip install -r requirements.txt
```

### 2. 配置环境变量

创建 `.env` 文件，配置以下变量：

```env
# Kimi AI API密钥（必需）
KIMI_API_KEY=your_kimi_api_key_here

# 百度地图API密钥（可选，用于地图显示）
BAIDU_MAP_AK=your_baidu_map_ak_here

# HTTP代理（可选，如需要）
HTTP_PROXY=http://proxy.example.com:8080
HTTPS_PROXY=http://proxy.example.com:8080
```

### 3. 安装Node.js（用于MCP服务）

确保已安装Node.js，MCP服务会自动通过npx安装。

## 启动方式

### 方式一：使用启动脚本（推荐）

Windows系统直接运行：
```bash
start_services.bat
```

### 方式二：手动启动

1. **启动MCP服务**（车票查询功能）：
```bash
npx -y 12306-mcp --port 4123
```

2. **启动后端服务**：
```bash
python main.py
```

## 访问地址

启动成功后，访问以下地址：

- **前端主页**: http://localhost:8520
- **学生规划**: http://localhost:8520/student-planning
- **旅游攻略**: http://localhost:8520/travel-guides
- **登录页面**: http://localhost:8520/login
- **后端API健康检查**: http://localhost:8520/api/health
- **MCP服务**: http://localhost:4123

## 主要功能

1. **智能对话规划** - 基于Kimi AI的智能对话，根据用户需求生成个性化旅游路线
2. **景点推荐** - 展示山西主要文化景点，包含详细介绍和图片
3. **路线定制** - 支持多路线管理，可保存、切换、删除路线
4. **地图展示** - 集成百度地图，可视化展示景点位置和路线
5. **车票查询** - 通过MCP工具查询12306火车票信息

## 技术栈

- **后端**: FastAPI + Python
- **AI模型**: Kimi AI (Moonshot)
- **前端**: HTML + CSS + JavaScript
- **工具集成**: LangChain + MCP (Model Context Protocol)
- **地图服务**: 百度地图API

## 注意事项

1. 确保已正确配置 `KIMI_API_KEY`，否则AI对话功能无法使用
2. MCP服务需要Node.js环境，首次运行会自动安装依赖
3. 如需使用地图功能，请配置百度地图API密钥
4. 默认端口为8520，如需修改请编辑 `main.py` 文件

