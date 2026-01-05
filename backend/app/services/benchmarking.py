"""
Benchmarking system for evaluating real-world performance of the evaluation pipeline.
"""
from typing import List, Dict, Optional, Tuple
from datetime import datetime
from app.services.error_analysis import ErrorAnalysis
import statistics

class BenchmarkingSystem:
    """
    System for benchmarking OCR and evaluation accuracy on test datasets.
    """
    
    def __init__(self):
        self.benchmark_results = []
    
    def benchmark_ocr_accuracy(
        self,
        test_cases: List[Dict[str, any]]
    ) -> Dict:
        """
        Benchmark OCR accuracy on test dataset.
        
        Args:
            test_cases: List of dicts with 'extracted_text', 'ground_truth', 'ocr_confidence'
        
        Returns:
            Dictionary with aggregated OCR metrics
        """
        if not test_cases:
            return {"error": "No test cases provided"}
        
        all_character_accuracies = []
        all_word_f1_scores = []
        all_confidences = []
        
        for case in test_cases:
            ocr_analysis = ErrorAnalysis.analyze_ocr_errors(
                extracted_text=case.get('extracted_text', ''),
                ground_truth_text=case.get('ground_truth'),
                ocr_confidence=case.get('ocr_confidence')
            )
            
            if 'character_accuracy' in ocr_analysis:
                all_character_accuracies.append(ocr_analysis['character_accuracy'])
            if 'word_f1_score' in ocr_analysis:
                all_word_f1_scores.append(ocr_analysis['word_f1_score'])
            if ocr_analysis.get('ocr_confidence', 0) > 0:
                all_confidences.append(ocr_analysis['ocr_confidence'])
        
        results = {
            "total_cases": len(test_cases),
            "timestamp": datetime.now().isoformat(),
        }
        
        if all_character_accuracies:
            results.update({
                "character_accuracy": {
                    "mean": round(statistics.mean(all_character_accuracies), 4),
                    "median": round(statistics.median(all_character_accuracies), 4),
                    "std_dev": round(statistics.stdev(all_character_accuracies), 4) if len(all_character_accuracies) > 1 else 0.0,
                    "min": round(min(all_character_accuracies), 4),
                    "max": round(max(all_character_accuracies), 4),
                }
            })
        
        if all_word_f1_scores:
            results.update({
                "word_f1_score": {
                    "mean": round(statistics.mean(all_word_f1_scores), 4),
                    "median": round(statistics.median(all_word_f1_scores), 4),
                    "std_dev": round(statistics.stdev(all_word_f1_scores), 4) if len(all_word_f1_scores) > 1 else 0.0,
                    "min": round(min(all_word_f1_scores), 4),
                    "max": round(max(all_word_f1_scores), 4),
                }
            })
        
        if all_confidences:
            results.update({
                "ocr_confidence": {
                    "mean": round(statistics.mean(all_confidences), 2),
                    "median": round(statistics.median(all_confidences), 2),
                }
            })
        
        return results
    
    def benchmark_evaluation_accuracy(
        self,
        test_cases: List[Dict[str, any]]
    ) -> Dict:
        """
        Benchmark evaluation scoring accuracy on test dataset.
        
        Args:
            test_cases: List of dicts with 'extracted_text', 'model_answer', 
                       'predicted_score', 'actual_score'
        
        Returns:
            Dictionary with aggregated evaluation metrics
        """
        if not test_cases:
            return {"error": "No test cases provided"}
        
        predictions = []
        actuals = []
        score_errors = []
        
        for case in test_cases:
            pred_score = case.get('predicted_score', 0)
            actual_score = case.get('actual_score')
            
            if actual_score is not None:
                predictions.append(pred_score)
                actuals.append(actual_score)
                score_errors.append(abs(pred_score - actual_score))
        
        if not predictions:
            return {"error": "No cases with actual scores provided"}
        
        # Calculate confusion matrix metrics
        confusion_metrics = ErrorAnalysis.calculate_confusion_metrics(
            predictions=predictions,
            actuals=actuals,
            threshold=5.0
        )
        
        # Calculate regression metrics
        mae = statistics.mean(score_errors) if score_errors else 0.0
        mse = statistics.mean([e**2 for e in score_errors]) if score_errors else 0.0
        rmse = mse ** 0.5
        
        # Calculate correlation (simple implementation)
        if len(predictions) > 1:
            try:
                # Pearson correlation coefficient
                mean_pred = statistics.mean(predictions)
                mean_actual = statistics.mean(actuals)
                
                numerator = sum((p - mean_pred) * (a - mean_actual) for p, a in zip(predictions, actuals))
                denom_pred = sum((p - mean_pred) ** 2 for p in predictions) ** 0.5
                denom_actual = sum((a - mean_actual) ** 2 for a in actuals) ** 0.5
                
                correlation = numerator / (denom_pred * denom_actual) if (denom_pred * denom_actual) > 0 else 0.0
            except:
                correlation = 0.0
        else:
            correlation = 0.0
        
        return {
            "total_cases": len(test_cases),
            "cases_with_ground_truth": len(predictions),
            "timestamp": datetime.now().isoformat(),
            "confusion_metrics": confusion_metrics,
            "regression_metrics": {
                "mean_absolute_error": round(mae, 4),
                "mean_squared_error": round(mse, 4),
                "root_mean_squared_error": round(rmse, 4),
                "correlation_coefficient": round(correlation, 4),
            },
            "score_statistics": {
                "predicted_mean": round(statistics.mean(predictions), 2),
                "predicted_std": round(statistics.stdev(predictions), 2) if len(predictions) > 1 else 0.0,
                "actual_mean": round(statistics.mean(actuals), 2),
                "actual_std": round(statistics.stdev(actuals), 2) if len(actuals) > 1 else 0.0,
            }
        }
    
    def comprehensive_benchmark(
        self,
        test_cases: List[Dict[str, any]]
    ) -> Dict:
        """
        Run comprehensive benchmark on both OCR and evaluation.
        
        Args:
            test_cases: List of complete test cases with all fields
        
        Returns:
            Comprehensive benchmark report
        """
        ocr_cases = [
            {
                'extracted_text': case.get('extracted_text', ''),
                'ground_truth': case.get('ground_truth_text'),
                'ocr_confidence': case.get('ocr_confidence')
            }
            for case in test_cases
        ]
        
        eval_cases = [
            {
                'extracted_text': case.get('extracted_text', ''),
                'model_answer': case.get('model_answer', ''),
                'predicted_score': case.get('predicted_score', 0),
                'actual_score': case.get('actual_score')
            }
            for case in test_cases
        ]
        
        ocr_results = self.benchmark_ocr_accuracy(ocr_cases)
        eval_results = self.benchmark_evaluation_accuracy(eval_cases)
        
        return {
            "ocr_benchmark": ocr_results,
            "evaluation_benchmark": eval_results,
            "timestamp": datetime.now().isoformat(),
            "total_test_cases": len(test_cases)
        }

