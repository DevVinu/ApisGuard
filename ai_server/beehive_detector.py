from pathlib import Path
from ultralytics import YOLO

THREAT_CLASSES = {"hornet", "lizard", "wasp"}


class BeehiveThreatDetector:
    def __init__(self, weights_path: str, conf_threshold: float = 0.45):
        self.model = YOLO(weights_path)
        self.conf_threshold = conf_threshold

    def detect(self, source) -> dict:
        results = self.model.predict(source=source, conf=self.conf_threshold, verbose=False)
        r = results[0]
        names = r.names
        detections = []

        for box in r.boxes:
            cls_id = int(box.cls[0])
            label = names[cls_id]
            conf = float(box.conf[0])
            category = "threat" if label in THREAT_CLASSES else "bee"
            detections.append({
                "detected_object": label,
                "category": category,
                "confidence": round(conf, 4),
                "bbox_xyxy": [round(float(x), 1) for x in box.xyxy[0]],
            })

        threats = [d for d in detections if d["category"] == "threat"]
        top_threat = max(threats, key=lambda d: d["confidence"], default=None)

        return {
            "alert": len(threats) > 0,
            "threat_count": len(threats),
            "top_threat": top_threat,
            "detections": detections,
        }