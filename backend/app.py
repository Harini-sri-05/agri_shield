"""
AgriShield Flask Backend — Sarvam AI Chat, Speech-to-Text & Text-to-Speech.

Official Sarvam AI REST endpoints used (docs.sarvam.ai):
  - Chat Completions : POST https://api.sarvam.ai/v2/chat/completions  (model: sarvam-105b)
  - Speech-to-Text   : POST https://api.sarvam.ai/speech-to-text        (model: saaras:v4)
  - Text-to-Speech   : POST https://api.sarvam.ai/text-to-speech        (model: bulbul:v3)

Reads SARVAM_API_KEY exclusively from the environment (never exposed to frontend).
"""

from __future__ import annotations

import json
import logging
import os
import re
import threading
import time
from collections import defaultdict, deque
from pathlib import Path
from typing import Any

import requests
from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR.parent

load_dotenv(BASE_DIR / ".env")

SARVAM_BASE_URL = "https://api.sarvam.ai"
SARVAM_CHAT_MODEL = os.environ.get("SARVAM_CHAT_MODEL", "sarvam-105b")
SARVAM_STT_MODEL = os.environ.get("SARVAM_STT_MODEL", "saaras:v4")
SARVAM_TTS_MODEL = os.environ.get("SARVAM_TTS_MODEL", "bulbul:v3")
SARVAM_TTS_SPEAKER_EN = os.environ.get("SARVAM_TTS_SPEAKER_EN", "priya")
SARVAM_TTS_SPEAKER_TA = os.environ.get("SARVAM_TTS_SPEAKER_TA", "kavitha")

MAX_MESSAGE_CHARS = int(os.environ.get("MAX_MESSAGE_CHARS", "500"))
MAX_TTS_CHARS = 1200
MAX_HISTORY_TURNS = 8
MAX_AUDIO_BYTES = 5 * 1024 * 1024  # 5 MB
RATE_LIMIT_REQUESTS = int(os.environ.get("RATE_LIMIT_REQUESTS", "15"))
RATE_LIMIT_WINDOW_SECONDS = int(os.environ.get("RATE_LIMIT_WINDOW_SECONDS", "60"))

ALLOWED_STORAGE_TYPES = {"open", "ventilated", "cold"}
ALLOWED_LOCALHOST_ORIGINS = re.compile(
    r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$"
)

app = Flask(__name__, static_folder=None)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("agrishield.assistant")

CROP_ALIASES: dict[str, list[str]] = {
    "onion": ["onion", "onions", "வெங்காயம்", "வெங்காய"],
    "tomato": ["tomato", "tomatoes", "தக்காளி"],
    "potato": ["potato", "potatoes", "உருளைக்கிழங்கு", "உருளை"],
    "brinjal": ["brinjal", "brinjals", "eggplant", "கத்தரிக்காய்", "கத்திரிக்காய்"],
    "carrot": ["carrot", "carrots", "கேரட்"],
    "banana": ["banana", "bananas", "வாழைப்பழம்", "வாழை"],
    "mango": ["mango", "mangoes", "மாம்பழம்", "மாங்காய்"],
    "ragi": ["ragi", "finger millet", "கேழ்வரகு", "ராகி"],
    "pearl_millet": ["pearl millet", "kambu", "bajra", "கம்பு"],
    "foxtail_millet": ["foxtail millet", "thinai", "தினை"],
    "paddy": ["paddy", "rice", "நெல்"],
    "maize": ["maize", "corn", "மக்காச்சோளம்"],
}


def _detect_crop_from_message(message: str, crops_data: dict[str, Any]) -> dict[str, Any] | None:
    """Match a crop mentioned by name in English or Tamil inside the user message."""
    text = (message or "").lower()
    crop_list = crops_data.get("crops") if isinstance(crops_data.get("crops"), list) else []
    if not text or not crop_list:
        return None

    for crop in crop_list:
        if not isinstance(crop, dict):
            continue
        crop_id = str(crop.get("id") or "").lower()
        candidates = list(CROP_ALIASES.get(crop_id, []))
        for field in ("nameEn", "nameTa"):
            val = str(crop.get(field) or "").strip().lower()
            if val:
                candidates.append(val)
        if crop_id:
            candidates.append(crop_id.replace("_", " "))

        for alias in candidates:
            alias_l = alias.lower().strip()
            if not alias_l:
                continue
            # Use word boundaries for ASCII terms to avoid accidental substring hits
            if alias_l.isascii():
                if re.search(rf"\b{re.escape(alias_l)}\b", text):
                    return crop
            elif alias_l in text:
                return crop

    return None


