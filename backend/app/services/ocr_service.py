import pytesseract
from PIL import Image
import io
from typing import Optional, List, Dict
from app.services.image_processor import enhance_image_for_ocr

# Configure Tesseract path (Windows users may need to set this)
# pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

# Supported Indic languages
SUPPORTED_LANGUAGES = {
    'eng': 'English',
    'hin': 'Hindi',
    'mar': 'Marathi',
    'guj': 'Gujarati',
    'pan': 'Punjabi',
    'tam': 'Tamil',
    'tel': 'Telugu',
    'kan': 'Kannada',
    'mal': 'Malayalam',
    'ben': 'Bengali',
    'ori': 'Odia',
    'asm': 'Assamese',
}

def get_available_languages() -> List[str]:
    """
    Get list of available Tesseract language codes.
    Returns languages that are actually installed on the system.
    """
    try:
        available = pytesseract.get_languages()
        # Filter to only include supported languages
        return [lang for lang in available if lang in SUPPORTED_LANGUAGES.keys()]
    except Exception:
        # Fallback to English if language detection fails
        return ['eng']

def detect_language_code(language: Optional[str] = None) -> str:
    """
    Detect or validate language code for OCR.
    
    Args:
        language: Language code (e.g., 'hin', 'mar', 'eng')
    
    Returns:
        Valid language code (defaults to 'eng' or multi-language)
    """
    if language and language in SUPPORTED_LANGUAGES:
        available = get_available_languages()
        if language in available:
            return language
    
    available = get_available_languages()
    if 'eng' in available:
        return 'eng'
    elif available:
        return available[0]
    else:
        return 'eng'  # Fallback

def extract_text(
    image_bytes: bytes, 
    preprocess: bool = True,
    language: Optional[str] = None
) -> str:
    """
    Extract text from image using Tesseract OCR with Indic script support.
    
    Args:
        image_bytes: Image file as bytes
        preprocess: Whether to preprocess image before OCR
        language: Language code (e.g., 'eng', 'hin', 'mar'). 
                 If None, defaults to English. Can use multi-language like 'eng+hin'
    
    Returns:
        Extracted text string
    """
    try:
        # Preprocess image if requested
        if preprocess:
            processed_bytes = enhance_image_for_ocr(image_bytes)
            image = Image.open(io.BytesIO(processed_bytes))
        else:
            image = Image.open(io.BytesIO(image_bytes))
        
        # Detect/validate language
        lang_code = detect_language_code(language)
        
        # Extract text using Tesseract with language support
        # Note: For Indic scripts, ensure Tesseract language data is installed
        # Install command example: sudo apt-get install tesseract-ocr-hin tesseract-ocr-mar
        text = pytesseract.image_to_string(
            image,
            lang=lang_code,
            config='--psm 6'  # Assume uniform block of text
        )
        
        # Clean up text
        text = text.strip()
        
        return text if text else "No text could be extracted from the image."
    
    except Exception as e:
        error_msg = str(e)
        if "tesseract" in error_msg.lower() or "not found" in error_msg.lower():
            raise Exception(
                "Tesseract OCR is not installed or not in PATH. "
                "Please install Tesseract from https://github.com/UB-Mannheim/tesseract/wiki "
                "For Indic scripts, install language packs: "
                "sudo apt-get install tesseract-ocr-hin tesseract-ocr-mar (Linux) "
                "or configure the path in ocr_service.py"
            )
        elif "language" in error_msg.lower() or "lang" in error_msg.lower():
            # Language not available, fallback to English
            try:
                image = Image.open(io.BytesIO(image_bytes))
                text = pytesseract.image_to_string(image, lang='eng', config='--psm 6')
                return text.strip() if text.strip() else "No text could be extracted from the image."
            except:
                raise Exception(f"OCR extraction failed: {error_msg}")
        raise Exception(f"OCR extraction failed: {error_msg}")

def extract_text_multilang(
    image_bytes: bytes,
    languages: List[str],
    preprocess: bool = True
) -> Dict[str, str]:
    """
    Extract text using multiple languages and return best result.
    
    Args:
        image_bytes: Image file as bytes
        languages: List of language codes to try
        preprocess: Whether to preprocess image
    
    Returns:
        Dictionary mapping language codes to extracted text
    """
    results = {}
    available = get_available_languages()
    
    for lang in languages:
        if lang in available:
            try:
                text = extract_text(image_bytes, preprocess, lang)
                results[lang] = text
            except Exception:
                continue
    
    return results

def get_ocr_confidence(image_bytes: bytes, language: Optional[str] = None) -> float:
    """
    Get OCR confidence score.
    
    Args:
        image_bytes: Image file as bytes
        language: Language code for OCR
    
    Returns:
        Average confidence score (0-100)
    """
    try:
        image = Image.open(io.BytesIO(image_bytes))
        lang_code = detect_language_code(language)
        data = pytesseract.image_to_data(
            image, 
            lang=lang_code,
            output_type=pytesseract.Output.DICT
        )
        
        confidences = [int(conf) for conf in data['conf'] if int(conf) > 0]
        
        if not confidences:
            return 0.0
        
        return sum(confidences) / len(confidences)
    
    except Exception:
        return 0.0

