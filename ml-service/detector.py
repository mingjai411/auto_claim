"""
Mock Damage Detector for AutoClaim AI.
Simulates YOLOv8-based damage detection with realistic results.
Replace mock_detect() internals with real model inference for production.
"""

import random
import logging
from typing import Dict, List, Any, Optional
import httpx
from io import BytesIO

try:
    from PIL import Image
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

try:
    import numpy as np
    HAS_NUMPY = True
except ImportError:
    HAS_NUMPY = False

logger = logging.getLogger(__name__)

# Damage detection classes
CAR_PARTS = [
    "front_bumper", "rear_bumper", "hood", "fender", "door",
    "windshield", "headlight", "taillight", "side_mirror",
    "quarter_panel", "trunk", "roof", "grille"
]

DAMAGE_TYPES = [
    "scratch", "dent", "crack", "shatter", "misalignment", "paint_damage"
]

# Realistic bounding box regions for different car parts (normalized 0-1)
PART_REGIONS = {
    "front_bumper": (0.15, 0.65, 0.85, 0.95),
    "rear_bumper": (0.15, 0.65, 0.85, 0.95),
    "hood": (0.20, 0.20, 0.80, 0.55),
    "fender": (0.02, 0.35, 0.25, 0.70),
    "door": (0.25, 0.25, 0.60, 0.75),
    "windshield": (0.20, 0.10, 0.80, 0.45),
    "headlight": (0.05, 0.45, 0.25, 0.65),
    "taillight": (0.75, 0.45, 0.95, 0.65),
    "side_mirror": (0.0, 0.30, 0.12, 0.50),
    "quarter_panel": (0.60, 0.30, 0.95, 0.70),
    "trunk": (0.20, 0.25, 0.80, 0.60),
    "roof": (0.15, 0.05, 0.85, 0.25),
    "grille": (0.30, 0.55, 0.70, 0.75),
}

# Severity weights per damage type
SEVERITY_RANGES = {
    "scratch": (0.1, 0.4),
    "dent": (0.3, 0.7),
    "crack": (0.4, 0.8),
    "shatter": (0.7, 1.0),
    "misalignment": (0.3, 0.6),
    "paint_damage": (0.2, 0.5),
}


class DamageDetector:
    def __init__(self, model_path: Optional[str] = None):
        self.model_path = model_path
        self.model = None
        self._ready = True
        logger.info("DamageDetector initialized (mock mode)")

    def is_ready(self) -> bool:
        return self._ready

    async def detect(self, image_url: str) -> Dict[str, Any]:
        """
        Download image and run detection.
        Falls back to mock detection if image download fails.
        """
        image_width = 800
        image_height = 600

        try:
            async with httpx.AsyncClient(timeout=10.0, verify=False) as client:
                response = await client.get(image_url)
                if response.status_code == 200 and HAS_PIL:
                    image = Image.open(BytesIO(response.content))
                    image_width = image.width
                    image_height = image.height
                    logger.info(f"Image loaded: {image_width}x{image_height}")
        except Exception as e:
            logger.warning(f"Could not download image: {e}")

        # In production, run real model inference here:
        # results = self.model(image)
        # For now, generate realistic mock results
        damages = self._generate_detections(image_width, image_height)

        return {
            "damages": damages,
            "image_width": image_width,
            "image_height": image_height
        }

    def mock_detect(self) -> Dict[str, Any]:
        """Generate mock detection results."""
        damages = self._generate_detections(800, 600)
        return {
            "damages": damages,
            "image_width": 800,
            "image_height": 600
        }

    def _generate_detections(self, img_w: int, img_h: int) -> List[Dict[str, Any]]:
        """Generate realistic mock damage detections."""
        num_damages = random.randint(1, 4)
        used_parts = set()
        damages = []

        for _ in range(num_damages):
            # Pick a unique car part
            available_parts = [p for p in CAR_PARTS if p not in used_parts]
            if not available_parts:
                break
            
            car_part = random.choice(available_parts)
            used_parts.add(car_part)

            # Pick appropriate damage type
            damage_type = random.choice(DAMAGE_TYPES)

            # Generate severity based on damage type
            sev_min, sev_max = SEVERITY_RANGES.get(damage_type, (0.2, 0.6))
            severity = round(random.uniform(sev_min, sev_max), 2)

            # Generate confidence (usually high for clear damages)
            confidence = round(random.uniform(0.65, 0.98), 2)

            # Generate bounding box from part region templates
            region = PART_REGIONS.get(car_part, (0.2, 0.2, 0.8, 0.8))
            
            # Add some random jitter
            jitter = 0.05
            x1 = max(0, region[0] + random.uniform(-jitter, jitter))
            y1 = max(0, region[1] + random.uniform(-jitter, jitter))
            x2 = min(1, region[2] + random.uniform(-jitter, jitter))
            y2 = min(1, region[3] + random.uniform(-jitter, jitter))

            # Convert to pixel coordinates
            bbox = [
                round(x1 * img_w),
                round(y1 * img_h),
                round(x2 * img_w),
                round(y2 * img_h)
            ]

            damages.append({
                "car_part": car_part,
                "damage_type": damage_type,
                "severity_score": severity,
                "confidence": confidence,
                "bbox": bbox
            })

        return damages