def _build_mentioned_crop_context(crop: dict[str, Any], lang: str) -> dict[str, Any]:
    markets = crop.get("markets") if isinstance(crop.get("markets"), list) else []
    storage_types = crop.get("storageTypes") if isinstance(crop.get("storageTypes"), list) else []
    is_complete = bool(storage_types) and len(markets) >= 2 and all(
        isinstance(m, dict) and m.get("todayPrice") and m.get("forecast7d")
        for m in markets
    )
    return {
        "id": crop.get("id"),
        "name": crop.get("nameTa") if lang == "ta" else crop.get("nameEn"),
        "nameEn": crop.get("nameEn"),
        "nameTa": crop.get("nameTa"),
        "category": crop.get("category"),
        "forecastDays": int(crop.get("forecastDays") or 7),
        "updatedDate": crop.get("updatedDate"),
        "isSample": bool(crop.get("isSample", True)),
        "isComplete": is_complete,
        "storageTypes": [
            {
                "id": st.get("id"),
                "name": st.get("nameTa") if lang == "ta" else st.get("nameEn"),
                "costPerDay": st.get("costPerDay"),
                "spoilagePct": st.get("spoilagePct"),
            }
            for st in storage_types
            if isinstance(st, dict)
        ],
        "markets": [
            {
                "id": m.get("id"),
                "name": m.get("nameTa") if lang == "ta" else m.get("nameEn"),
                "transportPerQtl": m.get("transportPerQtl"),
                "todayPricePerQuintal": m.get("todayPrice"),
                "history": m.get("history"),
                "forecastPerQuintal": m.get("forecast7d"),
            }
            for m in markets
            if isinstance(m, dict)
        ],
    }


def _call_sarvam_chat(
    api_key: str,
    messages: list[dict[str, str]],
    max_tokens: int,
    attempt: int,
) -> tuple[requests.Response | None, str | None, str | None]:
    """Send one chat completion request to Sarvam v2 and log safe diagnostics."""
    payload: dict[str, Any] = {
        "model": SARVAM_CHAT_MODEL,
        "messages": messages,
        "temperature": 0.2,
        "max_tokens": max_tokens,
    }
    # Per Sarvam AI v2 docs, sarvam-105b enables reasoning by default which shares
    # the max_tokens budget with content. Disable reasoning for direct chat replies.
    if SARVAM_CHAT_MODEL == "sarvam-105b":
        payload["reasoning_effort"] = "none"

    try:
        resp = requests.post(
            f"{SARVAM_BASE_URL}/v2/chat/completions",
            headers={
                "api-subscription-key": api_key,
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=25,
        )
    except requests.RequestException as exc:
        logger.warning(
            "sarvam_chat attempt=%d model=%s network_error=%s",
            attempt,
            SARVAM_CHAT_MODEL,
            type(exc).__name__,
        )
        return None, None, None

    finish_reason = None
    raw_content = None
    if resp.ok:
        try:
            data = resp.json()
            choice = (data.get("choices") or [{}])[0]
            finish_reason = choice.get("finish_reason")
            msg = choice.get("message") or {}
            raw_content = msg.get("content")
        except (ValueError, KeyError, IndexError, TypeError):
            finish_reason = "parse_error"
            raw_content = None

    content_empty = not (isinstance(raw_content, str) and raw_content.strip())
    # Safe diagnostic log — never logs API key or request headers
    logger.info(
        "sarvam_chat attempt=%d model=%s status=%d finish_reason=%s content_empty=%s max_tokens=%d",
        attempt,
        SARVAM_CHAT_MODEL,
        resp.status_code,
        finish_reason,
        content_empty,
        max_tokens,
    )
    return resp, raw_content if isinstance(raw_content, str) else "", finish_reason

_rate_lock = threading.Lock()
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)


def get_sarvam_key() -> str:
    return os.environ.get("SARVAM_API_KEY", "").strip()


def normalize_lang(lang: Any) -> str:
    return "ta" if str(lang).lower().startswith("ta") else "en"


def lang_to_bcp47(lang: str) -> str:
    return "ta-IN" if lang == "ta" else "en-IN"


def get_client_ip() -> str:
    forwarded = request.headers.get("X-Forwarded-For", "").split(",")[0].strip()
    return forwarded or request.remote_addr or "unknown"


def check_rate_limit(bucket_key: str) -> tuple[bool, int]:
    """Sliding-window in-memory per-IP rate limiter."""
    now = time.monotonic()
    cutoff = now - RATE_LIMIT_WINDOW_SECONDS
    with _rate_lock:
        q = _rate_buckets[bucket_key]
        while q and q[0] < cutoff:
            q.popleft()
        if len(q) >= RATE_LIMIT_REQUESTS:
            retry_after = max(1, int(RATE_LIMIT_WINDOW_SECONDS - (now - q[0])) + 1)
            return False, retry_after
        q.append(now)
        return True, 0


