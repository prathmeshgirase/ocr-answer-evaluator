from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re
from typing import List, Tuple

def calculate_similarity(text1: str, text2: str) -> float:
    """
    Calculate cosine similarity between two texts using TF-IDF.
    
    Returns:
        Similarity score between 0 and 1
    """
    if not text1 or not text2:
        return 0.0
    
    # Normalize texts
    text1 = normalize_text(text1)
    text2 = normalize_text(text2)
    
    if not text1 or not text2:
        return 0.0
    
    # Create TF-IDF vectors
    vectorizer = TfidfVectorizer()
    try:
        tfidf_matrix = vectorizer.fit_transform([text1, text2])
        similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
        return float(similarity)
    except Exception:
        return 0.0

def normalize_text(text: str) -> str:
    """
    Normalize text for comparison.
    """
    # Convert to lowercase
    text = text.lower()
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text)
    # Remove special characters (keep alphanumeric and spaces)
    text = re.sub(r'[^a-z0-9\s]', '', text)
    return text.strip()

def extract_keywords(text: str, min_length: int = 3) -> List[str]:
    """
    Extract keywords from text.
    """
    normalized = normalize_text(text)
    words = normalized.split()
    # Filter out short words and common stop words
    stop_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could', 'may', 'might', 'must', 'can'}
    keywords = [word for word in words if len(word) >= min_length and word not in stop_words]
    return list(set(keywords))  # Remove duplicates

def calculate_keyword_coverage(answer_text: str, model_answer: str) -> float:
    """
    Calculate how many keywords from model answer are present in student answer.
    
    Returns:
        Coverage score between 0 and 1
    """
    model_keywords = extract_keywords(model_answer)
    answer_keywords = extract_keywords(answer_text)
    
    if not model_keywords:
        return 1.0  # No keywords to match
    
    # Count how many model keywords appear in answer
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

