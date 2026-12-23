from __future__ import annotations

import base64
import io
import json
import os
import random
import ipaddress
import time
from datetime import datetime
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import httpx


_AI_BLOCKED_UNTIL = 0.0
_AI_BLOCK_REASON = ""


# 读取并整理环境中的服务配置。
def _secret(value_name: str, file_name: str) -> str:
    value = os.getenv(value_name, "").strip().replace("\\n", "\n")
    path = os.getenv(file_name, "").strip()
    if path:
        return Path(path).expanduser().read_text(encoding="utf-8").strip()
    return value


# 检查模型密钥和失败冷却期，决定是否尝试在线请求。
def ai_status() -> dict[str, Any]:
    key = os.getenv("DEEPSEEK_API_KEY", "").strip()
    if not key:
        return {"enabled": False, "reason": "未配置 DEEPSEEK_API_KEY，当前使用本地文化知识引擎。", "model": None}
    if time.monotonic() < _AI_BLOCKED_UNTIL:
        reasons = {
            "http_401": "DeepSeek 密钥鉴权失败，已临时切换本地文化引擎。",
            "http_402": "DeepSeek 余额或计费状态异常，已临时切换本地文化引擎。",
            "http_403": "DeepSeek 拒绝当前请求，已临时切换本地文化引擎。",
            "http_429": "DeepSeek 请求频率受限，已临时切换本地文化引擎。",
        }
        return {"enabled": False, "reason": reasons.get(_AI_BLOCK_REASON, "DeepSeek 暂时不可用，已切换本地文化引擎。"), "model": os.getenv("DEEPSEEK_MODEL", "deepseek-chat")}
    return {"enabled": True, "reason": "DeepSeek 已配置，回答由模型与本地非遗资料共同生成。", "model": os.getenv("DEEPSEEK_MODEL", "deepseek-chat")}


# 调用 DeepSeek 并将超时或鉴权等错误转为可降级的状态。
async def deepseek(
    messages: list[dict[str, str]],
    *,
    json_mode: bool = False,
    timeout: float = 18,
    max_tokens: int = 900,
    retries: int = 0,
) -> tuple[str | None, str | None]:
    global _AI_BLOCKED_UNTIL, _AI_BLOCK_REASON
    key = os.getenv("DEEPSEEK_API_KEY", "").strip()
    if not key:
        return None, "missing_key"
    if time.monotonic() < _AI_BLOCKED_UNTIL:
        return None, _AI_BLOCK_REASON or "cooldown"
    payload: dict[str, Any] = {
        "model": os.getenv("DEEPSEEK_MODEL", "deepseek-chat"),
        "messages": messages,
        "temperature": 0.72,
        "max_tokens": max_tokens,
    }
    if json_mode:
        payload["response_format"] = {"type": "json_object"}
        payload["temperature"] = 0.45
    last_error = "unknown"
    for attempt in range(retries + 1):
        try:
            request_timeout = httpx.Timeout(timeout, connect=min(5.0, timeout))
            async with httpx.AsyncClient(timeout=request_timeout) as client:
                response = await client.post(
                    os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com").rstrip("/") + "/chat/completions",
                    headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
                    json=payload,
                )
                response.raise_for_status()
                return response.json()["choices"][0]["message"]["content"].strip(), None
        except httpx.HTTPStatusError as exc:
            last_error = f"http_{exc.response.status_code}"
            if exc.response.status_code in (401, 402, 403, 429):
                cooldown = 600 if exc.response.status_code in (401, 402, 403) else 30
                _AI_BLOCKED_UNTIL = time.monotonic() + cooldown
                _AI_BLOCK_REASON = last_error
            if exc.response.status_code in (400, 401, 402, 403):
                break
        except Exception as exc:
            last_error = type(exc).__name__
        if attempt < retries:
            payload["temperature"] = max(0.3, payload["temperature"] - 0.1)
    return None, last_error