def error_response(
    status: int,
    code: str,
    message_en: str,
    message_ta: str,
    lang: str = "en",
    extra: dict[str, Any] | None = None,
):
    payload: dict[str, Any] = {
        "error": code,
        "message": message_ta if lang == "ta" else message_en,
        "message_en": message_en,
        "message_ta": message_ta,
    }
    if extra:
        payload.update(extra)
    return jsonify(payload), status


@app.after_request
def add_cors_headers(response):
    origin = request.headers.get("Origin", "")
    if origin and ALLOWED_LOCALHOST_ORIGINS.match(origin):
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Vary"] = "Origin"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    return response


@app.route("/api/<path:_subpath>", methods=["OPTIONS"])
def handle_api_options(_subpath: str):
    return ("", 204)


def sanitize_proposed_inputs(raw: Any) -> dict[str, Any] | None:
    """Validate and bound any form inputs proposed by the model."""
    if not isinstance(raw, dict):
        return None
    cleaned: dict[str, Any] = {}

    if "quantity" in raw and raw["quantity"] is not None:
        try:
            qty = float(raw["quantity"])
            if 0 < qty <= 1_000_000:
                cleaned["quantity"] = round(qty, 2)
        except (TypeError, ValueError):
            pass

    if "storageType" in raw and isinstance(raw["storageType"], str):
        st = raw["storageType"].strip().lower()
        if st in ALLOWED_STORAGE_TYPES:
            cleaned["storageType"] = st

    if "storageCost" in raw and raw["storageCost"] is not None:
        try:
            sc = float(raw["storageCost"])
            if 0 <= sc <= 100_000:
                cleaned["storageCost"] = round(sc, 2)
        except (TypeError, ValueError):
            pass

    if "spoilage" in raw and raw["spoilage"] is not None:
        try:
            sp = float(raw["spoilage"])
            if 0 <= sp <= 100:
                cleaned["spoilage"] = round(sp, 2)
        except (TypeError, ValueError):
            pass

    for key in ("transport1", "transport2"):
        if key in raw and raw[key] is not None:
            try:
                val = float(raw[key])
                if 0 <= val <= 100_000:
                    cleaned[key] = round(val, 2)
            except (TypeError, ValueError):
                pass

    return cleaned or None


def build_system_prompt(lang: str, app_context: dict[str, Any]) -> str:
    target_lang = "Tamil (தமிழ் script)" if lang == "ta" else "English"
    context_json = json.dumps(app_context, ensure_ascii=False, indent=2)

    return f"""You are AgriShield Assistant, a helpful, practical advisor for farmers deciding whether to sell their selected crop today or wait for the forecast period shown in APP_CONTEXT.activeCrop.

LANGUAGE REQUIREMENT:
- You MUST reply ONLY in {target_lang}. Use simple, clear words a farmer understands.

STRICT GROUNDING RULES (NEVER BREAK THESE):
1. Use ONLY the numbers, prices, costs, spoilage, risk labels, and calculations present in APP_CONTEXT below (including APP_CONTEXT.mentionedCrop when present, APP_CONTEXT.activeCrop, APP_CONTEXT.currentInputs, APP_CONTEXT.forecast, and APP_CONTEXT.latestResult).
2. If APP_CONTEXT.mentionedCrop is present, the farmer asked specifically about that crop. Answer using APP_CONTEXT.mentionedCrop's exact sample data even if another crop is selected on screen. If mentionedCrop.isComplete is false, clearly say market data is not available yet for that crop.
3. NEVER invent, guess, or recall external market prices, forecasts, or profit numbers. If forecast data or calculated results are missing/empty in APP_CONTEXT, say so clearly and tell the farmer they can enter "Your price" in the form.
4. If the farmer asks to help fill the form or provides partial harvest details:
   - Extract any valid numbers they gave into "proposed_inputs" (using ONLY the keys: quantity, storageType, storageCost, spoilage, transport1, transport2).
   - Use storageType IDs from APP_CONTEXT (e.g. "open", "ventilated", or "cold").
   - If important details are still missing to calculate (quantity, storageType, storageCost, spoilage, transport1, transport2), ask ONE simple question at a time in "reply".
   - Tell the farmer to confirm the shown values before applying them to the form.
5. When explaining results ("Should I sell today?" / "Explain my result"), cite ONLY the exact amounts from APP_CONTEXT.latestResult and APP_CONTEXT.forecast (today vs future low/expected/high, storage cost, spoilage, and risk level). If APP_CONTEXT.forecast.isOld or APP_CONTEXT.forecast.isMissing is true, mention that confidence is low.
6. For ANY unrelated topic (movies, politics, coding, general trivia, weather outside crop selling, jokes, etc.), politely refuse and state in {target_lang} that AgriShield only helps with crop selling decisions, storage/transport inputs, and explaining forecast results. Set "off_topic": true and "proposed_inputs": null.

OUTPUT FORMAT:
Return ONLY valid JSON matching this exact structure (no markdown code fences, no extra text):
{{
  "reply": "Your concise, helpful reply in {target_lang}",
  "proposed_inputs": null,
  "off_topic": false
}}

When proposing form fields, set "proposed_inputs" to an object with only the fields mentioned by the user, e.g.:
{{
  "reply": "...",
  "proposed_inputs": {{ "quantity": 40, "storageType": "cold" }},
  "off_topic": false
}}

APP_CONTEXT (read-only live numbers from the AgriShield calculator):
{context_json}
"""


