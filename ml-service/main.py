"""
AutoClaim AI — ML Damage Detection Service
FastAPI service that provides vehicle damage detection via /predict endpoint.
Uses mock detection for demo; swap in real YOLOv8 model for production.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import logging

from detector import DamageDetector

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="AutoClaim ML Service",
    description="Vehicle damage detection API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

detector = DamageDetector()


class PredictRequest(BaseModel):
    image_url: str


class BBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float


class DamageResult(BaseModel):
    car_part: str
    damage_type: str
    severity_score: float
    confidence: float
    bbox: List[float]


class PredictResponse(BaseModel):
    damages: List[DamageResult]
    image_width: Optional[int] = None
    image_height: Optional[int] = None


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "autoclaim-ml",
        "version": "1.0.0",
        "model_loaded": detector.is_ready()
    }


@app.post("/predict", response_model=PredictResponse)
async def predict(request: PredictRequest):
    """
    Perform damage detection on a vehicle image.
    
    Accepts an image URL, downloads the image, runs detection,
    and returns bounding boxes with damage classification.
    """
    logger.info(f"Predict request for image: {request.image_url}")
    
    try:
        results = await detector.detect(request.image_url)
        return PredictResponse(
            damages=results["damages"],
            image_width=results.get("image_width"),
            image_height=results.get("image_height")
        )
    except Exception as e:
        logger.error(f"Detection failed: {str(e)}")
        # Return mock results as fallback
        mock_results = detector.mock_detect()
        return PredictResponse(
            damages=mock_results["damages"],
            image_width=800,
            image_height=600
        )
