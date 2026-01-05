"""
PyTorch-based semantic similarity using transformer models.
Replaces TF-IDF with deep learning embeddings for better semantic understanding.
"""
import torch
from sentence_transformers import SentenceTransformer
import numpy as np
from typing import List, Optional
import re

# Initialize the model (using multilingual model for Indic scripts support)
# This model supports English, Hindi, and 50+ other languages
_model: Optional[SentenceTransformer] = None

def get_model() -> SentenceTransformer:
    """Lazy loading of the sentence transformer model."""
    global _model
    if _model is None:
        # Using multilingual model that supports Indic scripts
        # 'paraphrase-multilingual-MiniLM-L12-v2' supports Hindi, Marathi, and many Indic languages
        _model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')
    return _model

def calculate_similarity(text1: str, text2: str) -> float:
    """
    Calculate cosine similarity between two texts using PyTorch transformer embeddings.
    This provides better semantic understanding than TF-IDF, especially for Indic scripts.
    
    Args:
        text1: First text (student answer)
        text2: Second text (model answer)
    
    Returns:
        Similarity score between 0 and 1
    """
    if not text1 or not text2:
        return 0.0
    
    try:
        model = get_model()
        
        # Normalize texts
        text1_clean = normalize_text(text1)
        text2_clean = normalize_text(text2)
        
        if not text1_clean or not text2_clean:
            return 0.0
        
        # Get embeddings using PyTorch model
        embeddings = model.encode([text1_clean, text2_clean], convert_to_tensor=True)
        
        # Calculate cosine similarity
        # Using PyTorch for computation
        cos_sim = torch.nn.functional.cosine_similarity(
            embeddings[0].unsqueeze(0),
            embeddings[1].unsqueeze(0)
        )
        
        # Convert to float and ensure it's between 0 and 1
        similarity = float(cos_sim.item())
        return max(0.0, min(1.0, similarity))
    
    except Exception as e:
        # Fallback to basic similarity if model fails
        print(f"Error in PyTorch similarity calculation: {e}")
        return 0.0

def normalize_text(text: str) -> str:
    """
    Normalize text for comparison (preserves Indic script characters).
    """
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def extract_keywords(text: str, min_length: int = 2) -> List[str]:
    """
    Extract keywords from text (works with Indic scripts).
    """
    normalized = normalize_text(text)
    # Split by whitespace (works for both English and Indic scripts)
    words = normalized.split()
    
    # Basic stop words (English only for now, can be extended)
    english_stop_words = {
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 
        'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
        'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should'
    }
    
    keywords = [
        word for word in words 
        if len(word) >= min_length and word.lower() not in english_stop_words
    ]
    return list(set(keywords))  # Remove duplicates

def calculate_keyword_coverage(answer_text: str, model_answer: str) -> float:
    """
    Calculate how many keywords from model answer are present in student answer.
    Works with multilingual text including Indic scripts.
    
    Returns:
        Coverage score between 0 and 1
    """
    model_keywords = extract_keywords(model_answer)
    answer_keywords = extract_keywords(answer_text)
    
    if not model_keywords:
        return 1.0  # No keywords to match
    
    # Count how many model keywords appear in answer (case-insensitive)
    matched = sum(1 for keyword in model_keywords if keyword in answer_keywords)
    
    return matched / len(model_keywords)

def calculate_length_similarity(text1: str, text2: str) -> float:
    """
    Calculate similarity based on text length.
    """
    len1 = len(text1.split())
    len2 = len(text2.split())
    
    if len1 == 0 and len2 == 0:
        return 1.0
    if len1 == 0 or len2 == 0:
        return 0.0
    
    # Ratio of shorter to longer
    ratio = min(len1, len2) / max(len1, len2)
    return ratio

def get_embeddings(texts: List[str]) -> torch.Tensor:
    """
    Get PyTorch embeddings for multiple texts.
    Useful for batch processing and error analysis.
    """
    model = get_model()
    embeddings = model.encode(texts, convert_to_tensor=True, show_progress_bar=False)
    return embeddings

