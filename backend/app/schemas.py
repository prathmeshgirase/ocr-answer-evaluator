from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Dict, Any
from datetime import datetime

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str

class UserCreate(UserBase):
    password: str = Field(..., min_length=6, max_length=72, description="Password must be between 6 and 72 characters")

class UserResponse(UserBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True, "protected_namespaces": ()}

# Auth Schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class TokenData(BaseModel):
    email: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., max_length=72, description="Password cannot exceed 72 characters")

# Evaluation Schemas
class EvaluationBase(BaseModel):
    model_config = {"protected_namespaces": ()}
    
    model_answer: str
    max_score: Optional[float] = 10.0
    subject: Optional[str] = None
    language: Optional[str] = None  # Language code for OCR (e.g., 'eng', 'hin', 'mar')

class EvaluationCreate(EvaluationBase):
    extracted_text: str
    score: float
    feedback: Optional[str] = None
    similarity_score: Optional[float] = None
    keyword_coverage: Optional[float] = None

class EvaluationResponse(EvaluationBase):
    id: int
    extracted_text: str
    score: float
    feedback: str
    similarity_score: Optional[float] = None  # Optional for backward compatibility with old records
    keyword_coverage: Optional[float] = None  # Optional for backward compatibility with old records
    ocr_confidence: Optional[float] = None
    error_analysis: Optional[Dict[str, Any]] = None
    created_at: datetime

    model_config = {"from_attributes": True, "protected_namespaces": ()}

class EvaluationDetail(EvaluationResponse):
    user_id: int

    model_config = {"from_attributes": True, "protected_namespaces": ()}

