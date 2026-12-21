# 晋遗智旅

在本机双击 start_services.bat 即可启动并重建知识库。脚本默认 Anaconda 安装在用户目录下的 anaconda3。手动启动时，在 Anaconda Prompt 进入项目目录，依次执行

    conda activate jinyou
    python data/build_rag_db.py
    python main.py

首次在新电脑上部署时，先用 conda create -n jinyou python=3.11 pip -y 创建环境，激活后执行 python -m pip install -r requirements.txt。

打开 [规划页](http://127.0.0.1:8520/student-planning) 或 [服务状态](http://127.0.0.1:8520/api/health)。用 Ctrl+C 停止前台服务。可选的 start_services.bat tickets 需要 Node.js，会通过 npx 启动 12306 MCP，端口 4123。实时车票还依赖模型和外部服务。

## 配置

已有 .env 时直接编辑，首次安装可复制 .env.example。配置 DEEPSEEK_API_KEY 和 DEEPSEEK_MODEL，模型名以账号可用列表为准，新变量优先于旧的 DEEPSEEK_MODEL_NAME。修改后重启。留空密钥可只查本地资料。有密钥时聊天会发送问题与命中资料给模型。只查本地可访问 /api/knowledge/search?q=碧村遗址 。

地图使用 BAIDU_MAP_BROWSER_AK，请在百度控制台限制来源并允许本机域名。浏览器 AK 会公开，勿填服务端密钥。

## 数据

[国务院第八批国保名单](https://www.gov.cn/zhengce/content/2019-10/16/content_5440577.htm) 中按山西省筛选的五列主表记录保存在 data/heritage.jsonl。运行 python data/build_rag_db.py --refresh 重新下载并更新快照。默认离线构建，合并前端 shanxi-attractions.js 的景点资料，排除旧门票与开放时间。国保名录不代表对外开放。

独立 SQLite 文件 data/jinyou_knowledge.sqlite3 不纳入 Git。rag_store.py 按名称和中文相邻字对检索，最多四条送入聊天模型。模型不可用时展示原始资料及来源。路线历史仍在浏览器本地。运行 python -m unittest 验证检索及模拟模型调用。

## 新版网页

首页 /、非遗馆 /heritage、主题路线 /routes、随身讲解 /guide和对话规划 /planner 由 static 目录提供。原 /student-planning、/travel-guides 分别打开规划与主题路线。原 /login 和 /chat 接口保留。使用同一个 main.py 和 8520 端口，无需另启服务。已有环境升级时运行 python -m pip install -r requirements.txt。

heritage_api.py 负责非遗业务，regional_data.py 保存文旅候选，platform_services.py 处理模型和支付。新版 /api/chat 结合非遗档案与原知识库。模型不可用时使用本地讲解或直接匹配的资料。新版 /api/plan 不查询实时火车票。

预约记录保存在 data/heritage.db，启动时自动建表。本机演示请使用模拟联系人。体验、价格、民宿和传承人信息需要核验。未配置支付宝时不支持真实付款。

## 晋小遗对话定制

首页输入想法，或在随身讲解中说“帮我规划平遥两日，去双林寺和古城”。进入 /planner 后可以继续说“去掉双林寺，想做漆器”“改成一天”或“预算改为 800 元”。也可以修改预算后直接发送。点击重新规划清空本轮偏好，刷新页面也会重置。

POST /api/plan/conversation 接收 message、budget 和上一轮 preferences。目的地与天数齐全后生成攻略；缺少信息或跨区域天数不足时返回追问和快捷回复。插问景点知识保留当前攻略。下载攻略可保存含导航链接的 UTF-8 文本。模型可用时辅助提取需求，离线按内置地点、别名和关键词匹配。按区域、天数与节奏排程，优先保留点名的项目，已知项目费用超支时提示。价格为参考，未计交通及未核实项目。原 /api/plan 保留兼容。
