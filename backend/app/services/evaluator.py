from app.services.similarity_pytorch import (
    calculate_similarity,
    calculate_keyword_coverage,
    calculate_length_similarity
)
from app.services.error_analysis import ErrorAnalysis
from typing import Dict, Optional

def evaluate_answer(
    extracted_text: str,
    model_answer: str,
    max_score: float = 10.0,
    ocr_confidence: Optional[float] = None,
    ground_truth_text: Optional[str] = None,
    actual_score: Optional[float] = None
) -> dict:
    """
    Evaluate student answer against model answer.
    
    Args:
        extracted_text: Text extracted from student's handwritten answer
        model_answer: Correct/model answer
        max_score: Maximum possible score
    
    Returns:
        Dictionary with score, feedback, and metrics
    """
    # Calculate similarity metrics
    similarity_score = calculate_similarity(extracted_text, model_answer)
    keyword_coverage = calculate_keyword_coverage(extracted_text, model_answer)
    length_similarity = calculate_length_similarity(extracted_text, model_answer)
    
    # Calculate final score using weighted formula
    # Similarity: 60%, Keyword Coverage: 30%, Length: 10%
    weighted_score = (
        similarity_score * 0.6 +
        keyword_coverage * 0.3 +
        length_similarity * 0.1
    )
    
    # Scale to max_score
    final_score = weighted_score * max_score
    
    # Generate feedback
    feedback = generate_feedback(
        similarity_score,
        keyword_coverage,
        length_similarity,
        extracted_text,
        model_answer
    )
    
    # Error analysis for benchmarking
    ocr_analysis = ErrorAnalysis.analyze_ocr_errors(
        extracted_text=extracted_text,
        ground_truth_text=ground_truth_text,
        ocr_confidence=ocr_confidence
    )
    
    evaluation_analysis = ErrorAnalysis.analyze_evaluation_errors(
        extracted_text=extracted_text,
        model_answer=model_answer,
        predicted_score=final_score,
        actual_score=actual_score
    )
    
    error_report = ErrorAnalysis.generate_error_report(ocr_analysis, evaluation_analysis)
    
    return {
        "score": round(final_score, 2),
        "max_score": max_score,
        "feedback": feedback,
        "similarity_score": round(similarity_score, 4),
        "keyword_coverage": round(keyword_coverage, 4),
        "error_analysis": error_report,
        "ocr_confidence": ocr_confidence,
    }

def generate_feedback(
    similarity: float,
    keyword_coverage: float,
    length_similarity: float,
    extracted_text: str,
    model_answer: str
) -> str:
    """
    Generate feedback based on evaluation metrics.
    """
    feedback_parts = []
    
    # Similarity feedback
    if similarity >= 0.8:
        feedback_parts.append("Excellent! Your answer closely matches the model answer.")
    elif similarity >= 0.6:
        feedback_parts.append("Good attempt. Your answer is similar to the model answer but could be more precise.")
    elif similarity >= 0.4:
        feedback_parts.append("Your answer is partially correct but needs improvement.")
    else:
        feedback_parts.append("Your answer differs significantly from the model answer.")
    
    # Keyword coverage feedback
    if keyword_coverage >= 0.8:
        feedback_parts.append("You've covered most of the key concepts.")
    elif keyword_coverage >= 0.5:
        feedback_parts.append("You've covered some key concepts, but important points are missing.")
    else:
        feedback_parts.append("Many important concepts are missing from your answer.")
    
    # Length feedback
    extracted_words = len(extracted_text.split())
    model_words = len(model_answer.split())
    
    if extracted_words < model_words * 0.5:
        feedback_parts.append("Your answer seems too brief. Consider providing more detail.")
    elif extracted_words > model_words * 1.5:
        feedback_parts.append("Your answer is quite lengthy. Try to be more concise while covering all points.")
    
    # Overall score feedback
    overall_score = (similarity * 0.6 + keyword_coverage * 0.3 + length_similarity * 0.1)
    if overall_score >= 0.8:
        feedback_parts.append("Overall, this is an excellent answer!")
    elif overall_score >= 0.6:
        feedback_parts.append("This is a good answer with room for improvement.")
    elif overall_score >= 0.4:
        feedback_parts.append("This answer needs significant improvement.")
    else:
        feedback_parts.append("Please review the model answer and try again.")
    
    return " ".join(feedback_parts)

