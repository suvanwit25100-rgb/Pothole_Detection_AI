"""
Reverse geocoding via OpenStreetMap Nominatim API.
"""
import requests
from config import NOMINATIM_URL


def reverse_geocode(lat: float, lng: float) -> dict:
    """
    Convert coordinates to address components.
    Returns: {"road_name": str, "city": str, "state": str, "country": str}
    """
    try:
        response = requests.get(
            NOMINATIM_URL,
            params={
                "lat": lat,
                "lon": lng,
                "format": "json",
                "addressdetails": 1,
                "zoom": 18,
            },
            headers={"User-Agent": "AutonomousPotholeIntelligence/1.0"},
            timeout=5,
        )
        response.raise_for_status()
        data = response.json()
        address = data.get("address", {})

        road_name = (
            address.get("road")
            or address.get("highway")
            or address.get("neighbourhood")
            or data.get("display_name", "Unknown Road")
        )

        return {
            "road_name": road_name,
            "city": address.get("city") or address.get("town") or address.get("village", ""),
            "state": address.get("state", ""),
            "country": address.get("country", ""),
            "display_name": data.get("display_name", ""),
        }
    except Exception as e:
        print(f"[Geocoder] Error: {e}")
        return {
            "road_name": "Unknown",
            "city": "",
            "state": "",
            "country": "",
            "display_name": "",
        }
