import json
import os
import socket
import unittest
from unittest.mock import patch, AsyncMock

from heritage_api import HERITAGE, PLACES
from itinerary import Conversation, customize
from local_mcp import Services


@patch("itinerary.deepseek", new_callable=AsyncMock, return_value=(None,"missing_key"))
class Routes(unittest.IsolatedAsyncioTestCase):
    # 构造一次行程规划调用用于断言。
    async def ask(self,text,last=None):
        last=last or {}
        question=Conversation(message=text,preferences=last.get("preferences",{}),budget=last.get("budget",1000))
        return await customize(question,HERITAGE+PLACES)

    # 检查预约流程。
    async def test_booking(self,_):
        with patch("itinerary._mcp_call") as rpc:
            plan=await self.ask("去太原晋祠两天")
            self.assertIn("导航",plan["reply"])
            start=await self.ask("查询火车票",plan)
            self.assertEqual(start["stage"],"transport")
            when=await self.ask("北京",start)
            self.assertIn("哪天",when["reply"])
            rpc.assert_not_called()
            rpc.side_effect=[
                dict(text=json.dumps({"北京":{"station_code":"BJP"},"太原":{"station_code":"TYV"}})),
                dict(text="G91 北京西 -> 太原 11:26 -> 13:59 历时：02:33\n- 二等座: 有票 218元\n- 一等座: 无票 100元")]
            result=await self.ask("明天",when)
            train=result["plan"]["transport"]["trains"][0]
            self.assertEqual(train["price"],218)
            self.assertIn("02:33",result["reply"])
            self.assertEqual(len(result["plan"]["days"]),2)
            cancel=await self.ask("只做旅游攻略",result)
            self.assertIsNone(cancel["plan"]["transport"])
            self.assertEqual(rpc.call_count,2)

    # 检查未指定景点时是否给出可选路线。
    async def test_no_stop_returns_rich_recommendations(self,_):
        result=await self.ask("".join(chr(x) for x in [0x5c71,0x897f,0x32,0x5929])+"???1000?")
        self.assertEqual(result["stage"],"suggestion")
        self.assertEqual(len(result["recommendations"]),3)
        self.assertTrue(all(item["stops"] for item in result["recommendations"]))
        selected=await self.ask("".join(chr(x) for x in [0x5e73,0x9065,0x53e4,0x57ce])+" 2"+chr(0x5929),result)
        self.assertEqual(selected["stage"],"ready")

    # 检查查票所需的车站和日期处理。
    async def test_station_and_date(self,_):
        with patch("itinerary._mcp_call",side_effect=ConnectionError):
            result=await self.ask("从北京到太原，12月28日坐高铁，玩两天")
            self.assertEqual(result["preferences"].days,2)
            self.assertEqual(result["plan"]["transport"]["status"],"unavailable")

    # 验证参考费用和交通时间的计算。
    async def test_costs(self,_):
        result=await self.ask("平遥一日游，去双林寺和平遥古城")
        self.assertIn("分钟",result["plan"]["days"][0]["items"][1]["leg"])


@unittest.skipUnless(os.getenv("RUN_MCP_TESTS"),"Local Node integration")
class Lifecycle(unittest.IsolatedAsyncioTestCase):
    # 检查 MCP 的启动、复用和退出清理。
    async def test_start_reuse_and_stop(self):
        with socket.socket() as sock:
            sock.bind(("127.0.0.1",0))
            port=sock.getsockname()[1]
        owner,guest=Services(),Services()
        with patch.dict(os.environ,{"TICKETS_MCP_URL":f"http://127.0.0.1:{port}/mcp","MCP_AUTOSTART":"1"}):
            try:
                await owner.start()
                self.assertEqual(owner.report(),{"tickets":"managed","thinking":"managed"})
                processes=list(owner.children.values())
                await guest.tickets()
                self.assertEqual(guest.report()["tickets"],"external")
                guest.close()
                self.assertIsNone(owner.children["tickets"].poll())
            finally:
                guest.close()
                owner.close()
            self.assertTrue(all(p.poll() is not None for p in processes))

