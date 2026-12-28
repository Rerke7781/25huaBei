import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch, AsyncMock

from fastapi.testclient import TestClient

import heritage_api
from main import app


@patch.dict("os.environ", {"MCP_AUTOSTART":"0"})
class PortalTests(unittest.TestCase):
    # 用临时数据库检查门户入口和预约写入。
    def test_booking_and_pages(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(
            heritage_api, "DB_PATH", Path(folder) / "test.db"
        ), TestClient(app) as client:
            for path in ["/", "/student-planning", "/travel-guides", "/planner"]:
                self.assertIn("/static/app.js", client.get(path).text)
            booking = client.post("/api/bookings", json={
                "item_type": "非遗体验", "item_name": "剪纸测试", "contact": "测试联系人",
                "visit_date": "2030-10-01", "people": 1, "note": "临时测试"
            })
            self.assertEqual(booking.status_code, 201, booking.text)
            self.assertEqual(client.get("/dashboard").status_code, 404)
            self.assertEqual(client.get("/api/dashboard").status_code, 404)
            with heritage_api.db() as conn:
                rows = conn.execute("SELECT item_name FROM bookings").fetchall()
            self.assertTrue(any(row["item_name"] == "剪纸测试" for row in rows))

    # 检查多轮修改能保留预算、删减地点并切换城市。
    @patch("itinerary.deepseek", new_callable=AsyncMock, return_value=(None, "missing_key"))
    def test_follow_up(self, _):
        with TestClient(app) as client:
            # 把上一轮的预算与偏好带入下一次测试请求。
            def ask(message, prior=None):
                prior = prior or {}
                response = client.post("/api/plan/conversation", json={
                    "message": message, "budget": prior.get("budget", 1200),
                    "preferences": prior.get("preferences", {})
                })
                self.assertEqual(response.status_code, 200)
                return response.json()

            start = ask("慢一点，玩两天")
            self.assertNotIn("plan", start)
            first = ask("去平遥古城、双林寺，体验漆器", start)
            self.assertEqual(len(first["plan"]["days"]), 2)
            second = ask("去掉双林寺，预算降到800元", first)
            last = ask("改成一天", second)
            self.assertEqual(last["plan"]["budget"]["total"], 800)
            self.assertEqual(len(last["plan"]["days"]), 1)
            names = [x["name"] for x in last["plan"]["days"][0]["items"]]
            self.assertEqual(names, ["平遥古城", "平遥推光漆器髹饰技艺"])
            other = ask("改去大同，想看云冈石窟", last)
            self.assertTrue(all(x["city"] == "大同" for x in other["plan"]["days"][0]["items"]))

    @patch("itinerary.deepseek", new_callable=AsyncMock, return_value=(None, "missing_key"))
    def test_follow_up_departure_time(self, _):
        with TestClient(app) as client:
            state = {}
            for message in ("从太原到开封旅游三天", "只做旅游攻略，人均预算改成900元",
                            "去掉开封鼓楼夜市，节奏慢一点", "每天晚点出发"):
                response = client.post("/api/plan/conversation", json={
                    "message": message, "budget": state.get("budget", 1200),
                    "preferences": state.get("preferences", {})})
                self.assertEqual(response.status_code, 200)
                state = response.json()
                if message.startswith("从太原"):
                    self.assertEqual(state["preferences"]["origin"], "太原")
                    # 首轮已给出路线和天数，先返回完整攻略，车票在后续动作中查询。
                    self.assertEqual(state["stage"], "ready")
                    self.assertTrue(state.get("plan", {}).get("days"))
                else:
                    self.assertEqual(state["stage"], "ready")
                    self.assertEqual(state["budget"], 900)
                self.assertEqual(state["preferences"]["areas"], ["开封"])
                self.assertEqual(state["preferences"]["days"], 3)
            self.assertIsNone(state["preferences"]["origin"])
            self.assertFalse(state["preferences"]["train_requested"])
            self.assertTrue(state["preferences"]["slow"])
            self.assertTrue(state["preferences"]["late"])
            self.assertEqual(len(state["plan"]["days"]), 3)
            for day in state["plan"]["days"]:
                self.assertEqual(day["title"], "开封")
                self.assertLessEqual(len(day["items"]), 2)
                self.assertEqual(day["items"][0]["time"], "11:00")
                self.assertNotIn("开封鼓楼夜市", [p["name"] for p in day["items"]])

    # 验证追问、插入讲解和跨区域冲突的响应。
    @patch("heritage_api.deepseek", new_callable=AsyncMock, return_value=(None, "missing_key"))
    @patch("itinerary.deepseek", new_callable=AsyncMock, return_value=(None, "missing_key"))
    def test_guide_flow(self, *_):
        with TestClient(app) as client:
            # 模拟网页连续提交规划消息并读取响应。
            def ask(message, prior=None):
                prior = prior or {}
                return client.post("/api/plan/conversation", json={
                    "message": message, "budget": prior.get("budget", 1200),
                    "preferences": prior.get("preferences", {})
                }).json()

            first = ask("想去平遥，预算800元")
            self.assertEqual(first["stage"], "duration")
            self.assertNotIn("plan", first)
            one = ask("一天", first)
            self.assertEqual(one["stage"], "ready")
            question = ask("云冈石窟有什么看点", one)
            self.assertEqual(question["stage"], "answer")
            self.assertNotIn("preferences", question)
            conflict = ask("加上云冈石窟", one)
            self.assertEqual(conflict["stage"], "conflict")
            result = ask(conflict["suggestions"][0], conflict)
            self.assertEqual(result["budget"], 800)
            self.assertEqual(len(result["plan"]["days"]), 2)
            self.assertTrue(result["plan"]["tips"])
