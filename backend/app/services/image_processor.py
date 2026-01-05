import cv2
import numpy as np
from PIL import Image
import io

def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """
    Preprocess image for better OCR accuracy.
    Converts to grayscale, applies denoising, and thresholding.
    """
    # Read image from bytes
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    if img is None:
        raise ValueError("Could not decode image")
    
    # Convert to grayscale
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # Apply denoising
    denoised = cv2.fastNlMeansDenoising(gray, None, 10, 7, 21)
    
    # Apply adaptive thresholding
    thresh = cv2.adaptiveThreshold(
        denoised, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2
    )
    
    return thresh

def enhance_image_for_ocr(image_bytes: bytes) -> bytes:
    """
    Enhance image and return as bytes for OCR processing.
    """
    processed = preprocess_image(image_bytes)
    
    # Convert back to bytes
    _, buffer = cv2.imencode('.png', processed)
    return buffer.tobytes()

