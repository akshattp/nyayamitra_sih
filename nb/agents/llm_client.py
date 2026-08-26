import os
import json
import urllib.request
import urllib.error
from typing import Dict, Any, Optional
from config import GEMINI_API_KEY, GEMINI_MODEL, FALLBACK_MODE

# In-memory flag to prevent repeated slow retries if API quota is 429
_API_QUOTA_EXHAUSTED = False

def call_gemini_json(prompt: str, system_instruction: str = "", model_name: str = GEMINI_MODEL) -> Optional[Dict[str, Any]]:
    """
    Executes a structured JSON generation call to Google Gemini.
    Returns parsed JSON dictionary if successful, or None if quota/network error occurs.
    """
    global _API_QUOTA_EXHAUSTED
    if _API_QUOTA_EXHAUSTED:
        return None

    if not GEMINI_API_KEY or GEMINI_API_KEY.startswith("REPLACE_"):
        return None
        
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={GEMINI_API_KEY}"
    combined_prompt = f"System Instruction: {system_instruction}\n\nTask: {prompt}" if system_instruction else prompt
    
    payload = {
        "contents": [{
            "parts": [{"text": combined_prompt}]
        }],
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": 0.1
        }
    }
    
    try:
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"}
        )
        with urllib.request.urlopen(req, timeout=4) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            candidate = data.get("candidates", [{}])[0]
            text = candidate.get("content", {}).get("parts", [{}])[0].get("text", "")
            return json.loads(text)
    except urllib.error.HTTPError as e:
        if e.code in (429, 403, 404):
            _API_QUOTA_EXHAUSTED = True
            print(f"[NyayaMitra LLM Engine] Notice: Gemini API returned HTTP {e.code}. Using instant deterministic synthesis engine.")
        return None
    except Exception as e:
        print(f"[NyayaMitra LLM Engine] Notice: {e}. Using deterministic synthesis engine.")
        return None
