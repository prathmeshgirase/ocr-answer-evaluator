import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { Evaluation } from '../services/api';
import { apiService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { MetricCard, Skeleton, EmptyState, GlassPanel } from '../components/ui';
import { FileText, TrendingUp, Award, Clock, ArrowRight } from 'lucide-react';
import Button from '../components/ui/Button';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalEvaluations: 0,
    averageScore: 0,
    totalScore: 0,
    recentEvaluations: [] as Evaluation[],
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const evaluations = await apiService.getHistory();
      const total = evaluations.length;
      const totalScore = evaluations.reduce((sum, e) => sum + e.score, 0);
      const totalMaxScore = evaluations.reduce((sum, e) => sum + e.max_score, 0);
      const average = totalMaxScore > 0 ? (totalScore / totalMaxScore) * 100 : 0;

      setStats({
        totalEvaluations: total,
        averageScore: average,
        totalScore: totalScore,
        recentEvaluations: evaluations.slice(0, 5),
      });
    } catch (error) {
      console.error('Failed to load stats');
    } finally {
      setLoading(false);
    }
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
        className="mb-8"
      >
        <h1 className="text-4xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-slate-400">Overview of your evaluation performance</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {loading ? (
          <>
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} height={140} className="rounded-2xl" />
            ))}
          </>
        ) : (
          <>
            <MetricCard
              title="Total Evaluations"
              value={stats.totalEvaluations}
              icon={FileText}
              delay={0.1}
            />
            <MetricCard
              title="Average Score"
              value={`${stats.averageScore.toFixed(1)}%`}
              icon={TrendingUp}
              delay={0.2}
            />
            <MetricCard
              title="Total Points"
              value={stats.totalScore.toFixed(1)}
              icon={Award}
              delay={0.3}
            />
          </>
        )}
      </div>

      {/* Recent Evaluations */}
      <GlassPanel className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">Recent Evaluations</h2>
            <p className="text-sm text-slate-400">Your latest answer evaluations</p>
          </div>
          {stats.recentEvaluations.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() => navigate('/history')}
            >
              View All
            </Button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} height={80} className="rounded-xl" />
            ))}
          </div>
        ) : stats.recentEvaluations.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No evaluations yet"
            description="Start evaluating handwritten answers to see your results here"
            action={{
              label: 'Start Evaluation',
              onClick: () => navigate('/upload'),
            }}
          />
        ) : (
          <div className="space-y-3">
            {stats.recentEvaluations.map((evaluation, index) => (
              <motion.div
                key={evaluation.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
                whileHover={{ scale: 1.01, x: 4 }}
                onClick={() => navigate(`/evaluations/${evaluation.id}`)}
                className="group cursor-pointer p-4 rounded-xl bg-slate-800/30 border border-white/5 hover:border-brand-500/30 hover:bg-slate-800/50 transition-all duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-2">
                      <span
                        className={`text-2xl font-bold ${getScoreColor(
                          evaluation.score,
                          evaluation.max_score
                        )}`}
                      >
                        {evaluation.score.toFixed(1)} / {evaluation.max_score}
                      </span>
                      <span className="text-sm text-slate-400">
                        {((evaluation.score / evaluation.max_score) * 100).toFixed(1)}%
                      </span>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Clock size={14} />
                        <span>
                          {new Date(evaluation.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-slate-300 line-clamp-1 group-hover:text-white transition-colors">
                      {evaluation.extracted_text.substring(0, 100)}
                      {evaluation.extracted_text.length > 100 && '...'}
                    </p>
                  </div>
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1, x: 4 }}
                    className="text-brand-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ArrowRight size={20} />
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </GlassPanel>
    </div>
  );
};

export default Dashboard;