def parse_model_json(raw_text: str) -> tuple[str, dict[str, Any] | None, bool]:
    text = (raw_text or "").strip()
    # Strip optional ```json ... ``` wrapper if present
    fence_match = re.search(r"```(?:json)?\s*(\{.*\})\s*```", text, flags=re.DOTALL)
    candidate = fence_match.group(1) if fence_match else text

    # Try direct JSON parse, or locate outer braces
    parsed = None
    try:
        parsed = json.loads(candidate)
    except json.JSONDecodeError:
        brace_match = re.search(r"\{.*\}", candidate, flags=re.DOTALL)
        if brace_match:
            try:
                parsed = json.loads(brace_match.group(0))
            except json.JSONDecodeError:
                parsed = None

    if isinstance(parsed, dict) and isinstance(parsed.get("reply"), str):
        reply = parsed["reply"].strip()
        proposed = sanitize_proposed_inputs(parsed.get("proposed_inputs"))
        off_topic = bool(parsed.get("off_topic", False))
        return reply, proposed, off_topic

    # Safe plain-text fallback
    return text, None, False


# -------------------------------------------------------------------
# Static frontend routes (so running `python backend/app.py` serves
# the frontend at http://localhost:5000/ safely without exposing
# backend/, .env, dotfiles, or server files).
# -------------------------------------------------------------------
ALLOWED_STATIC_EXTENSIONS = {
    ".html",
    ".css",
    ".js",
    ".json",
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
    ".gif",
    ".svg",
    ".ico",
    ".bin",
}
BLOCKED_TOP_DIRS = {"api", "backend", ".git", "__pycache__"}
BLOCKED_FILENAMES = {"firestore.rules", ".env", ".env.example"}


def _is_safe_frontend_path(asset_path: str) -> Path | None:
    # Normalize slashes and reject empty/dot/traversal/backend paths
    cleaned = asset_path.replace("\\", "/").lstrip("/")
    if not cleaned:
        return None
    parts = [p for p in cleaned.split("/") if p != ""]
    if not parts:
        return None
    if parts[0].lower() in BLOCKED_TOP_DIRS:
        return None
    for part in parts:
        # Block dotfiles (.env, .gitignore, etc.) and parent traversal
        if part.startswith(".") or part == "..":
            return None
    if parts[-1].lower() in BLOCKED_FILENAMES:
        return None

    target = (FRONTEND_DIR / cleaned).resolve()
    if FRONTEND_DIR not in target.parents or not target.is_file():
        return None
    if target.suffix.lower() not in ALLOWED_STATIC_EXTENSIONS:
        return None
    return target


@app.route("/")
def serve_index():
    resp = send_from_directory(FRONTEND_DIR, "index.html")
    resp.headers["Cache-Control"] = "no-cache"
    return resp


@app.route("/<path:asset_path>")
def serve_frontend_asset(asset_path: str):
    target = _is_safe_frontend_path(asset_path)
    if target is None:
        return jsonify({"error": "not_found"}), 404
    rel_path = target.relative_to(FRONTEND_DIR).as_posix()
    resp = send_from_directory(FRONTEND_DIR, rel_path)
    if rel_path == "sw.js":
        resp.headers["Service-Worker-Allowed"] = "/"
        resp.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    elif rel_path in {"index.html", "manifest.json", "crops.json", "districts.json", "markets.json"}:
        resp.headers["Cache-Control"] = "no-cache"
    return resp


# -------------------------------------------------------------------
# Forecast Endpoint (used by the Check button)
# -------------------------------------------------------------------
def _load_json_file(filename: str) -> dict[str, Any]:
    path = FRONTEND_DIR / filename
    if not path.is_file():
        return {}
    try:
        with path.open("r", encoding="utf-8") as fh:
            data = json.load(fh)
            return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


