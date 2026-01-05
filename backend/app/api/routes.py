from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.models import User, Evaluation
from app.schemas import EvaluationResponse, EvaluationDetail
from app.security import get_current_user
from app.services.ocr_service import extract_text, get_ocr_confidence
from app.services.evaluator import evaluate_answer

router = APIRouter(prefix="/api", tags=["evaluations"])

@router.post("/evaluate", response_model=EvaluationResponse, status_code=201)
async def evaluate_answer_endpoint(
    image: UploadFile = File(...),
    model_answer: str = Form(...),
    max_score: float = Form(10.0),
    subject: Optional[str] = Form(None),
    language: Optional[str] = Form(None),  # Language code for Indic scripts
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Evaluate a handwritten answer image with Indic script support and error analysis."""
    # Validate file type
    if not image.content_type or not image.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    # Read image bytes
    image_bytes = await image.read()
    
    if len(image_bytes) > 10 * 1024 * 1024:  # 10MB limit
        raise HTTPException(status_code=400, detail="Image file too large (max 10MB)")
    
    try:
        # Extract text using OCR with language support (Indic scripts)
        extracted_text = extract_text(image_bytes, preprocess=True, language=language)
        
        # Get OCR confidence
        ocr_conf = get_ocr_confidence(image_bytes, language=language)
        
        # Evaluate answer with PyTorch-based similarity and error analysis
        evaluation_result = evaluate_answer(
            extracted_text=extracted_text,
            model_answer=model_answer,
            max_score=max_score,
            ocr_confidence=ocr_conf
        )
        
        # Extract error analysis
        error_analysis = evaluation_result.get("error_analysis", {})
        
        # Save to database
        db_evaluation = Evaluation(
            user_id=current_user.id,
            extracted_text=extracted_text,
            model_answer=model_answer,
            score=evaluation_result["score"],
            max_score=max_score,
            feedback=evaluation_result["feedback"],
            similarity_score=evaluation_result["similarity_score"],
            keyword_coverage=evaluation_result["keyword_coverage"],
            subject=subject,
            language=language or "eng",  # Store language used
            ocr_confidence=ocr_conf,
            error_analysis=error_analysis  # Store error analysis as JSON
        )
        db.add(db_evaluation)
        db.commit()
        db.refresh(db_evaluation)
        
        return EvaluationResponse.model_validate(db_evaluation)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Evaluation failed: {str(e)}")

@router.get("/history", response_model=list[EvaluationResponse])
async def get_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get evaluation history for current user."""
    evaluations = db.query(Evaluation).filter(
        Evaluation.user_id == current_user.id
    ).order_by(Evaluation.created_at.desc()).all()
    
    return [EvaluationResponse.model_validate(eval) for eval in evaluations]

@router.get("/evaluations/{evaluation_id}", response_model=EvaluationDetail)
async def get_evaluation(
    evaluation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific evaluation by ID."""
    evaluation = db.query(Evaluation).filter(
        Evaluation.id == evaluation_id,
        Evaluation.user_id == current_user.id
    ).first()
    
    if not evaluation:
        raise HTTPException(status_code=404, detail="Evaluation not found")
    
    return EvaluationDetail.model_validate(evaluation)

@router.delete("/evaluations/{evaluation_id}", status_code=204)
async def delete_evaluation(
    evaluation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete an evaluation."""
    evaluation = db.query(Evaluation).filter(
        Evaluation.id == evaluation_id,
        Evaluation.user_id == current_user.id
    ).first()
    
    if not evaluation:
        raise HTTPException(status_code=404, detail="Evaluation not found")
    
    db.delete(evaluation)
    db.commit()
    
    return None

