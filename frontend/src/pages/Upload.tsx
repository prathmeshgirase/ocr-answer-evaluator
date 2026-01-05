import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Upload as UploadIcon, X, FileImage, Sparkles, Loader2 } from 'lucide-react';
import type { EvaluationRequest, EvaluationResponse } from '../services/api';
import { apiService } from '../services/api';
import toast from 'react-hot-toast';
import Results from '../components/Results';
import { GlassPanel, Button } from '../components/ui';

const Upload: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [modelAnswer, setModelAnswer] = useState('');
  const [maxScore, setMaxScore] = useState(10);
  const [subject, setSubject] = useState('');
  const [language, setLanguage] = useState('eng');  // Default to English
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EvaluationResponse | null>(null);

  // Supported languages for Indic scripts
  const languages = [
    { code: 'eng', name: 'English' },
    { code: 'hin', name: 'Hindi (हिंदी)' },
    { code: 'mar', name: 'Marathi (मराठी)' },
    { code: 'guj', name: 'Gujarati (ગુજરાતી)' },
    { code: 'tam', name: 'Tamil (தமிழ்)' },
    { code: 'tel', name: 'Telugu (తెలుగు)' },
    { code: 'kan', name: 'Kannada (ಕನ್ನಡ)' },
    { code: 'mal', name: 'Malayalam (മലയാളം)' },
    { code: 'ben', name: 'Bengali (বাংলা)' },
    { code: 'pan', name: 'Punjabi (ਪੰਜਾਬੀ)' },
  ];

  const onDrop = (acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
    },
    maxFiles: 1,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file) {
      toast.error('Please select an image');
      return;
    }

    if (!modelAnswer.trim()) {
      toast.error('Please enter a model answer');
      return;
    }

    setLoading(true);
    try {
      const request: EvaluationRequest = {
        image: file,
        model_answer: modelAnswer,
        max_score: maxScore,
        subject: subject || undefined,
        language: language,
      };

      const response = await apiService.evaluateAnswer(request);
      setResult(response);
      toast.success('Evaluation completed!');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Evaluation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setModelAnswer('');
    setMaxScore(10);
    setSubject('');
    setLanguage('eng');
    setResult(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold text-white mb-2">Upload Answer</h1>
        <p className="text-slate-400">Upload a handwritten answer image for AI evaluation</p>
      </motion.div>

      <AnimatePresence mode="wait">
        {!result ? (
          <motion.div
            key="upload-form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <GlassPanel className="p-6 md:p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* File Upload Zone */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Handwritten Answer Image
                  </label>
                  <div
                    {...getRootProps()}
                    className={`relative border-2 border-dashed rounded-2xl p-8 md:p-12 text-center cursor-pointer transition-all duration-300 ${
                      isDragActive
                        ? 'border-brand-500 bg-brand-500/10 scale-[1.02]'
                        : 'border-slate-700 hover:border-slate-600 bg-slate-800/30'
                    }`}
                  >
                    <input {...getInputProps()} />
                    <AnimatePresence mode="wait">
                      {preview ? (
                        <motion.div
                          key="preview"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          className="relative"
                        >
                          <img
                            src={preview}
                            alt="Preview"
                            className="max-h-64 mx-auto rounded-xl mb-4 shadow-lg"
                          />
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleReset();
                            }}
                            className="absolute top-2 right-2 bg-red-500/90 text-white rounded-full p-2 hover:bg-red-600 shadow-lg"
                          >
                            <X size={18} />
                          </motion.button>
                          <p className="text-sm text-slate-400 mt-2">{file?.name}</p>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="upload-prompt"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <motion.div
                            animate={isDragActive ? { scale: 1.1, rotate: 5 } : { scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 300 }}
                            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 mb-4"
                          >
                            <UploadIcon className="text-brand-400" size={32} />
                          </motion.div>
                          <p className="text-slate-300 font-medium mb-2">
                            {isDragActive
                              ? 'Drop the image here...'
                              : 'Drag & drop an image here, or click to select'}
                          </p>
                          <p className="text-sm text-slate-500">
                            PNG, JPG, JPEG, WEBP (max 10MB)
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Model Answer */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Model Answer <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    value={modelAnswer}
                    onChange={(e) => setModelAnswer(e.target.value)}
                    rows={6}
                    className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all resize-none"
                    placeholder="Enter the correct/model answer here..."
                    required
                  />
                </div>

                {/* Language Selection */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Language / Script <span className="text-slate-500 text-xs">(for OCR)</span>
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-slate-100 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all"
                  >
                    {languages.map((lang) => (
                      <option key={lang.code} value={lang.code} className="bg-slate-800">
                        {lang.name}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-slate-500 mt-2">
                    Select the language/script used in the handwritten answer for better OCR accuracy
                  </p>
                </div>

                {/* Max Score & Subject */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-3">
                      Maximum Score
                    </label>
                    <input
                      type="number"
                      value={maxScore}
                      onChange={(e) => setMaxScore(Number(e.target.value))}
                      min="1"
                      max="100"
                      className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-slate-100 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-3">
                      Subject <span className="text-slate-500 text-xs">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all"
                      placeholder="e.g., Mathematics, Physics"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={loading || !file || !modelAnswer.trim()}
                  variant="primary"
                  size="lg"
                  icon={loading ? Loader2 : Sparkles}
                  fullWidth
                  loading={loading}
                  className="mt-6"
                >
                  {loading ? 'Evaluating...' : 'Evaluate Answer'}
                </Button>
              </form>
            </GlassPanel>
          </motion.div>
        ) : (
          <motion.div
            key="results"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
          >
            <Results result={result} onReset={handleReset} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Upload;