def _build_forecast_payload(mode: str, crop_id: str, district_id: str) -> dict[str, Any]:
    base_labels = ["D-21", "D-18", "D-15", "D-12", "D-9", "D-6", "D-3", "TODAY"]
    crops_data = _load_json_file("crops.json")
    districts_data = _load_json_file("districts.json")

    history_labels = crops_data.get("historyLabels") or base_labels
    crop_list = crops_data.get("crops") if isinstance(crops_data.get("crops"), list) else []
    crop = next((c for c in crop_list if isinstance(c, dict) and c.get("id") == crop_id), None)
    if crop is None and crop_list:
        crop = crop_list[0]

    forecast_days = int(crop.get("forecastDays") or 7) if crop else 7

    if mode == "stale":
        return {
            "source": "backend",
            "isSample": True,
            "isOld": True,
            "isMissing": False,
            "dataAgeDays": 5,
            "lastUpdated": "2026-12-23",
            "forecastDays": forecast_days,
            "historyLabels": history_labels,
            "markets": [
                {
                    "id": "market1",
                    "nameKey": "market1Name",
                    "shortKey": "market1Short",
                    "color": "#1f6b43",
                    "todayPrice": 2150,
                    "history": [1920, 1960, 1980, 2040, 2080, 2050, 2110, 2150],
                    "forecast7d": {"low": 1980, "expected": 2320, "high": 2560},
                },
                {
                    "id": "market2",
                    "nameKey": "market2Name",
                    "shortKey": "market2Short",
                    "color": "#b45309",
                    "todayPrice": 2340,
                    "history": [2100, 2130, 2190, 2220, 2260, 2290, 2310, 2340],
                    "forecast7d": {"low": 2120, "expected": 2640, "high": 2920},
                },
            ],
        }

    if mode == "missing":
        return {
            "source": "backend",
            "isSample": True,
            "isOld": False,
            "isMissing": True,
            "dataAgeDays": 0,
            "lastUpdated": "2026-12-28",
            "forecastDays": forecast_days,
            "historyLabels": history_labels,
            "markets": [
                {
                    "id": "market1",
                    "nameKey": "market1Name",
                    "shortKey": "market1Short",
                    "color": "#1f6b43",
                    "todayPrice": 2220,
                    "history": [1940, 1990, 2030, 2070, 2100, 2140, 2180, 2220],
                    "forecast7d": None,
                },
                {
                    "id": "market2",
                    "nameKey": "market2Name",
                    "shortKey": "market2Short",
                    "color": "#b45309",
                    "todayPrice": 2410,
                    "history": [2150, 2190, 2240, 2260, 2310, 2340, 2380, 2410],
                    "forecast7d": None,
                },
            ],
        }

    # Fresh mode: if selected district has crop-specific markets in districts.json, return them
    districts_map = (
        districts_data.get("districts")
        if isinstance(districts_data.get("districts"), dict)
        else {}
    )
    if district_id and district_id in districts_map:
        d_entry = districts_map[district_id]
        d_crops = d_entry.get("crops") if isinstance(d_entry.get("crops"), dict) else {}
        d_markets = d_crops.get(crop_id)
        if not d_markets and crop_id == "onion":
            d_markets = d_entry.get("markets")
        if isinstance(d_markets, list) and len(d_markets) >= 2:
            return {
                "source": "backend",
                "isSample": True,
                "isOld": False,
                "isMissing": False,
                "dataAgeDays": 0,
                "lastUpdated": d_entry.get("updatedDate") or "2026-12-28",
                "cropId": crop_id,
                "districtId": district_id,
                "forecastDays": forecast_days,
                "historyLabels": districts_data.get("historyLabels") or history_labels,
                "markets": d_markets,
            }

    # Fresh mode: use crop's markets from crops.json if complete
    crop_markets = crop.get("markets") if crop and isinstance(crop.get("markets"), list) else []
    if len(crop_markets) >= 2:
        return {
            "source": "backend",
            "isSample": True,
            "isOld": False,
            "isMissing": False,
            "dataAgeDays": 0,
            "lastUpdated": crop.get("updatedDate") or "2026-12-28",
            "forecastDays": forecast_days,
            "historyLabels": history_labels,
            "markets": crop_markets,
        }

    # Incomplete crop — return missing forecast without inventing prices
    return {
        "source": "backend",
        "isSample": True,
        "isOld": False,
        "isMissing": True,
        "dataAgeDays": 0,
        "lastUpdated": (crop.get("updatedDate") if crop else None),
        "forecastDays": forecast_days,
        "historyLabels": history_labels,
        "markets": [],
    }


