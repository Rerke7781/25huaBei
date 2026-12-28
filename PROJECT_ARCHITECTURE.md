# 晋遗智旅项目技术架构与演示指南

这份文档面向首次接手项目的开发 Agent、答辩成员和 PPT 制作者。先运行，再按链路阅读，最后使用演示脚本。

## 1. 项目定位

晋遗智旅是山西非遗与文化旅行助手，包含非遗数字馆、主题路线、晋小遗讲解、AI 行程定制、交通查询、地图导航和预约支付。

系统有两类智能能力。晋小遗讲解接收自由问题，检索本地 RAG 资料后调用 DeepSeek，模型不可用时返回本地资料。AI 定制路线接收目的地、天数、预算、同行人、节奏和交通需求，使用会话状态与地点目录生成日程，必要时调用 12306 MCP。两者入口不同，不能在架构图中合并成一个模块。

## 2. 总体架构

```text
浏览器 static/app.js、frontendNew/
        │ HTTP JSON
        ▼
main.py FastAPI
  ├── heritage_api.py 业务 API、生命周期、预约支付、晋小遗
  │     └── itinerary.py 路线会话、预算、交通、日程
  ├── rag/retrieval.py 混合检索
  │   ├── lexical.py 中文双字词与 BM25
  │   ├── vectors.py BGE 向量与余弦相似度
  │   └── presentation.py 来源和待核验提示
  ├── local_mcp.py 12306 与顺序思考 MCP 进程管理
  ├── mcp_tools.py 配置转 LangChain 工具
  └── platform_services.py DeepSeek、支付宝、离线讲解
```

## 3. 数据和数据库

`data/jinyou_knowledge.sqlite3` 保存 RAG 文档、Chunk、FTS5 索引和512维向量。`heritage.db` 保存预约和支付业务数据。`data/supplement/` 保存五组补充资料，`data/heritage.jsonl` 保存原有国保快照，`regional_data.py` 和 `frontendNew/assets/js/data/*.js` 保存非遗、景点和路线目录。

## 4. 启动

双击 `start_services.bat` 会激活 `jinyou`，校验 BGE 模型，运行 `python -m rag.build`，启动或复用 MCP，最后运行 `python main.py`。向量构建失败会自动使用 `python -m rag.build --lexical-only`，网页仍可使用 BM25。

```powershell
conda activate jinyou
python -m pip install -r requirements.txt
python -m rag.model
python -m rag.build
python main.py
```

主要地址是首页 `http://127.0.0.1:8520/`，规划 `http://127.0.0.1:8520/planner`，路线 `http://127.0.0.1:8520/routes`，讲解 `http://127.0.0.1:8520/guide`，健康检查 `/api/health`，MCP 状态 `/api/services`。

## 5. 关键链路

规划页采用左侧单一对话、右侧完整攻略的双栏布局。全局讲解浮窗在规划页自动隐藏，避免重复对话入口和遮挡路线内容。首轮已经包含路线和天数时，系统优先生成完整方案，票务信息作为后续可选动作补充。

### 晋小遗讲解

```text
sendChat → POST /api/chat → heritage_api.chat
→ dialogue_query 拼接最近用户历史
→ rag.retrieval.search 混合召回最多5篇
→ DeepSeek 生成回答，附带来源和待核验提示
→ 前端展示、保存历史并支持语音合成
```

### AI 定制路线

```text
requestTrip → POST /api/plan/conversation
→ plan_conversation 判断讲解问题或规划修改
→ itinerary.customize 识别地点、天数、预算、节奏
→ 缺少目的地时 route_recommendations 给可执行建议
→ 完整交通信息时 fetch_train_options 调用12306 MCP
→ 日程排程、预算汇总、交通时间估算
→ 前端展示攻略并主动询问导航、查票或购票
```

`heritage_api.lifespan()` 启动 `local_mcp.Services.start()`，退出调用 `Services.close()`。应用自己启动的服务标记为 `managed`，退出时关闭。复用的外部服务标记为 `external`，不强制关闭。`MCP_AUTOSTART=0` 可跳过自动启动。

## 6. RAG 技术链路

短文整篇保留，路线资料按正文、每日安排、预算、交通依据和待核验项拆分。`rag/build.py` 在事务中重建 FTS5 并增量更新向量。

```text
问题 + 最近4条用户历史
→ 口语意图扩展
→ BM25 候选与 BGE 向量候选
→ 加权倒数排名融合
→ 按父文档去重
→ Top 5 送给晋小遗
```

BGE-small-zh-v1.5 使用 ONNX CPU 推理，每个 Chunk 512个归一化 float32。向量缺失时混合模式回退 BM25，显式 `mode=vector` 会报告错误。

## 7. 代码阅读顺序

`start_services.bat` → `main.py` → `heritage_api.py` → `itinerary.py` → `rag/retrieval.py` → `rag/corpus.py` 和 `rag/build.py` → `local_mcp.py` → `static/app.js` → `test_*.py`。

Python 核心函数和主要前端函数已补充简短中文注释。新增 RAG 逻辑放在 `rag/`，`rag_store.py` 仅是兼容层。

## 8. 演示脚本

首页 → 探非遗打开平遥推光漆器 → 随身讲解提问“主要工序有哪些” → AI 定制路线输入“明天和对象从太原到开封玩三天，预算每人1200元” → 继续输入“想看云冈石窟，节奏慢一点” → 展示攻略、预算、休息建议 → 点击查车票或导航 → 打开健康和 MCP 状态接口。

## 9. 可用于 PPT 的真实数据

- 238篇文档，318个Chunk。
- 五组补充资料151篇，原项目87条。
- 混合检索 Recall@1 58.52%，Recall@3 88.07%，Recall@5 96.21%。
- 混合检索 Hit@1 79.55%，MRR@10 0.8701。
- BGE-small-zh-v1.5，512维，ONNX CPU推理。
- 14项自动化测试通过。

这些召回率来自当前题集，不能表述为线上回答准确率。票价、余票、开放时间和天气依赖外部服务。云冈石窟2025年承载量具体数值不在正文资料中，系统不应编造。

## 10. 给 PPT Agent 的提示

请阅读 `PROJECT_ARCHITECTURE.md`、`README.md`、`evaluation/report.md` 和代码，制作8至10页中文技术答辩 PPT。顺序使用项目定位、系统架构、RAG数据链路、晋小遗问答、AI路线规划、MCP交通、页面演示、评测、部署和局限。架构图画出浏览器、FastAPI、itinerary、rag、MCP、SQLite的关系。区分路线规则规划与RAG文化讲解。引用238篇、318个Chunk、Recall@5 96.21%和14项测试。演示页说明对话定制后可导航或去12306购票。末页列出启动命令和 `http://127.0.0.1:8520/planner`。
