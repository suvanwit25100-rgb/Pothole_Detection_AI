import os
import io
from PIL import Image

try:
    from ultralytics import YOLO
    has_yolo = True
except ImportError:
    has_yolo = False

MODEL_PATH = os.path.join(os.path.dirname(__file__), "best.pt")

model = None

def get_model():
    global model
    if model is None and has_yolo and os.path.exists(MODEL_PATH):
        try:
            model = YOLO(MODEL_PATH)
        except Exception as e:
            print(f"Error loading model: {e}")
    return model

def process_image(image_bytes: bytes):
    """
    Process the uploaded image bytes, run YOLO inference, and return JSON results.
    """
    # Load image from bytes
    try:
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except Exception as e:
        return {"error": f"Invalid image format: {str(e)}"}
    
    current_model = get_model()
    
    if current_model:
        # Run inference
        results = current_model.predict(image, conf=0.25)
        
        detections = []
        high_severity_count = 0
        total_count = 0
        
        for result in results:
            boxes = result.boxes
            for box in boxes:
                total_count += 1
                xyxy = box.xyxy[0].tolist()
                conf = float(box.conf[0])
                cls_id = int(box.cls[0])
                
                # Assume classes are 0: Pothole (Minor), 1: Pothole (Severe), etc. depending on model
                # This needs to be adapted based on the specific classes of best.pt
                class_name = model.names[cls_id] if hasattr(model, 'names') else str(cls_id)
                
                # Simple logic: if 'severe' is in class name or it's a specific class, treat as severe
                is_severe = "severe" in class_name.lower() or cls_id == 1
                
                if is_severe:
                    high_severity_count += 1
                
                detections.append({
                    "bbox": xyxy,
                    "confidence": conf,
                    "class": class_name,
                    "severity": "High" if is_severe else "Low"
                })
        
        return {
            "detections": detections,
            "summary": {
                "total_potholes": total_count,
                "high_severity": high_severity_count
            }
        }
    else:
        # Mock Response if model isn't available
        return {
            "warning": "best.pt model not found or ultralytics not installed. Sending mock data.",
            "detections": [
                {
                    "bbox": [100, 150, 300, 400],
                    "confidence": 0.89,
                    "class": "Pothole",
                    "severity": "High"
                },
                {
                    "bbox": [400, 250, 500, 600],
                    "confidence": 0.72,
                    "class": "Patch",
                    "severity": "Low"
                }
            ],
            "summary": {
                "total_potholes": 2,
                "high_severity": 1
            }
        }