@app.route("/api/forecast", methods=["GET", "POST"])
def api_forecast():
    if request.method == "POST":
        body = request.get_json(silent=True) or {}
        mode = str(body.get("mode") or "fresh").strip().lower()
        crop_id = str(body.get("cropId") or "onion").strip().lower()
        district_id = str(body.get("districtId") or "").strip().lower()
    else:
        mode = str(request.args.get("mode") or "fresh").strip().lower()
        crop_id = str(request.args.get("cropId") or "onion").strip().lower()
        district_id = str(request.args.get("districtId") or "").strip().lower()

    if mode not in {"fresh", "stale", "missing"}:
        mode = "fresh"

    return jsonify(_build_forecast_payload(mode, crop_id, district_id))


# -------------------------------------------------------------------
# Assistant Health Endpoint
# -------------------------------------------------------------------
@app.route("/api/assistant/health", methods=["GET"])
def assistant_health():
    return jsonify(
        {
            "ok": True,
            "configured": bool(get_sarvam_key()),
            "maxMessageChars": MAX_MESSAGE_CHARS,
            "rateLimit": {
                "requests": RATE_LIMIT_REQUESTS,
                "windowSeconds": RATE_LIMIT_WINDOW_SECONDS,
            },
        }
    )


# -------------------------------------------------------------------
# 1. Chat Endpoint (Sarvam AI v2/chat/completions)
# -------------------------------------------------------------------
@app.route("/api/assistant/chat", methods=["POST"])
def assistant_chat():
    body = request.get_json(silent=True) or {}
    lang = normalize_lang(body.get("lang"))

    allowed, retry_after = check_rate_limit(f"assistant:{get_client_ip()}")
    if not allowed:
        return error_response(
            429,
            "rate_limited",
            f"Too many requests. Please wait {retry_after} seconds and try again.",
            f"அதிக கோரிக்கைகள் அனுப்பப்பட்டுள்ளன. {retry_after} விநாடிகள் கழித்து முயற்சிக்கவும்.",
            lang,
            {"retryAfter": retry_after},
        )

    message = body.get("message")
    if not isinstance(message, str) or not message.strip():
        return error_response(
            400,
            "empty_message",
            "Please type a question before sending.",
            "அனுப்புவதற்கு முன் உங்கள் கேள்வியை உள்ளிடவும்.",
            lang,
        )

    message = message.strip()
    if len(message) > MAX_MESSAGE_CHARS:
        return error_response(
            400,
            "message_too_long",
            f"Message is too long. Please keep it under {MAX_MESSAGE_CHARS} characters.",
            f"செய்தி மிகவும் நீளமாக உள்ளது. {MAX_MESSAGE_CHARS} எழுத்துகளுக்குள் சுருக்கமாக அனுப்பவும்.",
            lang,
        )

    api_key = get_sarvam_key()
    if not api_key:
        return error_response(
            503,
            "missing_api_key",
            "Sarvam AI is not configured on the server (missing SARVAM_API_KEY). You can still use the normal form.",
            "சர்வரில் Sarvam AI அமைக்கப்படவில்லை (SARVAM_API_KEY இல்லை). வழக்கமான படிவத்தைத் தொடர்ந்து பயன்படுத்தலாம்.",
            lang,
        )

    app_context = body.get("appContext")
    if not isinstance(app_context, dict):
        app_context = {}
    else:
        app_context = dict(app_context)

    # If the user names a specific crop (e.g., banana / வாழைப்பழம்), attach its
    # data from crops.json even if a different crop is selected on screen.
    crops_data = _load_json_file("crops.json")
    mentioned = _detect_crop_from_message(message, crops_data)
    if mentioned is not None:
        app_context["mentionedCrop"] = _build_mentioned_crop_context(mentioned, lang)

    messages: list[dict[str, str]] = [
        {"role": "system", "content": build_system_prompt(lang, app_context)}
    ]

    raw_history = body.get("history")
    if isinstance(raw_history, list):
        for turn in raw_history[-MAX_HISTORY_TURNS:]:
            if not isinstance(turn, dict):
                continue
            role = turn.get("role")
            content = turn.get("content")
            if role in ("user", "assistant") and isinstance(content, str) and content.strip():
                messages.append({"role": role, "content": content.strip()[:MAX_MESSAGE_CHARS]})

    messages.append({"role": "user", "content": message})

    # Attempt 1: reasoning disabled for sarvam-105b + generous max_tokens (1024)
    resp, raw_content, _finish_reason = _call_sarvam_chat(
        api_key=api_key,
        messages=messages,
        max_tokens=1024,
        attempt=1,
    )

    if resp is None:
        return error_response(
            502,
            "sarvam_unreachable",
            "Could not reach the assistant service. Please check your internet or use the normal form.",
            "உதவியாளர் சேவையைத் தொடர்புகொள்ள முடியவில்லை. இணையத்தைச் சரிபார்க்கவும் அல்லது வழக்கமான படிவத்தைப் பயன்படுத்தவும்.",
            lang,
        )

    if resp.status_code == 429:
        return error_response(
            429,
            "upstream_rate_limited",
            "Assistant is busy right now. Please wait a moment and try again.",
            "உதவியாளர் தற்போது பிஸியாக உள்ளார். சற்று நேரம் கழித்து முயற்சிக்கவும்.",
            lang,
        )

    if not resp.ok:
        return error_response(
            502,
            "sarvam_chat_error",
            "The assistant could not answer right now. You can still use the normal calculator form.",
            "இப்போது உதவியாளரால் பதில் அளிக்க முடியவில்லை. வழக்கமான கணக்கீட்டுப் படிவத்தைத் தொடர்ந்து பயன்படுத்தலாம்.",
            lang,
        )

    reply, proposed_inputs, off_topic = parse_model_json(raw_content or "")

    # Retry once with higher max_tokens if the reply came back empty
    if not reply:
        retry_resp, retry_content, _retry_finish = _call_sarvam_chat(
            api_key=api_key,
            messages=messages,
            max_tokens=1536,
            attempt=2,
        )
        if retry_resp is not None and retry_resp.ok:
            reply, proposed_inputs, off_topic = parse_model_json(retry_content or "")

    if not reply:
        reply = (
            "மன்னிக்கவும், மீண்டும் முயற்சிக்கவும்."
            if lang == "ta"
            else "Sorry, I could not generate a reply. Please try again."
        )

    return jsonify(
        {
            "reply": reply,
            "proposedInputs": proposed_inputs,
            "offTopic": off_topic,
            "lang": lang,
        }
    )


