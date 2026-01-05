"""
Database migration script to add new columns to existing database.
Run this script if you have an existing database with the old schema.
"""
import sqlite3
import sys
import os

DB_PATH = "answer_evaluator.db"

def migrate_database():
    """Add new columns to the evaluations table if they don't exist."""
    if not os.path.exists(DB_PATH):
        print(f"Database {DB_PATH} does not exist. It will be created automatically on first run.")
        return
    
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    try:
        # Check if columns already exist
        cursor.execute("PRAGMA table_info(evaluations)")
        columns = [row[1] for row in cursor.fetchall()]
        
        changes_made = False
        
        # Add language column
        if 'language' not in columns:
            print("Adding 'language' column...")
            cursor.execute("ALTER TABLE evaluations ADD COLUMN language TEXT")
            changes_made = True
        
        # Add ocr_confidence column
        if 'ocr_confidence' not in columns:
            print("Adding 'ocr_confidence' column...")
            cursor.execute("ALTER TABLE evaluations ADD COLUMN ocr_confidence REAL")
            changes_made = True
        
        # Add error_analysis column (stored as JSON text)
        if 'error_analysis' not in columns:
            print("Adding 'error_analysis' column...")
            cursor.execute("ALTER TABLE evaluations ADD COLUMN error_analysis TEXT")
            changes_made = True
        
        if changes_made:
            conn.commit()
            print("[SUCCESS] Database migration completed successfully!")
        else:
            print("[INFO] Database schema is already up to date.")
        
    except Exception as e:
        conn.rollback()
        print(f"[ERROR] Error during migration: {e}")
        sys.exit(1)
    finally:
        conn.close()

if __name__ == "__main__":
    print("Running database migration...")
    migrate_database()

