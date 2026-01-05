import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface User {
  id: number;
  email: string;
  username: string;
}

export interface Evaluation {
  id: number;
  user_id: number;
  extracted_text: string;
  model_answer: string;
  score: number;
  max_score: number;
  feedback: string;
  similarity_score?: number;
  keyword_coverage?: number;
  ocr_confidence?: number;
  error_analysis?: ErrorAnalysis;
  language?: string;
  created_at: string;
}

export interface EvaluationRequest {
  image: File;
  model_answer: string;
  max_score?: number;
  subject?: string;
  language?: string;  // Language code for OCR (e.g., 'eng', 'hin', 'mar')
}

export interface ErrorAnalysis {
  ocr_metrics?: {
    extracted_length?: number;
    extracted_word_count?: number;
    ocr_confidence?: number;
    has_extraction?: boolean;
    character_accuracy?: number;
    word_precision?: number;
    word_recall?: number;
    word_f1_score?: number;
  };
  evaluation_metrics?: {
    predicted_score?: number;
    semantic_similarity?: number;
    score_normalized?: number;
    actual_score?: number;
    score_error?: number;
    score_error_percentage?: number;
    error_category?: string;
  };
  overall_quality?: string;
}

export interface EvaluationResponse {
  id: number;
  extracted_text: string;
  score: number;
  max_score: number;
  feedback: string;
  similarity_score?: number;  // Optional for backward compatibility
  keyword_coverage?: number;  // Optional for backward compatibility
  ocr_confidence?: number;
  error_analysis?: ErrorAnalysis;
  language?: string;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  username: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export const apiService = {
  // Auth
  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/auth/login', data);
    return response.data;
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/auth/register', data);
    return response.data;
  },

  async getCurrentUser(): Promise<User> {
    const response = await api.get<User>('/api/auth/me');
    return response.data;
  },

  // Evaluations
  async evaluateAnswer(data: EvaluationRequest): Promise<EvaluationResponse> {
    const formData = new FormData();
    formData.append('image', data.image);
    formData.append('model_answer', data.model_answer);
    if (data.max_score) formData.append('max_score', data.max_score.toString());
    if (data.subject) formData.append('subject', data.subject);
    if (data.language) formData.append('language', data.language);

    const response = await api.post<EvaluationResponse>(
      '/api/evaluate',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  async getHistory(): Promise<Evaluation[]> {
    const response = await api.get<Evaluation[]>('/api/history');
    return response.data;
  },

  async getEvaluation(id: number): Promise<Evaluation> {
    const response = await api.get<Evaluation>(`/api/evaluations/${id}`);
    return response.data;
  },

  async deleteEvaluation(id: number): Promise<void> {
    await api.delete(`/api/evaluations/${id}`);
  },

  // Benchmarking
  async benchmarkOCR(testCases: any[]): Promise<any> {
    const response = await api.post('/api/benchmark/ocr', testCases);
    return response.data;
  },

  async benchmarkEvaluation(testCases: any[]): Promise<any> {
    const response = await api.post('/api/benchmark/evaluation', testCases);
    return response.data;
  },

  async comprehensiveBenchmark(testCases: any[]): Promise<any> {
    const response = await api.post('/api/benchmark/comprehensive', testCases);
    return response.data;
  },
};

export default api;

