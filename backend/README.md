# Handwritten Answer Evaluation Backend

FastAPI backend for the handwritten answer evaluation system.

## Setup

1. **Create virtual environment:**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. **Install dependencies:**
```bash
pip install -r requirements.txt
```

3. **Install Tesseract OCR:**
   - **Windows**: Download from [GitHub](https://github.com/UB-Mannheim/tesseract/wiki) and install
   - **macOS**: `brew install tesseract`
   - **Linux**: `sudo apt-get install tesseract-ocr`

4. **Install Tesseract Language Packs (for Indic scripts):**
   - **Linux**: `sudo apt-get install tesseract-ocr-hin tesseract-ocr-mar`
   - **macOS**: Language packs included with `brew install tesseract-lang`
   - **Windows**: Download language data packs separately

5. **Configure Tesseract (Windows only):**
   - If Tesseract is not in PATH, uncomment and set the path in `app/services/ocr_service.py`:
   ```python
   pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
   ```

6. **Set up environment variables (optional):**
```bash
cp .env.example .env
# Edit .env with your settings
```

7. **Run the server:**
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Note**: Database schema migration happens automatically on first run. No manual migration needed!

The API will be available at `http://localhost:8000`
API documentation at `http://localhost:8000/docs`

## API Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/evaluate` - Evaluate handwritten answer
- `GET /api/history` - Get evaluation history
- `GET /api/evaluations/{id}` - Get specific evaluation
- `DELETE /api/evaluations/{id}` - Delete evaluation

## Database

Uses SQLite by default. Database file: `answer_evaluator.db`

To use PostgreSQL, update `DATABASE_URL` in `.env`:
```
DATABASE_URL=postgresql://user:password@localhost/dbname
```