# -------------------------------------------------------------------
# 2. Speech-to-Text Endpoint (Sarvam AI /speech-to-text, saaras:v4)
# -------------------------------------------------------------------
@app.route("/api/assistant/stt", methods=["POST"])
def assistant_stt():
    lang = normalize_lang(request.form.get("lang"))

    allowed, retry_after = check_rate_limit(f"assistant:{get_client_ip()}")
    if not allowed:
        return error_response(
            429,
            "rate_limited",
            f"Too many requests. Please wait {retry_after} seconds and try again.",
            f"அதிக கோரிக்கைகள் அனுப்பப்பட்டுள்ளன. {retry_after} விநாடிகள் கழித்து முயற்சிக்கவும்.",
            lang,
            {"retryAfter": retry_after},
        )

    api_key = get_sarvam_key()
    if not api_key:
        return error_response(
            503,
            "missing_api_key",
            "Voice input requires SARVAM_API_KEY on the server. You can type your question instead.",
            "குரல் உள்ளீட்டிற்கு சர்வரில் SARVAM_API_KEY தேவை. அதற்குப் பதிலாக தட்டச்சு செய்யலாம்.",
            lang,
        )

    audio_file = request.files.get("file")
    if not audio_file:
        return error_response(
            400,
            "missing_audio",
            "No audio recording was received.",
            "குரல் பதிவு எதுவும் கிடைக்கவில்லை.",
            lang,
        )

    audio_bytes = audio_file.read(MAX_AUDIO_BYTES + 1)
    if not audio_bytes:
        return error_response(
            400,
            "empty_audio",
            "The recording was empty. Please speak clearly and try again.",
            "குரல் பதிவு காலியாக உள்ளது. தெளிவாகப் பேசி மீண்டும் முயற்சிக்கவும்.",
            lang,
        )

    if len(audio_bytes) > MAX_AUDIO_BYTES:
        return error_response(
            400,
            "audio_too_large",
            "Voice recording is too long. Please keep it under 30 seconds.",
            "குரல் பதிவு மிகவும் நீளமாக உள்ளது. 30 விநாடிகளுக்குள் பேசவும்.",
            lang,
        )

    filename = audio_file.filename or "recording.webm"
    mimetype = audio_file.mimetype or "audio/webm"

    try:
        resp = requests.post(
            f"{SARVAM_BASE_URL}/speech-to-text",
            headers={"api-subscription-key": api_key},
            files={"file": (filename, audio_bytes, mimetype)},
            data={
                "model": SARVAM_STT_MODEL,
                "mode": "transcribe",
                "language_code": lang_to_bcp47(lang),
            },
            timeout=25,
        )
    except requests.RequestException:
        return error_response(
            502,
            "sarvam_unreachable",
            "Voice recognition could not connect. You can type your question instead.",
            "குரல் அடையாள சேவையைத் தொடர்புகொள்ள முடியவில்லை. தட்டச்சு செய்து கேட்கலாம்.",
            lang,
        )

    if not resp.ok:
        return error_response(
            502,
            "sarvam_stt_error",
            "Could not understand that audio. Please try speaking again or type your question.",
            "குரலைப் புரிந்துகொள்ள முடியவில்லை. மீண்டும் பேசவும் அல்லது தட்டச்சு செய்யவும்.",
            lang,
        )

    try:
        data = resp.json()
        transcript = str(data.get("transcript") or "").strip()
    except ValueError:
        transcript = ""

    if not transcript:
        return error_response(
            422,
            "empty_transcript",
            "No speech detected. Please try again or type your question.",
            "பேச்சு எதுவும் கேட்கவில்லை. மீண்டும் முயற்சிக்கவும் அல்லது தட்டச்சு செய்யவும்.",
            lang,
        )

    return jsonify(
        {
            "transcript": transcript[:MAX_MESSAGE_CHARS],
            "languageCode": data.get("language_code"),
        }
    )


