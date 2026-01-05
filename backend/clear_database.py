"""
Script to clear all data from the database.
WARNING: This will delete all users and evaluations!
"""
import sqlite3
import os
import sys

DB_PATH = "answer_evaluator.db"

def clear_database():
    """Clear all data from the database."""
    if not os.path.exists(DB_PATH):
        print(f"Database {DB_PATH} does not exist.")
        return
    
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    try:
        # Delete all evaluations
        cursor.execute("DELETE FROM evaluations")
        evaluations_deleted = cursor.rowcount
        
        # Delete all users
        cursor.execute("DELETE FROM users")
        users_deleted = cursor.rowcount
        
        # Reset auto-increment counters (SQLite uses sequence for auto-increment)
        try:
            cursor.execute("DELETE FROM sqlite_sequence WHERE name IN ('users', 'evaluations')")
        except:
            pass  # Table might not exist
        
        conn.commit()
        
        print(f"[SUCCESS] Database cleared successfully!")
        print(f"  - Deleted {evaluations_deleted} evaluation(s)")
        print(f"  - Deleted {users_deleted} user(s)")
        
    except Exception as e:
        conn.rollback()
        print(f"[ERROR] Error clearing database: {e}")
        sys.exit(1)
    finally:
        conn.close()

if __name__ == "__main__":
    print("=" * 50)
    print("WARNING: This will delete ALL data from the database!")
    print("=" * 50)
    
    # Check if running non-interactively (for automated scripts)
    if len(sys.argv) > 1 and sys.argv[1] == "--yes":
        clear_database()
    else:
        response = input("Are you sure you want to continue? (yes/no): ")
        
        if response.lower() in ['yes', 'y']:
            clear_database()
        else:
            print("Operation cancelled.")