# 结合当前项目与近期消息生成离线文化讲解。
def local_cultural_answer(message: str, item: dict | None, history: list[dict[str, str]] | None = None) -> str:
    text = message.strip()
    context_name = item["name"] if item else "山西非遗"
    story = item["story"] if item else "山西的传统技艺、音乐、美术和民俗，往往与地方生产生活、节令礼俗和社区记忆相连。"
    lowered = text.lower()
    if any(k in text for k in ("孩子", "亲子", "小朋友")):
        core = f"适合亲子体验，但最好把“做出作品”放在第二位，把观察和提问放在第一位。以{context_name}为例，可以先让孩子找纹样、材料或声音中的地方特征，再完成一个简化工序。"
    elif any(k in text for k in ("为什么", "由来", "历史")):
        core = f"理解{context_name}，关键不是只记年代，而是看它解决了怎样的生活需求。{story} 这也是它今天仍值得被传承的原因。"
    elif any(k in text for k in ("怎么做", "工序", "制作", "材料")):
        craft = item.get("craft", "选材、制作、修整与呈现") if item else "选材、制作、修整与呈现"
        core = f"它的核心流程可以概括为：{craft}。真正的难点通常在材料状态、手上力度和经验判断，现场体验应听从传承人指导，不建议把专业工序简化成普通手工课。"
    elif any(k in text for k in ("礼仪", "注意", "禁忌", "参观")):
        core = f"参访{context_name}时，建议先确认是否允许拍摄、录音和触摸作品；涉及宗教、仪式或私密传承空间时，以现场规则为准。未经同意，不把传承人的讲解完整录制后用于商业传播。"
    elif any(k in text for k in ("路线", "行程", "一天", "两天", "预算")):
        core = f"可以把{context_name}安排在上午，留出完整体验时间；下午连接一处相关古建或地方饮食，不建议一天塞入超过两项深度文化体验。你告诉我天数、同行人和预算，我可以继续细化。"
    elif any(k in text for k in ("好吃", "美食", "吃什么")):
        core = "非遗旅行中的饮食不应只是网红清单。优先选择能讲清原料、节令和制作方式的在地店铺，并询问小份组合，既控制预算，也能品尝更多地方风味。"
    else:
        variants = [
            f"你问到了一个很好的切口。{story} 如果只看成一件展品，会错过它与当地生活的关系。",
            f"关于“{text}”，我建议从人、材料和场景三个层面看{context_name}：谁在传承、使用什么在地材料、它原本出现在哪种生活场景。",
            f"{context_name}最值得留意的并非外观，而是技艺背后的判断与经验。{story}",
        ]
        seed = sum(ord(c) for c in text) + len(history or [])
        core = variants[random.Random(seed).randrange(len(variants))]
    return core + "\n\n现场开放时间、价格和具体传承谱系可能变化，出发前请以合作方审核信息为准。"


# 汇总支付宝配置是否完整及所用环境。
def alipay_status() -> dict[str, Any]:
    configured = all([
        os.getenv("ALIPAY_APP_ID", "").strip(),
        _secret("ALIPAY_APP_PRIVATE_KEY", "ALIPAY_APP_PRIVATE_KEY_FILE"),
        _secret("ALIPAY_PUBLIC_KEY", "ALIPAY_PUBLIC_KEY_FILE"),
        os.getenv("ALIPAY_GATEWAY", "").strip(),
    ])
    notify = _public_notify_url()
    return {"configured": configured, "sandbox": os.getenv("ALIPAY_SANDBOX", "true").lower() == "true", "notify_enabled": bool(notify), "notice":"本地开发使用主动查询支付状态；部署公网HTTPS域名后再启用异步通知。" if not notify else "支付宝异步通知已启用。"}


# 筛选可用于异步通知的公开回调地址。
def _public_notify_url() -> str:
    value = os.getenv("ALIPAY_NOTIFY_URL", "").strip()
    if not value: return ""
    parsed = urlparse(value)
    if parsed.scheme != "https" or not parsed.hostname or parsed.hostname in ("localhost","127.0.0.1","::1"): return ""
    try:
        if ipaddress.ip_address(parsed.hostname).is_private: return ""
    except ValueError:
        pass
    return value


# 将配置中的密钥文本整理为 PEM 格式。
def _pem(key: str, public: bool) -> str:
    if "BEGIN" in key:
        return key
    label = "PUBLIC KEY" if public else "PRIVATE KEY"
    rows = [key[i:i+64] for i in range(0, len(key), 64)]
    return f"-----BEGIN {label}-----\n" + "\n".join(rows) + f"\n-----END {label}-----"


# 为发往支付网关的参数生成签名。
def _sign(content: str) -> str:
    from Crypto.Hash import SHA256
    from Crypto.PublicKey import RSA
    from Crypto.Signature import pkcs1_15
    key = RSA.import_key(_pem(_secret("ALIPAY_APP_PRIVATE_KEY", "ALIPAY_APP_PRIVATE_KEY_FILE"), False))
    return base64.b64encode(pkcs1_15.new(key).sign(SHA256.new(content.encode("utf-8")))).decode()


# 用支付宝公钥校验消息签名。
def _verify(content: str, signature: str) -> None:
    from Crypto.Hash import SHA256
    from Crypto.PublicKey import RSA
    from Crypto.Signature import pkcs1_15
    key = RSA.import_key(_pem(_secret("ALIPAY_PUBLIC_KEY", "ALIPAY_PUBLIC_KEY_FILE"), True))
    pkcs1_15.new(key).verify(SHA256.new(content.encode("utf-8")), base64.b64decode(signature))


