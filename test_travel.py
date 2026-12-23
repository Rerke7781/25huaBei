import asyncio
import unittest
from unittest.mock import patch, AsyncMock

import main


class TravelTests(unittest.TestCase):
    # 验证常见景点命中及库外查询空结果。
    def test_search(self):
        for question, title in [('云冈石窟怎么看', '云冈石窟'), ('大同有哪些景点', '悬空寺'),
                                ('碧村遗址在哪', '碧村遗址')]:
            self.assertIn(title, [r['title'] for r in main.search_knowledge(question)])
        self.assertFalse(main.search_knowledge('纽约'))

    # 检查未配置密钥时能否从本地资料作答。
    @patch.object(main, 'DEEPSEEK_API_KEY', '')
    def test_local(self):
        result = asyncio.run(main.chat(main.Question(message='碧村遗址')))
        self.assertEqual(result['mode'], 'local')
        self.assertIn('新石器时代', result['reply'])

    # 确认发送给模型的输入包含检索证据。
    @patch.object(main, 'DEEPSEEK_API_KEY', 'test')
    @patch.object(main, 'create_agent_with_current_date')
    def test_context(self, factory):
        invoke = AsyncMock(return_value={'output': '模拟回复'})
        factory.return_value.ainvoke = invoke
        result = asyncio.run(main.chat(main.Question(message='晋祠有什么看点')))
        self.assertEqual(result['mode'], 'rag')
        self.assertIn('圣母殿', invoke.await_args.args[0]['input'])
