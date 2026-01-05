import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import type { Evaluation } from '../services/api';
import { apiService } from '../services/api';
import { ArrowLeft, Calendar, FileText, Sparkles, BookOpen, MessageSquare, Eye, BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';
import { GlassPanel, ProgressBar, Skeleton, Button } from '../components/ui';

const EvaluationDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadEvaluation(parseInt(id));
    }
  }, [id]);

  const loadEvaluation = async (evalId: number) => {
    try {
      setLoading(true);
      const data = await apiService.getEvaluation(evalId);
      setEvaluation(data);
    } catch (error: any) {
      toast.error('Failed to load evaluation');
      navigate('/history');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Skeleton height={40} className="mb-6 rounded-xl" />
        <Skeleton height={200} className="mb-6 rounded-2xl" />
        <Skeleton height={300} className="mb-6 rounded-2xl" />
        <Skeleton height={300} className="mb-6 rounded-2xl" />
        <Skeleton height={300} className="rounded-2xl" />
      </div>
    );
  }

  if (!evaluation) {
    return null;
  }

  const percentage = (evaluation.score / evaluation.max_score) * 100;
  
  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return { text: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500/30', progress: 'success' as const };
    if (percentage >= 60) return { text: 'text-amber-400', bg: 'bg-amber-500/20', border: 'border-amber-500/30', progress: 'warning' as const };
    return { text: 'text-red-400', bg: 'bg-red-500/20', border: 'border-red-500/30', progress: 'danger' as const };
  };

  const colors = getScoreColor(percentage);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="mb-6"
      >
        <Button
          variant="ghost"
          size="sm"
          icon={ArrowLeft}
          onClick={() => navigate('/history')}
        >
          Back to History
        </Button>
      </motion.div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Evaluation Details</h1>
          <div className="flex items-center gap-2 text-slate-400">
            <Calendar size={16} />
            <span>{new Date(evaluation.created_at).toLocaleString()}</span>
          </div>
        </div>
      </motion.div>

      {/* Score Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <GlassPanel className={`p-8 border-2 ${colors.border}`}>
          <div className="text-center">
            <p className="text-sm font-medium text-slate-400 mb-3">Score</p>
            <motion.p
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className={`text-6xl font-bold ${colors.text} mb-3`}
            >
              {evaluation.score.toFixed(1)} / {evaluation.max_score}
            </motion.p>
            <motion.p
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
              className={`text-3xl font-semibold ${colors.text} mb-6`}
            >
              {percentage.toFixed(1)}%
            </motion.p>
            <ProgressBar
              value={percentage}
              max={100}
              color={colors.progress}
              size="lg"
            />
          </div>
        </GlassPanel>
      </motion.div>

      {/* Extracted Text */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-6"
      >
        <GlassPanel className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-slate-800/50">
              <FileText className="text-slate-400" size={20} />
            </div>
            <h3 className="text-lg font-semibold text-white">Extracted Text</h3>
          </div>
          <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
            <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
              {evaluation.extracted_text || 'No text could be extracted from the image.'}
            </p>
          </div>
        </GlassPanel>
      </motion.div>

      {/* Model Answer */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-6"
      >
        <GlassPanel className="p-6 border border-brand-500/20 bg-brand-500/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-brand-500/20">
              <BookOpen className="text-brand-400" size={20} />
            </div>
            <h3 className="text-lg font-semibold text-white">Model Answer</h3>
          </div>
          <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
            <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
              {evaluation.model_answer}
            </p>
          </div>
        </GlassPanel>
      </motion.div>

      {/* Metrics Grid */}
      {(evaluation.similarity_score !== undefined || evaluation.keyword_coverage !== undefined || evaluation.ocr_confidence !== undefined) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mb-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {evaluation.similarity_score !== undefined && (
              <GlassPanel className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-brand-500/20">
                    <Sparkles className="text-brand-400" size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Similarity Score</p>
                    <p className="text-xl font-bold text-white">
                      {(evaluation.similarity_score * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              </GlassPanel>
            )}
            
            {evaluation.keyword_coverage !== undefined && (
              <GlassPanel className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-emerald-500/20">
                    <FileText className="text-emerald-400" size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Keyword Coverage</p>
                    <p className="text-xl font-bold text-white">
                      {(evaluation.keyword_coverage * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              </GlassPanel>
            )}

            {evaluation.ocr_confidence !== undefined && (
              <GlassPanel className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-blue-500/20">
                    <Eye className="text-blue-400" size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">OCR Confidence</p>
                    <p className="text-xl font-bold text-white">
                      {evaluation.ocr_confidence.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </GlassPanel>
            )}
          </div>
        </motion.div>
      )}

      {/* Error Analysis */}
      {evaluation.error_analysis && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-6"
        >
          <GlassPanel className="p-6 border border-amber-500/20 bg-amber-500/5">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-amber-500/20">
                <BarChart3 className="text-amber-400" size={20} />
              </div>
              <h3 className="text-lg font-semibold text-white">Error Analysis & Metrics</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {evaluation.error_analysis.ocr_metrics && (
                <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                  <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                    <Eye size={16} />
                    OCR Metrics
                  </h4>
                  <div className="space-y-2 text-sm">
                    {/* Basic OCR metrics (always available) */}
                    {evaluation.error_analysis.ocr_metrics.ocr_confidence !== undefined && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">OCR Confidence:</span>
                        <span className="text-white font-medium">
                          {evaluation.error_analysis.ocr_metrics.ocr_confidence.toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {evaluation.error_analysis.ocr_metrics.extracted_word_count !== undefined && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Words Extracted:</span>
                        <span className="text-white font-medium">
                          {evaluation.error_analysis.ocr_metrics.extracted_word_count}
                        </span>
                      </div>
                    )}
                    {evaluation.error_analysis.ocr_metrics.extracted_length !== undefined && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Characters Extracted:</span>
                        <span className="text-white font-medium">
                          {evaluation.error_analysis.ocr_metrics.extracted_length}
                        </span>
                      </div>
                    )}
                    {/* Detailed OCR metrics (only available with ground truth for benchmarking) */}
                    {evaluation.error_analysis.ocr_metrics.character_accuracy !== undefined && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Character Accuracy:</span>
                        <span className="text-white font-medium">
                          {(evaluation.error_analysis.ocr_metrics.character_accuracy * 100).toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {evaluation.error_analysis.ocr_metrics.word_f1_score !== undefined && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Word F1 Score:</span>
                        <span className="text-white font-medium">
                          {(evaluation.error_analysis.ocr_metrics.word_f1_score * 100).toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {evaluation.error_analysis.ocr_metrics.word_precision !== undefined && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Word Precision:</span>
                        <span className="text-white font-medium">
                          {(evaluation.error_analysis.ocr_metrics.word_precision * 100).toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {evaluation.error_analysis.ocr_metrics.word_recall !== undefined && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Word Recall:</span>
                        <span className="text-white font-medium">
                          {(evaluation.error_analysis.ocr_metrics.word_recall * 100).toFixed(1)}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {evaluation.error_analysis.evaluation_metrics && (
                <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                  <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                    <BarChart3 size={16} />
                    Evaluation Metrics
                  </h4>
                  <div className="space-y-2 text-sm">
                    {evaluation.error_analysis.evaluation_metrics.semantic_similarity !== undefined && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Semantic Similarity:</span>
                        <span className="text-white font-medium">
                          {(evaluation.error_analysis.evaluation_metrics.semantic_similarity * 100).toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {evaluation.error_analysis.overall_quality && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Overall Quality:</span>
                        <span className={`font-medium capitalize ${
                          evaluation.error_analysis.overall_quality === 'high' ? 'text-emerald-400' :
                          evaluation.error_analysis.overall_quality === 'medium' ? 'text-amber-400' :
                          'text-red-400'
                        }`}>
                          {evaluation.error_analysis.overall_quality}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </GlassPanel>
        </motion.div>
      )}

      {/* Feedback */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
      >
        <GlassPanel className="p-6 border border-amber-500/20 bg-amber-500/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-amber-500/20">
              <MessageSquare className="text-amber-400" size={20} />
            </div>
            <h3 className="text-lg font-semibold text-white">AI Feedback</h3>
          </div>
          <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
            <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
              {evaluation.feedback}
            </p>
          </div>
        </GlassPanel>
      </motion.div>
    </div>
  );
};

export default EvaluationDetail;
