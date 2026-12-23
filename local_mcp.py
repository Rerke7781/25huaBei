"""FastAPI owns only processes it starts. One stdio server per application."""
import asyncio
import json
import logging
import os
from pathlib import Path
import shutil
import subprocess
from urllib.parse import urlparse

import httpx

ROOT = Path(__file__).resolve().parent
DEFAULT_URL = "http://127.0.0.1:4123/mcp"


# 优先使用环境指定的票务地址，否则连接本地默认端口。
def ticket_url():
    return os.getenv("TICKETS_MCP_URL") or DEFAULT_URL


class Services:
    # 初始化子进程登记表、服务状态和请求序号。
    def __init__(self):
        self.children = {}
        self.status = {}
        self.seq = 0

    # 启动 Node 工具进程，隔离业务密钥并登记进程归属。
    def spawn(self, key, package, *args):
        folder = ROOT / "node_modules" / package
        binary = json.loads((folder / "package.json").read_text("utf8"))["bin"]
        entry = binary if isinstance(binary, str) else next(iter(binary.values()))
        node = ROOT / "runtime" / "node.exe"
        # Do not forward application secrets to either Node service.
        env = {k:v for k,v in os.environ.items() if not k.startswith(("DEEPSEEK_", "ALIPAY_", "BAIDU_"))}
        child = subprocess.Popen(
            [str(node) if node.exists() else shutil.which("node") or "node",
             "--require", str(ROOT / "parent_guard.cjs"), str(folder / entry), *args],
            cwd=ROOT, stdin=subprocess.PIPE, env=env,
            stdout=subprocess.PIPE if key=="thinking" else subprocess.DEVNULL,
            stderr=subprocess.DEVNULL, creationflags=getattr(subprocess,"CREATE_NO_WINDOW",0))
        self.children[key] = child

    # 经标准输入输出发送 JSON-RPC 请求，按序号匹配回复。
    def exchange(self, method, params, notify=False):
        child = self.children["thinking"]
        self.seq += 1
        data = dict(jsonrpc="2.0",method=method,params=params)
        if not notify:
            data["id"] = self.seq
        child.stdin.write((json.dumps(data)+"\n").encode())
        child.stdin.flush()
        if not notify:
            while line := child.stdout.readline():
                result = json.loads(line)
                if result.get("id")==self.seq:
                    return result["result"]
            raise EOFError

    # 完成顺序思考工具的 MCP 初始化握手。
    def init_stdio(self):
        self.exchange("initialize",dict(protocolVersion="2025-03-26",capabilities={},
                      clientInfo=dict(name="jinyou",version="1")))
        self.exchange("notifications/initialized",{},True)
        tools = self.exchange("tools/list",{})["tools"]
        self.tool_name = next(t["name"] for t in tools if "sequential" in t["name"])

    # 串行访问共享的标准输入输出通道，避免多请求串线。
    async def think(self, query):
        async with self.lock:
            if self.status.get("thinking")!="managed":
                return "本地辅助工具未启动"
            try:
                args = dict(thought=query,thoughtNumber=1,totalThoughts=1,nextThoughtNeeded=False)
                result = await asyncio.wait_for(asyncio.to_thread(self.exchange,"tools/call",
                           dict(name=self.tool_name,arguments=args)),5)
                return result["content"][0]["text"]
            except Exception:
                self.stop("thinking")
                return "本地辅助工具不可用"

    # 尝试复用已有票务服务，必要时自启并检查就绪状态。
    async def tickets(self):
        url = urlparse(ticket_url())
        if url.hostname not in ("127.0.0.1","localhost") or url.path!="/mcp":
            self.status["tickets"]="external"
            return
        port = url.port or 80
        try:
            _, writer = await asyncio.open_connection(url.hostname,port)
            writer.close()
            await writer.wait_closed()
            owned = False
        except OSError:
            self.spawn("tickets","12306-mcp","--host","127.0.0.1","--port",str(port))
            owned = True
        async with httpx.AsyncClient(timeout=1,trust_env=False) as client:
            for _ in range(40 if owned else 1):
                if owned and self.children["tickets"].poll() is not None:
                    break
                try:
                    r = await client.post(ticket_url(),headers={"Accept":"application/json, text/event-stream"},
                              json=dict(jsonrpc="2.0",id=1,method="tools/list",params={}))
                    names = {t["name"] for t in r.json()["result"]["tools"]}
                    if {"get-tickets","get-station-code-of-citys"} <= names:
                        self.status["tickets"] = "managed" if owned else "external"
                        return
                except (httpx.HTTPError,ValueError,KeyError,TypeError):
                    pass
                await asyncio.sleep(.2)
        raise RuntimeError("12306 MCP 未就绪")

    # 按环境开关并发启动两项 MCP，单项失败时允许降级。
    async def start(self):
        self.lock = asyncio.Lock()
        if os.getenv("MCP_AUTOSTART","1")=="0":
            self.status = dict(tickets="external",thinking="disabled")
            return
        # 为单项服务设置启动超时并清理失败进程。
        async def launch(key):
            try:
                if key=="tickets":
                    await asyncio.wait_for(self.tickets(),12)
                else:
                    self.spawn(key,"@modelcontextprotocol/server-sequential-thinking")
                    await asyncio.wait_for(asyncio.to_thread(self.init_stdio),6)
                    self.status[key]="managed"
            except Exception as exc:
                logging.warning("MCP %s 启动失败 %s",key,type(exc).__name__)
                self.stop(key)
        await asyncio.gather(launch("thinking"),launch("tickets"))

    # 终止登记的自管进程，超时后强制回收。
    def stop(self,key):
        child = self.children.pop(key,None)
        self.status[key]="unavailable"
        if child:
            if child.poll() is None:
                child.terminate()
                try:
                    child.wait(3)
                except subprocess.TimeoutExpired:
                    child.kill()
                    child.wait()
            child.stdin.close()
            if child.stdout:
                child.stdout.close()

    # 应用关闭时清理本实例启动的全部工具。
    def close(self):
        for key in list(self.children):
            self.stop(key)

    # 根据子进程存活情况返回当前服务状态。
    def report(self):
        status = self.status.copy()
        for key,child in self.children.items():
            if child.poll() is not None:
                status[key]="unavailable"
        return status


services = Services()

