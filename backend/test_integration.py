"""
Quick integration test to verify all components work together.
"""
import sys

def test_imports():
    """Test that all critical imports work."""
    print("Testing imports...")
    
    try:
        import torch
        print("[OK] PyTorch imported successfully")
    except ImportError as e:
        print(f"[ERROR] PyTorch import failed: {e}")
        return False
    
    try:
        from sentence_transformers import SentenceTransformer
        print("✅ sentence-transformers imported successfully")
    except ImportError as e:
        print(f"[ERROR] sentence-transformers import failed: {e}")
        return False
    
    try:
        from app.services.similarity_pytorch import calculate_similarity
        print("✅ similarity_pytorch module imported successfully")
    except ImportError as e:
        print(f"[ERROR] similarity_pytorch import failed: {e}")
        return False
    
    try:
        from app.services.error_analysis import ErrorAnalysis
        print("✅ error_analysis module imported successfully")
    except ImportError as e:
        print(f"[ERROR] error_analysis import failed: {e}")
        return False
    
    try:
        from app.services.benchmarking import BenchmarkingSystem
        print("✅ benchmarking module imported successfully")
    except ImportError as e:
        print(f"[ERROR] benchmarking import failed: {e}")
        return False
    
    try:
        from app.services.ocr_service import extract_text, get_available_languages
        print("✅ ocr_service module imported successfully")
        langs = get_available_languages()
        print(f"   Available languages: {', '.join(langs)}")
    except ImportError as e:
        print(f"[ERROR] ocr_service import failed: {e}")
        return False
    
    try:
        from app.services.evaluator import evaluate_answer
        print("✅ evaluator module imported successfully")
    except ImportError as e:
        print(f"[ERROR] evaluator import failed: {e}")
        return False
    
    try:
        from app.models import Evaluation
        print("✅ models imported successfully")
    except ImportError as e:
        print(f"[ERROR] models import failed: {e}")
        return False
    
    return True

def test_pytorch_model():
    """Test PyTorch model loading."""
    print("\nTesting PyTorch model loading...")
    try:
        from app.services.similarity_pytorch import get_model
        model = get_model()
        print("✅ PyTorch model loaded successfully")
        print(f"   Model: {model.get_sentence_embedding_dimension()} dimensions")
        return True
    except Exception as e:
        print(f"[ERROR] Model loading failed: {e}")
        return False

def test_similarity():
    """Test similarity calculation."""
    print("\nTesting similarity calculation...")
    try:
        from app.services.similarity_pytorch import calculate_similarity
        score = calculate_similarity("This is a test", "This is a test")
        print(f"✅ Similarity calculation works: {score:.4f}")
        return True
    except Exception as e:
        print(f"[ERROR] Similarity calculation failed: {e}")
        return False

if __name__ == "__main__":
    print("=" * 50)
    print("Integration Test for Enhanced Project")
    print("=" * 50)
    
    all_passed = True
    
    all_passed &= test_imports()
    all_passed &= test_pytorch_model()
    all_passed &= test_similarity()
    
    print("\n" + "=" * 50)
    if all_passed:
        print("[SUCCESS] All tests passed! Project is ready.")
        sys.exit(0)
    else:
        print("[FAILED] Some tests failed. Please check the errors above.")
        sys.exit(1)

