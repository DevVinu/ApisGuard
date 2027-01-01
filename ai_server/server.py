import os
import time
from datetime import datetime, timezone
from pathlib import Path
import tempfile
import requests
from fastapi import FastAPI, File, UploadFile
from beehive_detector import BeehiveThreatDetector

app = FastAPI()
BASE_DIR = Path(__file__).resolve().parent
detector = BeehiveThreatDetector(
    weights_path=str(BASE_DIR / "models" / "best.pt"),
    conf_threshold=0.45,
)

RTDB_URL = "https://apisguard-a1f8a-default-rtdb.firebaseio.com"
RTDB_AUTH = os.getenv("FIREBASE_DB_SECRET", "")
COOLDOWN_SEC = 15
_last_alert_time = 0.0


def push_alert_to_rtdb(result: dict) -> None:
    global _last_alert_time
    if not result.get("alert") or not result.get("top_threat"):
        return

    now = time.time()
    if now - _last_alert_time < COOLDOWN_SEC:
        return
    _last_alert_time = now

    top = result["top_threat"]
    payload = {
        "alertType": f"AI_{top['detected_object'].upper()}",
        "severity": "critical",
        "message": f"Detected {top['detected_object']} ({top['confidence']:.0%})",
        "isResolved": False,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    url = f"{RTDB_URL}/alerts.json" + (f"?auth={RTDB_AUTH}" if RTDB_AUTH else "")
    try:
        resp = requests.post(url, json=payload, timeout=5)
        resp.raise_for_status()
    except Exception as exc:
        print(f"[RTDB] Alert push failed: {exc}")


@app.post("/detect")
async def detect_frame(file: UploadFile = File(...)):
    suffix = Path(file.filename or "frame.jpg").suffix or ".jpg"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        tmp.write(await file.read())
        tmp_path = tmp.name

    try:
        result = detector.detect(tmp_path)
    finally:
        Path(tmp_path).unlink(missing_ok=True)

    push_alert_to_rtdb(result)  # <-- added right here
    return result