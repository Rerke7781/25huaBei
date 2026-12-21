import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

import heritage_api
from main import app


class PortalTests(unittest.TestCase):
    def test_booking_and_pages(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(
            heritage_api, "DB_PATH", Path(folder) / "test.db"
        ), TestClient(app) as client:
            for path in ["/", "/student-planning", "/travel-guides", "/dashboard"]:
                self.assertIn("/static/app.js", client.get(path).text)
            booking = client.post("/api/bookings", json={
                "item_type": "非遗体验", "item_name": "剪纸测试", "contact": "测试联系人",
                "visit_date": "2030-10-01", "people": 1, "note": "临时测试"
            })
            self.assertEqual(booking.status_code, 201, booking.text)
            rows = client.get("/api/dashboard").json()["bookings"]
            self.assertTrue(any(row["item_name"] == "剪纸测试" for row in rows))
