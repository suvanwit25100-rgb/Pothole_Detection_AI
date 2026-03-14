"""
Extract GPS coordinates from image EXIF data or video metadata.
"""
import io
from PIL import Image
from PIL.ExifTags import TAGS, GPSTAGS


def _get_gps_info(image: Image.Image) -> dict | None:
    """Extract GPS info dict from image EXIF."""
    try:
        exif_data = image._getexif()
        if not exif_data:
            return None

        gps_info = {}
        for tag_id, value in exif_data.items():
            tag_name = TAGS.get(tag_id, tag_id)
            if tag_name == "GPSInfo":
                for gps_tag_id in value:
                    gps_tag_name = GPSTAGS.get(gps_tag_id, gps_tag_id)
                    gps_info[gps_tag_name] = value[gps_tag_id]
                return gps_info
        return None
    except Exception:
        return None


def _convert_to_degrees(value):
    """Convert GPS coordinate tuple to decimal degrees."""
    try:
        d = float(value[0])
        m = float(value[1])
        s = float(value[2])
        return d + (m / 60.0) + (s / 3600.0)
    except (TypeError, IndexError, ZeroDivisionError):
        return None


def extract_gps_from_image(image_bytes: bytes) -> dict | None:
    """
    Extract GPS coordinates from image EXIF metadata.
    
    Returns: {"latitude": float, "longitude": float} or None if not found.
    """
    try:
        image = Image.open(io.BytesIO(image_bytes))
        gps_info = _get_gps_info(image)

        if not gps_info:
            return None

        lat = _convert_to_degrees(gps_info.get("GPSLatitude"))
        lng = _convert_to_degrees(gps_info.get("GPSLongitude"))

        if lat is None or lng is None:
            return None

        # Handle hemisphere
        lat_ref = gps_info.get("GPSLatitudeRef", "N")
        lng_ref = gps_info.get("GPSLongitudeRef", "E")

        if lat_ref == "S":
            lat = -lat
        if lng_ref == "W":
            lng = -lng

        return {"latitude": lat, "longitude": lng}
    except Exception as e:
        print(f"[EXIF Extractor] Error: {e}")
        return None


def extract_gps_from_video(video_path: str) -> dict | None:
    """
    Extract GPS from video using ffprobe.
    Returns: {"latitude": float, "longitude": float} or None.
    """
    try:
        import subprocess
        import json

        result = subprocess.run(
            [
                "ffprobe", "-v", "quiet",
                "-print_format", "json",
                "-show_format", video_path
            ],
            capture_output=True, text=True, timeout=10
        )

        if result.returncode != 0:
            return None

        data = json.loads(result.stdout)
        tags = data.get("format", {}).get("tags", {})

        # Try common GPS tag names
        lat = tags.get("location", tags.get("com.apple.quicktime.location.ISO6709", ""))

        if lat:
            # Parse ISO 6709 format: +21.2514+081.6296/
            import re
            match = re.match(r'([+-]\d+\.?\d*?)([+-]\d+\.?\d*)', lat)
            if match:
                return {
                    "latitude": float(match.group(1)),
                    "longitude": float(match.group(2))
                }
        return None
    except Exception as e:
        print(f"[Video GPS] Error: {e}")
        return None
