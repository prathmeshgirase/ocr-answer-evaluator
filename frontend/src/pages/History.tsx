import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { Evaluation } from '../services/api';
import { apiService } from '../services/api';
import { Trash2, Eye, Calendar, Plus, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { GlassPanel, Skeleton, EmptyState, Button } from '../components/ui';

const History: React.FC = () => {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await apiService.getHistory();
      setEvaluations(data);
    } catch (error: any) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this evaluation?')) return;

    try {
      await apiService.deleteEvaluation(id);
      toast.success('Evaluation deleted');
      loadHistory();
    } catch (error: any) {
      toast.error('Failed to delete evaluation');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getScoreColor = (score: number, maxScore: number) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 80) return 'text-emerald-400';
    if (percentage >= 60) return 'text-amber-400';
    return 'text-red-400';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Evaluation History</h1>
          <p className="text-slate-400">View and manage all your past evaluations</p>
        </div>
        <Button
          variant="primary"
          icon={Plus}
          onClick={() => navigate('/upload')}
        >
          New Evaluation
        </Button>
      </motion.div>

      {/* Evaluations List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} height={120} className="rounded-2xl" />
          ))}
        </div>
      ) : evaluations.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No evaluations yet"
          description="Start evaluating handwritten answers to build your history"
          action={{
            label: 'Start Your First Evaluation',
            onClick: () => navigate('/upload'),
          }}
        />
      ) : (
        <div className="space-y-4">
          {evaluations.map((evaluation, index) => (
            <motion.div
              key={evaluation.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
              whileHover={{ y: -2 }}
            >
              <GlassPanel className="p-6 hover:border-brand-500/30 transition-all duration-200">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-4 mb-3 flex-wrap">
                      <span
                        className={`text-3xl font-bold ${getScoreColor(
                          evaluation.score,
                          evaluation.max_score
                        )}`}
                      >
                        {evaluation.score.toFixed(1)} / {evaluation.max_score}
                      </span>
                      <span className="text-sm text-slate-400 bg-slate-800/50 px-3 py-1 rounded-lg">
                        {((evaluation.score / evaluation.max_score) * 100).toFixed(1)}%
                      </span>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Calendar size={14} />
                        <span>{formatDate(evaluation.created_at)}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-1">Extracted Text</p>
                        <p className="text-sm text-slate-300 line-clamp-2">
                          {evaluation.extracted_text.substring(0, 150)}
                          {evaluation.extracted_text.length > 150 && '...'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-1">Model Answer</p>
                        <p className="text-sm text-slate-400 line-clamp-1">
                          {evaluation.model_answer.substring(0, 100)}
                          {evaluation.model_answer.length > 100 && '...'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-1">Feedback</p>
                        <p className="text-sm text-slate-400 line-clamp-2">
                          {evaluation.feedback}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 flex-shrink-0">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => navigate(`/evaluations/${evaluation.id}`)}
                      className="p-2.5 text-brand-400 hover:text-brand-300 hover:bg-brand-500/10 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Eye size={20} />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDelete(evaluation.id)}
                      className="p-2.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={20} />
                    </motion.button>
                  </div>
                </div>
              </GlassPanel>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;

