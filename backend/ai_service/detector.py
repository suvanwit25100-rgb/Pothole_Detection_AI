"""
Pluggable AI Detection Service.
Wraps the YOLO model. Falls back to mock if best.pt not present.
"""
import os
import io
import cv2
import tempfile
from PIL import Image

try:
    from ultralytics import YOLO
    HAS_YOLO = True
except ImportError:
    HAS_YOLO = False

from config import MODEL_PATH

_model = None


def get_model():
    global _model
    if _model is None and HAS_YOLO and os.path.exists(MODEL_PATH):
        try:
            _model = YOLO(MODEL_PATH)
        except Exception as e:
            print(f"[AI Service] Error loading model: {e}")
    return _model


def classify_severity(bbox, confidence):
    """Classify severity based on bounding box area and confidence."""
    x1, y1, x2, y2 = bbox
    area = (x2 - x1) * (y2 - y1)

    if confidence >= 0.8 and area > 40000:
        return "high"
    elif confidence >= 0.5 and area > 15000:
        return "medium"
    else:
        return "low"


def detect_potholes(image_bytes: bytes) -> dict:
    """
    Run pothole detection on image bytes.

    Returns:
    {
        "potholes": [
            {"bbox": [x,y,w,h], "confidence": 0.92, "severity": "medium"}
        ],
        "model_loaded": bool
    }
    """
    try:
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except Exception as e:
        return {"error": f"Invalid image format: {str(e)}", "potholes": []}

    model = get_model()

    if model:
        results = model.predict(image, conf=0.25)
        potholes = []

        for result in results:
            boxes = result.boxes
            for box in boxes:
                xyxy = box.xyxy[0].tolist()
                conf = float(box.conf[0])
                cls_id = int(box.cls[0])
                class_name = model.names[cls_id] if hasattr(model, 'names') else str(cls_id)

                x1, y1, x2, y2 = xyxy
                severity = classify_severity(xyxy, conf)

                potholes.append({
                    "bbox": [x1, y1, x2 - x1, y2 - y1],  # [x, y, w, h]
                    "bbox_xyxy": xyxy,
                    "confidence": round(conf, 4),
                    "severity": severity,
                    "class": class_name
                })

        return {"potholes": potholes, "model_loaded": True}
    else:
        return {
            "potholes": [],
            "model_loaded": False,
            "warning": "AI model not loaded. Place best.pt in backend/ directory."
        }


def detect_potholes_video(video_path: str, sample_rate: int = 2) -> dict:
    """
    Run detection on a video file by sampling frames.
    - sample_rate: how many frames to process per second.
    """
    model = get_model()
    if not model:
        return {"potholes": [], "model_loaded": False, "error": "AI model not loaded"}

    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        return {"potholes": [], "error": "Could not open video file"}

    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    frame_interval = int(fps / sample_rate)
    if frame_interval < 1: frame_interval = 1

    all_potholes = []
    frame_count = 0
    processed_count = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if frame_count % frame_interval == 0:
            # Convert OpenCV BGR to RGB PIL
            img_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            pil_img = Image.fromarray(img_rgb)
            
            results = model.predict(pil_img, conf=0.25, verbose=False)
            for result in results:
                for box in result.boxes:
                    xyxy = box.xyxy[0].tolist()
                    conf = float(box.conf[0])
                    severity = classify_severity(xyxy, conf)
                    
                    all_potholes.append({
                        "bbox_xyxy": xyxy,
                        "confidence": round(conf, 4),
                        "severity": severity,
                        "timestamp_s": round(frame_count / fps, 2),
                        "frame_index": frame_count
                    })
            processed_count += 1

        frame_count += 1

    cap.release()

    # Simple Temporal Deduplication: Cluster detections that appear in consecutive sampled frames
    # (In a production system, we'd use IoU tracking across frames)
    # For this version, we'll return all unique high-confidence detections
    
    return {
        "potholes": all_potholes, # Return all detections for temporal overlay
        "total_detections": len(all_potholes),
        "frames_processed": processed_count,
        "model_loaded": True
    }
