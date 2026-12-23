# 晋遗智旅

在本机双击 start_services.bat 即可启动并重建知识库。脚本默认 Anaconda 安装在用户目录下的 anaconda3。手动启动时，在 Anaconda Prompt 进入项目目录，依次执行

    conda activate jinyou
    python -m rag.model
    python -m rag.build
    python main.py

首次在新电脑上部署时，先用 conda create -n jinyou python=3.11 pip -y 创建环境，激活后执行 python -m pip install -r requirements.txt。

打开 [规划页](http://127.0.0.1:8520/student-planning) 或 [服务状态](http://127.0.0.1:8520/api/health)。用 Ctrl+C 停止前台服务。关闭启动窗口或按 Ctrl+C 会同时停止本次启动的两个 MCP。仅关闭浏览器标签页不会停止服务器。

## Windows 本地服务

解压发行包到短路径，使用已装好依赖的 jinyou 环境双击 start_services.bat。发行包包含 Node 运行时及两个 MCP 的依赖，无需单独启动 npm 或 npx。源码方式需要 Node 24 或更高，首次执行 npm ci --ignore-scripts，启动脚本也会在缺少服务包时安装。用 python pack_windows.py 重建发行包，dist/NODE-LICENSE 需预先放入与 node -v 一致的官方 LICENSE，缺失时包内不附带 Node。

- 12306 MCP 通过 127.0.0.1:4123/mcp 查询城市代码、火车票。查票依赖网络，不需要模型密钥。
- 顺序思考 MCP 使用标准输入输出，不占用端口，供原有 Agent 使用。
- [查看服务状态](http://127.0.0.1:8520/api/services)。managed 由本应用管理，external 表示沿用已有服务，unavailable 表示启动失败。关闭时不停止外部服务。MCP_AUTOSTART=0 可跳过本地启动。TICKETS_MCP_URL 可指定票务地址。
- 试试“从北京到太原，明天坐高铁，去晋祠玩一天”，或先生成攻略再点“查车票和耗时”。车票仅展示查询快照，点购票链接后在铁路 12306 核实并自行下单。参考票价与站间打车费不计入项目预算。导航使用百度地图，首段依赖当前位置，站间为离线估算。

## 配置

已有 .env 时直接编辑，首次安装可复制 .env.example。配置 DEEPSEEK_API_KEY 和 DEEPSEEK_MODEL，模型名以账号可用列表为准，新变量优先于旧的 DEEPSEEK_MODEL_NAME。修改后重启。留空密钥可只查本地资料。有密钥时聊天会发送问题与命中资料给模型。只查本地可访问 /api/knowledge/search?q=碧村遗址 。

地图使用 BAIDU_MAP_BROWSER_AK，请在百度控制台限制来源并允许本机域名。浏览器 AK 会公开，勿填服务端密钥。

## 数据

[国务院第八批国保名单](https://www.gov.cn/zhengce/content/2019-10/16/content_5440577.htm) 中按山西省筛选的五列主表记录保存在 data/heritage.jsonl。运行 python data/build_rag_db.py --refresh 重新下载并更新快照。默认离线构建，合并前端 shanxi-attractions.js 的景点资料，排除旧门票与开放时间。国保名录不代表对外开放。

独立 SQLite 文件 data/jinyou_knowledge.sqlite3 不纳入 Git。默认使用 BM25 和 BGE 中文向量混合检索，最多五篇送入聊天模型。详见[五组补充资料的建库和检索评测](evaluation/README.md)。模型不可用时展示原始资料及来源。路线历史仍在浏览器本地。运行 python -m unittest 验证检索及模拟模型调用。

## 新版网页

首页 /、非遗馆 /heritage、主题路线 /routes、随身讲解 /guide和对话规划 /planner 由 static 目录提供。原 /student-planning、/travel-guides 分别打开规划与主题路线。原 /login 和 /chat 接口保留。使用同一个 main.py 和 8520 端口，无需另启服务。已有环境升级时运行 python -m pip install -r requirements.txt。

heritage_api.py 负责非遗业务，regional_data.py 保存文旅候选，platform_services.py 处理模型和支付。新版 /api/chat 结合非遗档案与原知识库。模型不可用时使用本地讲解或直接匹配的资料。新版 /api/plan 不查询实时火车票。

预约记录保存在 data/heritage.db，启动时自动建表。本机演示请使用模拟联系人。体验、价格、民宿和传承人信息需要核验。未配置支付宝时不支持真实付款。

## 晋小遗对话定制

首页输入想法，或在随身讲解中说“帮我规划平遥两日，去双林寺和古城”。进入 /planner 后可以继续说“去掉双林寺，想做漆器”“改成一天”或“预算改为 800 元”。也可以修改预算后直接发送。点击重新规划清空本轮偏好，刷新页面也会重置。

POST /api/plan/conversation 接收 message、budget 和上一轮 preferences。目的地与天数齐全后生成攻略；缺少信息或跨区域天数不足时返回追问和快捷回复。插问景点知识保留当前攻略。下载攻略可保存含导航链接的 UTF-8 文本。模型可用时辅助提取需求，离线按内置地点、别名和关键词匹配。按区域、天数与节奏排程，优先保留点名的项目，已知项目费用超支时提示。价格为参考，未计交通及未核实项目。原 /api/plan 保留兼容。

?????????????? 1000 ?????????????????????????????????????????????????????????????????????????????????????????

## 知识库维护

Windows 发行包包含 [BGE-small-zh-v1.5 的量化 ONNX 版](https://huggingface.co/Xenova/bge-small-zh-v1.5)，[原模型](https://huggingface.co/BAAI/bge-small-zh-v1.5)使用 [MIT 许可](rag/BGE-LICENSE)。源码首次启动会尝试从 Hugging Face 下载约 24 MB 的模型和分词器，失败后尝试 hf-mirror.com，文件通过 SHA-256 校验才会使用。模型和数据库均不提交 Git。打包前执行 python -m rag.model。向量推理在本地 CPU 完成，无需另启服务，在线问答仍可能把检索到的资料发送至配置的模型。

|修改目标|文件|
|---|---|
|路径、模型版本、维度|rag/config.py|
|模型下载与校验、ONNX 推理|rag/model.py、rag/encoder.py|
|数据导入、语义分块、事务建库|rag/corpus.py、rag/build.py|
|中文词项、查询扩展、BM25|rag/lexical.py|
|增量向量索引和余弦检索|rag/vectors.py|
|融合、去重与回退|rag/retrieval.py|
|来源说明和原接口兼容|rag/presentation.py、rag_store.py|

修改 data/supplement 后执行 python -m rag.build。每次重建全文索引，仅为新增或标题、正文、索引版本变化的块重新编码，同时移除已删除块。更换编码策略时同步更新 INDEX_VERSION。模型准备或向量建库失败时，启动脚本会改用 python -m rag.build --lexical-only，清空向量表并继续提供关键词检索。修复后重新启动即可恢复。

GET /api/knowledge/search 支持参数 q、limit（1 至 10）和 mode（hybrid、bm25、vector）。响应 mode 表示实际使用的模式。默认 hybrid 遇到向量服务异常会返回 bm25，显式 vector 遇到异常返回 503。可用 python -m unittest test_rag 测试索引和接口。
