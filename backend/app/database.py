from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
import sqlite3

# SQLite database URL
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./answer_evaluator.db")

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def migrate_database_if_needed():
    """
    Automatically migrate database schema if needed.
    Runs on startup for new users.
    """
    if "sqlite" not in DATABASE_URL:
        # Only handle SQLite migrations automatically
        return
    
    db_path = DATABASE_URL.replace("sqlite:///", "")
    if not os.path.exists(db_path):
        # Database doesn't exist yet, will be created by SQLAlchemy
        return
    
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Check existing columns
        cursor.execute("PRAGMA table_info(evaluations)")
        columns = [row[1] for row in cursor.fetchall()]
        
        changes_made = False
        
        # Add language column if missing
        if 'language' not in columns:
            cursor.execute("ALTER TABLE evaluations ADD COLUMN language TEXT")
            changes_made = True
        
        # Add ocr_confidence column if missing
        if 'ocr_confidence' not in columns:
            cursor.execute("ALTER TABLE evaluations ADD COLUMN ocr_confidence REAL")
            changes_made = True
        
        # Add error_analysis column if missing
        if 'error_analysis' not in columns:
            cursor.execute("ALTER TABLE evaluations ADD COLUMN error_analysis TEXT")
            changes_made = True
        
        if changes_made:
            conn.commit()
            print("[DATABASE] Schema migration completed automatically")
        
        conn.close()
    except Exception as e:
        # If table doesn't exist, SQLAlchemy will create it
        if "no such table" not in str(e).lower():
            print(f"[DATABASE] Migration check failed (non-critical): {e}")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