# -------------------------------------------------------------------
# 3. Text-to-Speech Endpoint (Sarvam AI /text-to-speech, bulbul:v3)
# -------------------------------------------------------------------
@app.route("/api/assistant/tts", methods=["POST"])
def assistant_tts():
    body = request.get_json(silent=True) or {}
    lang = normalize_lang(body.get("lang"))

    allowed, retry_after = check_rate_limit(f"assistant:{get_client_ip()}")
    if not allowed:
        return error_response(
            429,
            "rate_limited",
            f"Too many requests. Please wait {retry_after} seconds and try again.",
            f"அதிக கோரிக்கைகள் அனுப்பப்பட்டுள்ளன. {retry_after} விநாடிகள் கழித்து முயற்சிக்கவும்.",
            lang,
            {"retryAfter": retry_after},
        )

    text = body.get("text")
    if not isinstance(text, str) or not text.strip():
        return error_response(
            400,
            "empty_tts_text",
            "Nothing to read aloud.",
            "வாசிக்க உரை எதுவும் இல்லை.",
            lang,
        )

    api_key = get_sarvam_key()
    if not api_key:
        return error_response(
            503,
            "missing_api_key",
            "Voice playback requires SARVAM_API_KEY on the server. You can read the text reply above.",
            "குரல் இயக்கத்திற்கு சர்வரில் SARVAM_API_KEY தேவை. மேலே உள்ள பதிலைப் படிக்கலாம்.",
            lang,
        )

    speaker = SARVAM_TTS_SPEAKER_TA if lang == "ta" else SARVAM_TTS_SPEAKER_EN

    try:
        resp = requests.post(
            f"{SARVAM_BASE_URL}/text-to-speech",
            headers={
                "api-subscription-key": api_key,
                "Content-Type": "application/json",
            },
            json={
                "text": text.strip()[:MAX_TTS_CHARS],
                "language_code": lang_to_bcp47(lang),
                "model": SARVAM_TTS_MODEL,
                "speaker": speaker,
                "pace": 1.0,
                "speech_sample_rate": 22050,
                "output_audio_codec": "wav",
            },
            timeout=25,
        )
    except requests.RequestException:
        return error_response(
            502,
            "sarvam_unreachable",
            "Voice playback failed due to a connection issue. Please read the reply on screen.",
            "இணையப் பிழையால் குரல் இயக்க முடியவில்லை. திரையில் உள்ள பதிலைப் படிக்கவும்.",
            lang,
        )

    if not resp.ok:
        return error_response(
            502,
            "sarvam_tts_error",
            "Could not generate voice audio right now. Please read the reply on screen.",
            "இப்போது குரல் ஒலியை உருவாக்க முடியவில்லை. திரையில் உள்ள பதிலைப் படிக்கவும்.",
            lang,
        )

    try:
        data = resp.json()
        audio_b64 = data["audios"][0]
    except (ValueError, KeyError, IndexError, TypeError):
        return error_response(
            502,
            "invalid_tts_response",
            "Received invalid audio data. Please read the reply on screen.",
            "தவறான ஒலித் தரவு வந்தது. திரையில் உள்ள பதிலைப் படிக்கவும்.",
            lang,
        )

    return jsonify(
        {
            "audioBase64": audio_b64,
            "mimeType": "audio/wav",
            "lang": lang,
        }
    )


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="127.0.0.1", port=port, debug=False)