# 从原始响应中截取被签名的内容，避免重新序列化改变字节。
def _signed_response_fragment(raw: str, response_key: str) -> str:
    marker = f'"{response_key}":'
    start = raw.find(marker)
    if start < 0: raise RuntimeError("支付宝响应缺少业务数据")
    start = raw.find("{", start + len(marker))
    depth, in_string, escaped = 0, False, False
    for pos in range(start, len(raw)):
        char = raw[pos]
        if in_string:
            if escaped: escaped = False
            elif char == "\\": escaped = True
            elif char == '"': in_string = False
        elif char == '"': in_string = True
        elif char == "{": depth += 1
        elif char == "}":
            depth -= 1
            if depth == 0: return raw[start:pos+1]
    raise RuntimeError("支付宝响应格式不完整")


# 封装支付网关请求、响应验签和业务错误处理。
def _gateway_call(method: str, biz_content: dict[str, Any]) -> dict[str, Any]:
    response_key = method.replace(".", "_") + "_response"
    params = {
        "app_id": os.getenv("ALIPAY_APP_ID", "").strip(), "method": method,
        "format": "JSON", "charset": "utf-8", "sign_type": "RSA2",
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"), "version": "1.0",
        "biz_content": json.dumps(biz_content, ensure_ascii=False, separators=(",", ":")),
    }
    notify = _public_notify_url()
    if notify and method == "alipay.trade.precreate": params["notify_url"] = notify
    sign_content = "&".join(f"{key}={params[key]}" for key in sorted(params) if params[key] not in (None, ""))
    params["sign"] = _sign(sign_content)
    response = httpx.post(os.getenv("ALIPAY_GATEWAY", "https://openapi.alipay.com/gateway.do"), data=params, timeout=25)
    response.raise_for_status()
    raw = response.text
    outer = json.loads(raw)
    if outer.get("sign"):
        try: _verify(_signed_response_fragment(raw, response_key), outer["sign"])
        except Exception as exc:
            gateway_host = urlparse(os.getenv("ALIPAY_GATEWAY", "")).hostname or "当前网关"
            sandbox_hint = "新版沙箱" if "sandbox" in gateway_host else "当前应用"
            app_id = os.getenv("ALIPAY_APP_ID", "").strip()
            app_hint = f"（APP_ID 尾号 {app_id[-4:]}）" if len(app_id) >= 4 else ""
            raise RuntimeError(
                f"支付宝响应验签失败：请求已被{sandbox_hint}受理，但 ALIPAY_PUBLIC_KEY 与该应用不匹配。"
                f"请进入支付宝开放平台 → 沙箱 → 当前应用{app_hint} → 开发信息/接口加签方式 → 查看支付宝公钥，"
                "复制公钥正文替换 .env 的 ALIPAY_PUBLIC_KEY；不要填写应用公钥、证书内容或旧沙箱公钥。保存后必须完全停止并重新启动服务。"
            ) from exc
    return outer.get(response_key, {})


# 将付款链接编码为可直接展示的二维码图片地址。
def _qr_data_url(content: str) -> str:
    import qrcode
    image = qrcode.make(content)
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buffer.getvalue()).decode()


# 调用支付宝预下单接口生成扫码支付信息。
def alipay_precreate(out_trade_no: str, subject: str, amount: float) -> dict[str, Any]:
    if not alipay_status()["configured"]:
        raise RuntimeError("支付宝尚未配置，请在 .env 中填写 APP_ID、应用私钥、支付宝公钥和当前网关。")
    payload = _gateway_call("alipay.trade.precreate", {"out_trade_no":out_trade_no,"total_amount":f"{amount:.2f}","subject":subject[:256],"timeout_express":"15m"})
    if payload.get("code") != "10000" or not payload.get("qr_code"):
        raise RuntimeError(payload.get("sub_msg") or payload.get("msg") or "支付宝预下单失败")
    return {"trade_no": out_trade_no, "qr_code": payload["qr_code"], "qr_image": _qr_data_url(payload["qr_code"]), "amount": amount}


# 按商户订单号向支付网关查询交易。
def alipay_query(out_trade_no: str) -> dict[str, Any]:
    payload = _gateway_call("alipay.trade.query", {"out_trade_no":out_trade_no})
    return {"trade_status": payload.get("trade_status", "WAIT_BUYER_PAY"), "alipay_trade_no": payload.get("trade_no")}


# 验证异步通知的签名及相关字段。
def alipay_verify_notification(params: dict[str, str]) -> bool:
    signature = params.get("sign", "")
    if not signature or params.get("app_id") != os.getenv("ALIPAY_APP_ID", "").strip():
        return False
    content = "&".join(f"{key}={params[key]}" for key in sorted(params) if key not in ("sign","sign_type") and params[key] not in (None,""))
    try:
        _verify(content, signature)
        return True
    except Exception:
        return False
