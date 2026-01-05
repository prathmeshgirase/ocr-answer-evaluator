from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    evaluations = relationship("Evaluation", back_populates="user")

class Evaluation(Base):
    __tablename__ = "evaluations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    extracted_text = Column(Text, nullable=False)
    model_answer = Column(Text, nullable=False)
    score = Column(Float, nullable=False)
    max_score = Column(Float, nullable=False, default=10.0)
    feedback = Column(Text, nullable=True)
    similarity_score = Column(Float, nullable=True)
    keyword_coverage = Column(Float, nullable=True)
    subject = Column(String, nullable=True)
    # New fields for enhanced features
    language = Column(String, nullable=True)  # OCR language used (e.g., 'hin', 'mar', 'eng')
    ocr_confidence = Column(Float, nullable=True)  # OCR confidence score
    error_analysis = Column(JSON, nullable=True)  # Error analysis metrics (stored as JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="evaluations")

