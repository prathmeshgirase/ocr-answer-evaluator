# 🤖 AI-Powered Handwritten Answer Evaluation System

A full-stack web application that automatically evaluates handwritten student answers using computer vision (OCR) and natural language processing (NLP). Features PyTorch-based semantic similarity analysis for accurate answer evaluation.

## ✨ Features

- 📸 **Image Upload** - Drag & drop interface for uploading handwritten answer images
- 🔍 **OCR Text Extraction** - Advanced text extraction using Tesseract OCR with multilingual support (English, Hindi, Marathi, and 50+ languages)
- 🎯 **Smart Evaluation** - Deep learning-based semantic similarity using PyTorch transformers
- 📊 **Scoring System** - Intelligent scoring algorithm with detailed feedback
- 👤 **User Authentication** - Secure JWT-based authentication
- 📜 **Evaluation History** - Save and view past evaluations
- 📈 **Dashboard** - Statistics and analytics with benchmarking capabilities
- 🎨 **Modern UI** - Beautiful, responsive design with Tailwind CSS

## 🛠️ Tech Stack

### Frontend
- **React** 19.2.3 + **TypeScript** 5.9.3
- **Vite** 7.2.4
- **Tailwind CSS** 3.4.19
- **React Router** 7.11.0
- **Axios** 1.13.2
- **React Hook Form** 7.70.0
- **Lucide React** 0.562.0
- **Framer Motion** 12.23.26

### Backend
- **FastAPI** 0.115.0 (Python 3.11+)
- **PyTorch** 2.1.0
- **Sentence Transformers** 2.2.2 (Multilingual model)
- **SQLAlchemy** 2.0.36 (ORM)
- **SQLite** (Default) / PostgreSQL (Production)
- **Tesseract OCR** (System installation required)
- **OpenCV** 4.10.0.84 (Image Processing)
- **scikit-learn** 1.5.2 (ML/NLP utilities)
- **JWT Authentication** (python-jose)

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and **npm** (or **yarn**/ **pnpm**)
- **Python** 3.11+ (3.11 or higher required)
- **Tesseract OCR** installed on your system
- **Git** (for cloning the repository)

### Installation

#### Step 1: Clone the Repository

```bash
git clone https://github.com/prathmeshgirase/ocr-answer-evaluator.git
cd ocr-answer-evaluator
```

#### Step 2: Install Tesseract OCR

**Windows:**
- Download installer from [GitHub Releases](https://github.com/UB-Mannheim/tesseract/wiki)
- Install to default location: `C:\Program Files\Tesseract-OCR`
- Add to PATH, or configure path in `backend/app/services/ocr_service.py`

**macOS:**
```bash
brew install tesseract
brew install tesseract-lang  # For multilingual support
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install tesseract-ocr
sudo apt-get install tesseract-ocr-hin tesseract-ocr-mar  # For Indic languages
```

#### Step 3: Setup Backend

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install --upgrade pip
pip install -r requirements.txt

# Create .env file (optional, defaults work for local development)
# Windows:
copy .env.example .env
# macOS/Linux:
cp .env.example .env

# Run the server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Note:** On first run, the PyTorch model will be downloaded automatically (may take a few minutes). The server will start after the model is loaded.

#### Step 4: Setup Frontend

Open a new terminal window:

```bash
cd frontend

# Install dependencies
npm install

# Create .env file (optional)
# Windows:
copy .env.example .env
# macOS/Linux:
cp .env.example .env

# Start development server
npm run dev
```

#### Step 5: Access the Application

- **Frontend:** http://localhost:5173 (Vite default port)
- **Backend API:** http://localhost:8000
- **API Documentation:** http://localhost:8000/docs
- **Health Check:** http://localhost:8000/health

### Running the Project

**Important:** Both backend and frontend must be running simultaneously.

1. **Start Backend** (Terminal 1):
   ```bash
   cd backend
   venv\Scripts\activate  # Windows
   # source venv/bin/activate  # macOS/Linux
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```
   Wait for the message: `[SUCCESS] PyTorch model loaded successfully!`

2. **Start Frontend** (Terminal 2):
   ```bash
   cd frontend
   npm run dev
   ```

3. **Access the app:**
   - Open browser to http://localhost:5173
   - Register a new account or login
   - Upload a handwritten answer image and start evaluating!

## 📁 Project Structure

```
ocr-answer-evaluator/
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── ui/         # Reusable UI components
│   │   │   └── Layout.tsx
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service
│   │   ├── contexts/       # React contexts (Auth)
│   │   └── App.tsx
│   ├── public/             # Static assets
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── app/
│   │   ├── api/           # API routes
│   │   │   ├── auth.py    # Authentication endpoints
│   │   │   ├── routes.py  # Main evaluation routes
│   │   │   └── benchmarking_routes.py
│   │   ├── services/      # Business logic
│   │   │   ├── ocr_service.py
│   │   │   ├── similarity_pytorch.py
│   │   │   ├── evaluator.py
│   │   │   └── ...
│   │   ├── models.py      # Database models
│   │   ├── schemas.py     # Pydantic schemas
│   │   ├── database.py    # DB connection
│   │   ├── security.py    # JWT & password hashing
│   │   └── main.py        # FastAPI app
│   ├── requirements.txt
│   └── answer_evaluator.db  # SQLite database (auto-created)
└── README.md
```

## 🎯 Usage

1. **Register/Login** - Create an account or sign in
2. **Upload Answer** - Upload a handwritten answer image
3. **Enter Model Answer** - Provide the correct answer for comparison
4. **Evaluate** - Get instant evaluation with score and feedback
5. **View History** - Access past evaluations in the history page

## 🔧 Configuration

### Backend Environment Variables

Create a `.env` file in the `backend` directory (optional - defaults work for local dev):

```env
# Database (defaults to SQLite)
DATABASE_URL=sqlite:///./answer_evaluator.db
# For PostgreSQL:
# DATABASE_URL=postgresql://user:password@localhost/dbname

# JWT Secret Key (generate a random string)
SECRET_KEY=your-secret-key-here-change-in-production

# Optional: Tesseract path (Windows only if not in PATH)
# TESSERACT_CMD=C:\Program Files\Tesseract-OCR\tesseract.exe
```

### Frontend Environment Variables

Create a `.env` file in the `frontend` directory (optional):

```env
# Backend API URL
VITE_API_URL=http://localhost:8000

# For production, use your deployed backend URL:
# VITE_API_URL=https://your-backend-url.com
```

## 📊 Evaluation Algorithm

The system uses a hybrid scoring algorithm with deep learning:

- **Semantic Similarity (60%)** - Cosine similarity using PyTorch transformer embeddings (multilingual model)
- **Keyword Coverage (30%)** - Percentage of model answer keywords present in student answer
- **Length Similarity (10%)** - Normalized comparison of answer lengths

The semantic similarity uses the `paraphrase-multilingual-MiniLM-L12-v2` model, which provides better understanding of meaning compared to traditional TF-IDF, especially for Indic scripts and multilingual content.

## 🚢 Deployment

### Frontend (Vercel)
1. Push code to GitHub
2. Connect Vercel to your repository
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Add environment variables

### Backend (Railway/Render)
1. Push code to GitHub
2. Create new project on Railway/Render
3. Connect GitHub repository
4. Set start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables

## 📝 API Documentation

Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Tesseract OCR for text extraction
- FastAPI for the excellent web framework
- React team for the amazing frontend library

---

**Built with ❤️ for students and educators**

