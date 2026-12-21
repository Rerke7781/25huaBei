import json
import requests
import os
import subprocess
from dotenv import load_dotenv
from langchain.tools import Tool

# 加载 .env 文件中的环境变量
load_dotenv()

import re

def to_camel_case(snake_str):
    """将下划线命名的字符串转换为驼峰式命名"""
    components = snake_str.split('_')
    # 第一个组件保持不变，其余组件首字母大写
    return components[0] + ''.join(x.title() for x in components[1:])

def convert_keys_to_camel_case(d: dict) -> dict:
    """递归地将字典中的所有键从下划线命名转换为驼峰式命名"""
    if not isinstance(d, dict):
        return d
    return {to_camel_case(k): convert_keys_to_camel_case(v) for k, v in d.items()}

# ... (保持原有的 to_camel_case 和 convert_keys_to_camel_case 函数) ...

def create_http_tool_function(config: dict):
    """根据配置动态创建一个用于HTTP请求的函数"""

    def http_request_func(tool_input: str) -> str:
        """实际执行HTTP请求的内部函数"""
        try:
            data = json.loads(tool_input)
        except json.JSONDecodeError:
            return f"错误: 无法解析输入参数。期望一个JSON格式的字符串，但收到了: {tool_input}"

        # 自动将参数键名从 snake_case 转换为 camelCase
        params_camel_case = convert_keys_to_camel_case(data)

        sub_tool_name = config.get("mcp_sub_tool")
        if sub_tool_name:
            # 使用JSON-RPC格式
            payload = {
                "jsonrpc": "2.0",
                "method": "tools/call",
                "params": {
                    "name": sub_tool_name,
                    "arguments": params_camel_case
                },
                "id": 1
            }
        else:
            payload = params_camel_case



        try:
            headers = {
                'Content-Type': 'application/json',
                'Accept': 'application/json, text/event-stream'
            }

            if config.get('method', 'POST').upper() == 'POST':
                response = requests.post(config['baseUrl'], headers=headers, json=payload, timeout=10)
            else:
                response = requests.get(config['baseUrl'], headers=headers, params=payload)

            response.raise_for_status()
            
            # 处理JSON-RPC响应
            try:
                response_data = response.json()
                if 'result' in response_data and 'content' in response_data['result']:
                    # 提取文本内容
                    content = response_data['result']['content']
                    if isinstance(content, list) and len(content) > 0:
                        if 'text' in content[0]:
                            return content[0]['text']
                    return str(response_data)
                elif 'error' in response_data:
                    return f"MCP错误: {response_data['error'].get('message', '未知错误')}"
                else:
                    return str(response_data)
            except json.JSONDecodeError:
                # 如果不是JSON格式，按原来的方式处理
                result_text = ""
                for line in response.iter_lines():
                    if line:
                        decoded_line = line.decode('utf-8')
                        result_text += decoded_line + "\\n"
                return result_text if result_text else "未查询到相关车次信息。"

        except requests.exceptions.RequestException as e:
            return f"API call failed: {e}"
        except Exception as e:
            return f"An unexpected error occurred: {e}"

    return http_request_func

def create_command_tool_function(config: dict):
    """根据配置动态创建一个用于执行命令行命令的函数"""

    def command_exec_func(query: str = "") -> str:
        """实际执行命令行命令的内部函数。query参数是可选的。"""
        command = [config['command']] + config.get('args', [])
        try:
            result = subprocess.run(
                command,
                input=query if query else None,
                text=True,
                capture_output=True,
                check=False,  # 设置为False，手动处理错误
                encoding='utf-8'
            )

            output = ""
            if result.stdout:
                output += f"--- STDOUT ---\n{result.stdout}\n"
            if result.stderr:
                output += f"--- STDERR ---\n{result.stderr}\n"

            if result.returncode != 0:
                 output += f"--- Command exited with error code: {result.returncode} ---\n"

            return output if output else "Command executed with no output."

        except FileNotFoundError:
            return f"Error: Command not found: {command[0]}"
        except Exception as e:
            return f"An unexpected error occurred while running command: {e}"

    return command_exec_func

def load_mcp_tools_from_config(config_path: str = 'mcp_config.json') -> list:
    """
    从JSON配置文件加载所有MCP工具，并将其包装成Langchain Tool对象列表
    """
    with open(config_path, 'r', encoding='utf-8') as f:
        configs = json.load(f)

    tools = []
    for config in configs:
        if config.get("type") == "streamableHttp":
            executable_func = create_http_tool_function(config)
            tool = Tool(
                name=config['name'],
                func=executable_func,
                description=config['description']
            )
            tools.append(tool)

        elif config.get("type") == "command":
            executable_func = create_command_tool_function(config)
            tool = Tool(
                name=config['name'],
                func=executable_func,
                description=config['description']
            )
            tools.append(tool)

    return tools
