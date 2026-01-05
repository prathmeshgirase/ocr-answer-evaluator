"""
Error analysis framework for evaluating OCR and evaluation accuracy.
Provides comprehensive metrics for benchmarking real-world performance.
"""
from typing import Dict, List, Optional, Tuple
import re
from difflib import SequenceMatcher
from app.services.similarity_pytorch import calculate_similarity, get_model
import torch

class ErrorAnalysis:
    """
    Comprehensive error analysis for OCR and evaluation pipeline.
    """
    
    @staticmethod
    def analyze_ocr_errors(
        extracted_text: str,
        ground_truth_text: Optional[str] = None,
        ocr_confidence: Optional[float] = None
    ) -> Dict:
        """
        Analyze OCR extraction errors.
        
        Args:
            extracted_text: Text extracted by OCR
            ground_truth_text: Actual text (if available for benchmarking)
            ocr_confidence: OCR confidence score
        
        Returns:
            Dictionary with OCR error metrics
        """
        analysis = {
            "extracted_length": len(extracted_text),
            "extracted_word_count": len(extracted_text.split()),
            "ocr_confidence": ocr_confidence or 0.0,
            "has_extraction": len(extracted_text.strip()) > 0,
        }
        
        if ground_truth_text:
            # Character-level accuracy
            char_similarity = SequenceMatcher(None, extracted_text.lower(), ground_truth_text.lower()).ratio()
            
            # Word-level accuracy
            extracted_words = set(extracted_text.lower().split())
            gt_words = set(ground_truth_text.lower().split())
            
            if gt_words:
                word_precision = len(extracted_words & gt_words) / len(extracted_words) if extracted_words else 0
                word_recall = len(extracted_words & gt_words) / len(gt_words)
                word_f1 = 2 * (word_precision * word_recall) / (word_precision + word_recall) if (word_precision + word_recall) > 0 else 0
            else:
                word_precision = word_recall = word_f1 = 0.0
            
            analysis.update({
                "character_accuracy": round(char_similarity, 4),
                "word_precision": round(word_precision, 4),
                "word_recall": round(word_recall, 4),
                "word_f1_score": round(word_f1, 4),
                "ground_truth_length": len(ground_truth_text),
                "ground_truth_word_count": len(ground_truth_text.split()),
            })
        
        return analysis
    
    @staticmethod
    def analyze_evaluation_errors(
        extracted_text: str,
        model_answer: str,
        predicted_score: float,
        actual_score: Optional[float] = None
    ) -> Dict:
        """
        Analyze evaluation scoring errors.
        
        Args:
            extracted_text: Student answer text
            model_answer: Model/correct answer
            predicted_score: Score predicted by the system
            actual_score: Actual score (if available for benchmarking)
        
        Returns:
            Dictionary with evaluation error metrics
        """
        # Calculate semantic similarity using PyTorch
        semantic_similarity = calculate_similarity(extracted_text, model_answer)
        
        analysis = {
            "predicted_score": predicted_score,
            "semantic_similarity": round(semantic_similarity, 4),
            "score_normalized": round(predicted_score / 10.0, 4) if predicted_score > 0 else 0.0,
        }
        
        if actual_score is not None:
            # Calculate error metrics
            score_error = abs(predicted_score - actual_score)
            score_error_percentage = (score_error / max(actual_score, 1.0)) * 100
            
            # Categorize error type
            error_category = "exact_match" if score_error < 0.5 else (
                "minor_error" if score_error < 2.0 else (
                    "moderate_error" if score_error < 5.0 else "major_error"
                )
            )
            
            analysis.update({
                "actual_score": actual_score,
                "score_error": round(score_error, 4),
                "score_error_percentage": round(score_error_percentage, 2),
                "error_category": error_category,
            })
        
        return analysis
    
    @staticmethod
    def calculate_confusion_metrics(
        predictions: List[float],
        actuals: List[float],
        threshold: float = 5.0
    ) -> Dict:
        """
        Calculate confusion matrix metrics for evaluation accuracy.
        
        Args:
            predictions: List of predicted scores
            actuals: List of actual scores
            threshold: Threshold for binary classification (pass/fail)
        
        Returns:
            Dictionary with precision, recall, F1, and accuracy
        """
        if len(predictions) != len(actuals):
            return {"error": "Predictions and actuals must have same length"}
        
        # Convert to binary (pass/fail)
        pred_binary = [1 if p >= threshold else 0 for p in predictions]
        actual_binary = [1 if a >= threshold else 0 for a in actuals]
        
        # Calculate confusion matrix
        tp = sum(1 for p, a in zip(pred_binary, actual_binary) if p == 1 and a == 1)
        fp = sum(1 for p, a in zip(pred_binary, actual_binary) if p == 1 and a == 0)
        fn = sum(1 for p, a in zip(pred_binary, actual_binary) if p == 0 and a == 1)
        tn = sum(1 for p, a in zip(pred_binary, actual_binary) if p == 0 and a == 0)
        
        # Calculate metrics
        precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
        recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
        f1_score = 2 * (precision * recall) / (precision + recall) if (precision + recall) > 0 else 0.0
        accuracy = (tp + tn) / len(predictions) if predictions else 0.0
        
        return {
            "true_positives": tp,
            "false_positives": fp,
            "true_negatives": tn,
            "false_negatives": fn,
            "precision": round(precision, 4),
            "recall": round(recall, 4),
            "f1_score": round(f1_score, 4),
            "accuracy": round(accuracy, 4),
            "threshold": threshold,
        }
    
    @staticmethod
    def generate_error_report(
        ocr_analysis: Dict,
        evaluation_analysis: Dict
    ) -> Dict:
        """
        Generate comprehensive error report combining OCR and evaluation metrics.
        """
        return {
            "ocr_metrics": ocr_analysis,
            "evaluation_metrics": evaluation_analysis,
            "overall_quality": ErrorAnalysis._calculate_overall_quality(ocr_analysis, evaluation_analysis)
        }
    
    @staticmethod
    def _calculate_overall_quality(ocr_analysis: Dict, evaluation_analysis: Dict) -> str:
        """Calculate overall quality indicator."""
        ocr_conf = ocr_analysis.get("ocr_confidence", 0.0)
        semantic_sim = evaluation_analysis.get("semantic_similarity", 0.0)
        
        avg_quality = (ocr_conf + semantic_sim * 100) / 2
        
        if avg_quality >= 80:
            return "high"
        elif avg_quality >= 60:
            return "medium"
        else:
            return "low"

