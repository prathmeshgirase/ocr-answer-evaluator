"""
API routes for benchmarking and error analysis.
"""
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.database import get_db
from app.security import get_current_user
from app.models import User
from app.services.benchmarking import BenchmarkingSystem

router = APIRouter(prefix="/api/benchmark", tags=["benchmarking"])

@router.post("/ocr")
async def benchmark_ocr(
    test_cases: List[Dict[str, Any]] = Body(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Benchmark OCR accuracy on test dataset.
    
    Request body should contain list of test cases:
    [
        {
            "extracted_text": "text from OCR",
            "ground_truth": "actual text",
            "ocr_confidence": 85.5
        },
        ...
    ]
    """
    try:
        benchmarking = BenchmarkingSystem()
        results = benchmarking.benchmark_ocr_accuracy(test_cases)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Benchmarking failed: {str(e)}")

@router.post("/evaluation")
async def benchmark_evaluation(
    test_cases: List[Dict[str, Any]] = Body(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Benchmark evaluation scoring accuracy on test dataset.
    
    Request body should contain list of test cases:
    [
        {
            "extracted_text": "student answer",
            "model_answer": "correct answer",
            "predicted_score": 7.5,
            "actual_score": 8.0
        },
        ...
    ]
    """
    try:
        benchmarking = BenchmarkingSystem()
        results = benchmarking.benchmark_evaluation_accuracy(test_cases)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Benchmarking failed: {str(e)}")

@router.post("/comprehensive")
async def comprehensive_benchmark(
    test_cases: List[Dict[str, Any]] = Body(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Run comprehensive benchmark on both OCR and evaluation.
    
    Request body should contain list of complete test cases:
    [
        {
            "extracted_text": "text from OCR",
            "ground_truth_text": "actual text",
            "model_answer": "correct answer",
            "predicted_score": 7.5,
            "actual_score": 8.0,
            "ocr_confidence": 85.5
        },
        ...
    ]
    """
    try:
        benchmarking = BenchmarkingSystem()
        results = benchmarking.comprehensive_benchmark(test_cases)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Benchmarking failed: {str(e)}")

