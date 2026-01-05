import { motion } from 'framer-motion';
import { CheckCircle, TrendingUp, FileText, Sparkles, RotateCcw, Eye, BarChart3, AlertCircle } from 'lucide-react';
import type { EvaluationResponse } from '../services/api';
import { GlassPanel, ProgressBar, Button } from './ui';

interface ResultsProps {
  result: EvaluationResponse;
  onReset: () => void;
}

const Results: React.FC<ResultsProps> = ({ result, onReset }) => {
  const percentage = (result.score / result.max_score) * 100;
  
  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return { text: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500/30', progress: 'success' as const };
    if (percentage >= 60) return { text: 'text-amber-400', bg: 'bg-amber-500/20', border: 'border-amber-500/30', progress: 'warning' as const };
    return { text: 'text-red-400', bg: 'bg-red-500/20', border: 'border-red-500/30', progress: 'danger' as const };
  };

  const colors = getScoreColor(percentage);

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div>
          <h2 className="text-4xl font-bold text-white mb-2">Evaluation Results</h2>
          <p className="text-slate-400">AI-powered analysis of your handwritten answer</p>
        </div>
        <Button
          variant="secondary"
          icon={RotateCcw}
          onClick={onReset}
        >
          Evaluate Another
        </Button>
      </motion.div>

      {/* Score Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        <GlassPanel className={`p-8 border-2 ${colors.border}`}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm font-medium text-slate-400 mb-2">Score</p>
              <motion.p
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className={`text-5xl font-bold ${colors.text}`}
              >
                {result.score.toFixed(1)} / {result.max_score}
              </motion.p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-slate-400 mb-2">Percentage</p>
              <motion.p
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
                className={`text-4xl font-bold ${colors.text}`}
              >
                {percentage.toFixed(1)}%
              </motion.p>
            </div>
          </div>
          <ProgressBar
            value={percentage}
            max={100}
            color={colors.progress}
            size="lg"
          />
        </GlassPanel>
      </motion.div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {result.similarity_score !== undefined && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <GlassPanel className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-brand-500/10 border border-brand-500/20">
                  <TrendingUp className="text-brand-400" size={20} />
              </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-400 truncate">Similarity</p>
                  <p className="text-xl font-bold text-white">
                  {(result.similarity_score * 100).toFixed(1)}%
                </p>
              </div>
            </div>
            <ProgressBar
              value={result.similarity_score * 100}
              max={100}
              color="brand"
              size="sm"
            />
          </GlassPanel>
        </motion.div>
        )}

        {result.keyword_coverage !== undefined && (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
        >
          <GlassPanel className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <CheckCircle className="text-emerald-400" size={20} />
              </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-400 truncate">Keyword Coverage</p>
                  <p className="text-xl font-bold text-white">
                  {(result.keyword_coverage * 100).toFixed(1)}%
                </p>
              </div>
            </div>
            <ProgressBar
              value={result.keyword_coverage * 100}
              max={100}
              color="success"
              size="sm"
            />
          </GlassPanel>
        </motion.div>
        )}

        {result.ocr_confidence !== undefined && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <GlassPanel className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <Eye className="text-blue-400" size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-400 truncate">OCR Confidence</p>
                  <p className="text-xl font-bold text-white">
                    {result.ocr_confidence.toFixed(1)}%
                  </p>
                </div>
              </div>
              <ProgressBar
                value={result.ocr_confidence}
                max={100}
                color="info"
                size="sm"
              />
            </GlassPanel>
          </motion.div>
        )}

        {result.language && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 }}
          >
            <GlassPanel className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20">
                  <FileText className="text-purple-400" size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-400 truncate">Language</p>
                  <p className="text-lg font-bold text-white uppercase">
                    {result.language}
                  </p>
                </div>
              </div>
            </GlassPanel>
          </motion.div>
        )}
      </div>

      {/* Error Analysis Section */}
      {result.error_analysis && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <GlassPanel className="p-6 border border-amber-500/20 bg-amber-500/5">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-amber-500/20">
                <BarChart3 className="text-amber-400" size={20} />
              </div>
              <h3 className="text-lg font-semibold text-white">Error Analysis & Metrics</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* OCR Metrics */}
              {result.error_analysis.ocr_metrics && (
                <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                  <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                    <Eye size={16} />
                    OCR Metrics
                  </h4>
                  <div className="space-y-2">
                    {/* Basic OCR metrics (always available) */}
                    {result.error_analysis.ocr_metrics.ocr_confidence !== undefined && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">OCR Confidence:</span>
                        <span className="text-white font-medium">
                          {result.error_analysis.ocr_metrics.ocr_confidence.toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {result.error_analysis.ocr_metrics.extracted_word_count !== undefined && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Words Extracted:</span>
                        <span className="text-white font-medium">
                          {result.error_analysis.ocr_metrics.extracted_word_count}
                        </span>
                      </div>
                    )}
                    {result.error_analysis.ocr_metrics.extracted_length !== undefined && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Characters Extracted:</span>
                        <span className="text-white font-medium">
                          {result.error_analysis.ocr_metrics.extracted_length}
                        </span>
                      </div>
                    )}
                    {/* Detailed OCR metrics (only available with ground truth for benchmarking) */}
                    {result.error_analysis.ocr_metrics.character_accuracy !== undefined && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Character Accuracy:</span>
                        <span className="text-white font-medium">
                          {(result.error_analysis.ocr_metrics.character_accuracy * 100).toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {result.error_analysis.ocr_metrics.word_f1_score !== undefined && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Word F1 Score:</span>
                        <span className="text-white font-medium">
                          {(result.error_analysis.ocr_metrics.word_f1_score * 100).toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {result.error_analysis.ocr_metrics.word_precision !== undefined && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Word Precision:</span>
                        <span className="text-white font-medium">
                          {(result.error_analysis.ocr_metrics.word_precision * 100).toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {result.error_analysis.ocr_metrics.word_recall !== undefined && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Word Recall:</span>
                        <span className="text-white font-medium">
                          {(result.error_analysis.ocr_metrics.word_recall * 100).toFixed(1)}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Evaluation Metrics */}
              {result.error_analysis.evaluation_metrics && (
                <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                  <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                    <BarChart3 size={16} />
                    Evaluation Metrics
                  </h4>
                  <div className="space-y-2">
                    {result.error_analysis.evaluation_metrics.semantic_similarity !== undefined && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Semantic Similarity:</span>
                        <span className="text-white font-medium">
                          {(result.error_analysis.evaluation_metrics.semantic_similarity * 100).toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {result.error_analysis.evaluation_metrics.score_error !== undefined && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Score Error:</span>
                        <span className="text-white font-medium">
                          {result.error_analysis.evaluation_metrics.score_error.toFixed(2)}
                        </span>
                      </div>
                    )}
                    {result.error_analysis.evaluation_metrics.error_category && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Error Category:</span>
                        <span className="text-white font-medium capitalize">
                          {result.error_analysis.evaluation_metrics.error_category.replace('_', ' ')}
                        </span>
                      </div>
                    )}
                    {result.error_analysis.overall_quality && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Overall Quality:</span>
                        <span className={`font-medium capitalize ${
                          result.error_analysis.overall_quality === 'high' ? 'text-emerald-400' :
                          result.error_analysis.overall_quality === 'medium' ? 'text-amber-400' :
                          'text-red-400'
                        }`}>
                          {result.error_analysis.overall_quality}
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

      {/* Extracted Text */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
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
              {result.extracted_text || 'No text could be extracted from the image.'}
            </p>
          </div>
        </GlassPanel>
      </motion.div>

      {/* Feedback */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <GlassPanel className="p-6 border border-brand-500/20 bg-brand-500/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-brand-500/20">
              <Sparkles className="text-brand-400" size={20} />
            </div>
            <h3 className="text-lg font-semibold text-white">AI Feedback</h3>
          </div>
          <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
            {result.feedback}
          </p>
        </GlassPanel>
      </motion.div>
    </div>
  );
};

export default Results;
