import { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Upload, FileText, TrendingUp, AlertCircle, CheckCircle, Loader2, Download } from 'lucide-react';
import { apiService } from '../services/api';
import { GlassPanel, Button, ProgressBar } from '../components/ui';
import toast from 'react-hot-toast';

type BenchmarkType = 'ocr' | 'evaluation' | 'comprehensive' | null;
type BenchmarkResult = any;

const Benchmark: React.FC = () => {
  const [benchmarkType, setBenchmarkType] = useState<BenchmarkType>(null);
  const [testData, setTestData] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<BenchmarkResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        setTestData(content);
        toast.success('Test data loaded successfully');
      };
      reader.onerror = () => {
        toast.error('Failed to read file');
      };
      reader.readAsText(file);
    }
  };

  const validateAndParseData = (): any[] => {
    try {
      const parsed = JSON.parse(testData);
      if (!Array.isArray(parsed)) {
        throw new Error('Data must be an array of test cases');
      }
      return parsed;
    } catch (err: any) {
      throw new Error(`Invalid JSON: ${err.message}`);
    }
  };

  const runBenchmark = async () => {
    if (!benchmarkType) {
      toast.error('Please select a benchmark type');
      return;
    }

    if (!testData.trim()) {
      toast.error('Please provide test data');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const testCases = validateAndParseData();

      let result: BenchmarkResult;
      switch (benchmarkType) {
        case 'ocr':
          result = await apiService.benchmarkOCR(testCases);
          break;
        case 'evaluation':
          result = await apiService.benchmarkEvaluation(testCases);
          break;
        case 'comprehensive':
          result = await apiService.comprehensiveBenchmark(testCases);
          break;
        default:
          throw new Error('Invalid benchmark type');
      }

      setResults(result);
      toast.success('Benchmark completed successfully!');
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || err.message || 'Benchmark failed';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const exportResults = () => {
    if (!results) return;
    const dataStr = JSON.stringify(results, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `benchmark-results-${new Date().toISOString()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Results exported successfully');
  };

  const getExampleData = (type: BenchmarkType): string => {
    switch (type) {
      case 'ocr':
        return JSON.stringify([
          {
            extracted_text: "Hello world",
            ground_truth: "Hello world",
            ocr_confidence: 95.5
          },
          {
            extracted_text: "Tes t",
            ground_truth: "Test",
            ocr_confidence: 85.2
          }
        ], null, 2);
      case 'evaluation':
        return JSON.stringify([
          {
            extracted_text: "The capital of France is Paris",
            model_answer: "Paris is the capital of France",
            predicted_score: 8.5,
            actual_score: 9.0
          },
          {
            extracted_text: "France capital is London",
            model_answer: "Paris is the capital of France",
            predicted_score: 3.0,
            actual_score: 2.5
          }
        ], null, 2);
      case 'comprehensive':
        return JSON.stringify([
          {
            extracted_text: "The capital of France is Paris",
            ground_truth_text: "The capital of France is Paris",
            model_answer: "Paris is the capital of France",
            predicted_score: 8.5,
            actual_score: 9.0,
            ocr_confidence: 92.3
          }
        ], null, 2);
      default:
        return '';
    }
  };

  const loadExample = () => {
    if (benchmarkType) {
      setTestData(getExampleData(benchmarkType));
      toast.success('Example data loaded');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Benchmarking System</h1>
            <p className="text-slate-400">
              Evaluate real-world performance of OCR and evaluation systems
            </p>
          </div>
          {results && (
            <Button
              variant="secondary"
              icon={Download}
              onClick={exportResults}
            >
              Export Results
            </Button>
          )}
        </div>
      </motion.div>

      {/* Benchmark Type Selection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <GlassPanel className="p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Select Benchmark Type</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => {
                setBenchmarkType('ocr');
                setResults(null);
                setError(null);
              }}
              className={`p-4 rounded-xl border-2 transition-all ${
                benchmarkType === 'ocr'
                  ? 'border-brand-500 bg-brand-500/10'
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <FileText className={benchmarkType === 'ocr' ? 'text-brand-400' : 'text-slate-400'} size={24} />
                <h3 className="font-semibold text-white">OCR Benchmark</h3>
              </div>
              <p className="text-sm text-slate-400 text-left">
                Test OCR accuracy with ground truth text
              </p>
            </button>

            <button
              onClick={() => {
                setBenchmarkType('evaluation');
                setResults(null);
                setError(null);
              }}
              className={`p-4 rounded-xl border-2 transition-all ${
                benchmarkType === 'evaluation'
                  ? 'border-brand-500 bg-brand-500/10'
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className={benchmarkType === 'evaluation' ? 'text-brand-400' : 'text-slate-400'} size={24} />
                <h3 className="font-semibold text-white">Evaluation Benchmark</h3>
              </div>
              <p className="text-sm text-slate-400 text-left">
                Test scoring accuracy with actual scores
              </p>
            </button>

            <button
              onClick={() => {
                setBenchmarkType('comprehensive');
                setResults(null);
                setError(null);
              }}
              className={`p-4 rounded-xl border-2 transition-all ${
                benchmarkType === 'comprehensive'
                  ? 'border-brand-500 bg-brand-500/10'
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <BarChart3 className={benchmarkType === 'comprehensive' ? 'text-brand-400' : 'text-slate-400'} size={24} />
                <h3 className="font-semibold text-white">Comprehensive</h3>
              </div>
              <p className="text-sm text-slate-400 text-left">
                Full pipeline benchmark (OCR + Evaluation)
              </p>
            </button>
          </div>
        </GlassPanel>
      </motion.div>

      {/* Test Data Input */}
      {benchmarkType && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <GlassPanel className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Test Dataset (JSON)</h2>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={loadExample}
                >
                  Load Example
                </Button>
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button variant="ghost" size="sm" icon={Upload} as="span">
                    Upload File
                  </Button>
                </label>
              </div>
            </div>
            <textarea
              value={testData}
              onChange={(e) => setTestData(e.target.value)}
              placeholder={`Paste your test dataset JSON here...\n\nExample format:\n${getExampleData(benchmarkType)}`}
              className="w-full h-64 px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
            />
            <div className="mt-4 flex justify-end">
              <Button
                onClick={runBenchmark}
                disabled={loading || !testData.trim()}
                icon={loading ? Loader2 : BarChart3}
                className="min-w-[140px]"
              >
                {loading ? 'Running...' : 'Run Benchmark'}
              </Button>
            </div>
          </GlassPanel>
        </motion.div>
      )}

      {/* Error Display */}
      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6"
        >
          <GlassPanel className="p-6 border-red-500/30 bg-red-500/5">
            <div className="flex items-center gap-3">
              <AlertCircle className="text-red-400" size={24} />
              <div>
                <h3 className="font-semibold text-red-400 mb-1">Error</h3>
                <p className="text-slate-300">{error}</p>
              </div>
            </div>
          </GlassPanel>
        </motion.div>
      )}

      {/* Results Display */}
      {results && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-6"
        >
          {/* OCR Results */}
          {results.ocr_benchmark && (
            <GlassPanel className="p-6">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <FileText className="text-brand-400" size={24} />
                OCR Benchmark Results
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                  <p className="text-sm text-slate-400 mb-1">Total Cases</p>
                  <p className="text-2xl font-bold text-white">{results.ocr_benchmark.total_cases}</p>
                </div>
                {results.ocr_benchmark.character_accuracy && (
                  <>
                    <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                      <p className="text-sm text-slate-400 mb-1">Char Accuracy (Mean)</p>
                      <p className="text-2xl font-bold text-emerald-400">
                        {(results.ocr_benchmark.character_accuracy.mean * 100).toFixed(2)}%
                      </p>
                    </div>
                    <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                      <p className="text-sm text-slate-400 mb-1">Word F1 (Mean)</p>
                      <p className="text-2xl font-bold text-blue-400">
                        {(results.ocr_benchmark.word_f1_score?.mean * 100 || 0).toFixed(2)}%
                      </p>
                    </div>
                    <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                      <p className="text-sm text-slate-400 mb-1">OCR Confidence (Mean)</p>
                      <p className="text-2xl font-bold text-purple-400">
                        {results.ocr_benchmark.ocr_confidence?.mean?.toFixed(2) || 'N/A'}%
                      </p>
                    </div>
                  </>
                )}
              </div>
              {results.ocr_benchmark.character_accuracy && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                    <p className="text-sm font-semibold text-slate-300 mb-3">Character Accuracy Statistics</p>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Mean:</span>
                        <span className="text-white">{(results.ocr_benchmark.character_accuracy.mean * 100).toFixed(2)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Median:</span>
                        <span className="text-white">{(results.ocr_benchmark.character_accuracy.median * 100).toFixed(2)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Std Dev:</span>
                        <span className="text-white">{(results.ocr_benchmark.character_accuracy.std_dev * 100).toFixed(2)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Min:</span>
                        <span className="text-white">{(results.ocr_benchmark.character_accuracy.min * 100).toFixed(2)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Max:</span>
                        <span className="text-white">{(results.ocr_benchmark.character_accuracy.max * 100).toFixed(2)}%</span>
                      </div>
                    </div>
                  </div>
                  {results.ocr_benchmark.word_f1_score && (
                    <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                      <p className="text-sm font-semibold text-slate-300 mb-3">Word F1 Statistics</p>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Mean:</span>
                          <span className="text-white">{(results.ocr_benchmark.word_f1_score.mean * 100).toFixed(2)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Median:</span>
                          <span className="text-white">{(results.ocr_benchmark.word_f1_score.median * 100).toFixed(2)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Std Dev:</span>
                          <span className="text-white">{(results.ocr_benchmark.word_f1_score.std_dev * 100).toFixed(2)}%</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </GlassPanel>
          )}

          {/* Evaluation Results */}
          {results.evaluation_benchmark && (
            <GlassPanel className="p-6">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <TrendingUp className="text-brand-400" size={24} />
                Evaluation Benchmark Results
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                  <p className="text-sm text-slate-400 mb-1">Total Cases</p>
                  <p className="text-2xl font-bold text-white">{results.evaluation_benchmark.total_cases}</p>
                </div>
                <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                  <p className="text-sm text-slate-400 mb-1">With Ground Truth</p>
                  <p className="text-2xl font-bold text-white">{results.evaluation_benchmark.cases_with_ground_truth}</p>
                </div>
                {results.evaluation_benchmark.regression_metrics && (
                  <>
                    <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                      <p className="text-sm text-slate-400 mb-1">MAE</p>
                      <p className="text-2xl font-bold text-amber-400">
                        {results.evaluation_benchmark.regression_metrics.mean_absolute_error.toFixed(3)}
                      </p>
                    </div>
                    <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                      <p className="text-sm text-slate-400 mb-1">Correlation</p>
                      <p className="text-2xl font-bold text-emerald-400">
                        {results.evaluation_benchmark.regression_metrics.correlation_coefficient.toFixed(3)}
                      </p>
                    </div>
                  </>
                )}
              </div>
              {results.evaluation_benchmark.regression_metrics && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                    <p className="text-sm font-semibold text-slate-300 mb-3">Regression Metrics</p>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Mean Absolute Error:</span>
                        <span className="text-white">{results.evaluation_benchmark.regression_metrics.mean_absolute_error.toFixed(4)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Root Mean Squared Error:</span>
                        <span className="text-white">{results.evaluation_benchmark.regression_metrics.root_mean_squared_error.toFixed(4)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Correlation Coefficient:</span>
                        <span className="text-white">{results.evaluation_benchmark.regression_metrics.correlation_coefficient.toFixed(4)}</span>
                      </div>
                    </div>
                  </div>
                  {results.evaluation_benchmark.confusion_metrics && (
                    <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                      <p className="text-sm font-semibold text-slate-300 mb-3">Confusion Metrics</p>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-400">True Positives:</span>
                          <span className="text-white">{results.evaluation_benchmark.confusion_metrics.true_positives}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">True Negatives:</span>
                          <span className="text-white">{results.evaluation_benchmark.confusion_metrics.true_negatives}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">False Positives:</span>
                          <span className="text-white">{results.evaluation_benchmark.confusion_metrics.false_positives}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">False Negatives:</span>
                          <span className="text-white">{results.evaluation_benchmark.confusion_metrics.false_negatives}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </GlassPanel>
          )}

          {/* Standalone OCR Results (when not comprehensive) */}
          {!results.ocr_benchmark && results.character_accuracy && (
            <GlassPanel className="p-6">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <FileText className="text-brand-400" size={24} />
                OCR Benchmark Results
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                  <p className="text-sm text-slate-400 mb-1">Total Cases</p>
                  <p className="text-2xl font-bold text-white">{results.total_cases}</p>
                </div>
                <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                  <p className="text-sm text-slate-400 mb-1">Char Accuracy (Mean)</p>
                  <p className="text-2xl font-bold text-emerald-400">
                    {(results.character_accuracy.mean * 100).toFixed(2)}%
                  </p>
                </div>
                {results.word_f1_score && (
                  <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                    <p className="text-sm text-slate-400 mb-1">Word F1 (Mean)</p>
                    <p className="text-2xl font-bold text-blue-400">
                      {(results.word_f1_score.mean * 100).toFixed(2)}%
                    </p>
                  </div>
                )}
                {results.ocr_confidence && (
                  <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                    <p className="text-sm text-slate-400 mb-1">OCR Confidence (Mean)</p>
                    <p className="text-2xl font-bold text-purple-400">
                      {results.ocr_confidence.mean.toFixed(2)}%
                    </p>
                  </div>
                )}
              </div>
            </GlassPanel>
          )}

          {/* Standalone Evaluation Results (when not comprehensive) */}
          {!results.evaluation_benchmark && results.regression_metrics && (
            <GlassPanel className="p-6">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <TrendingUp className="text-brand-400" size={24} />
                Evaluation Benchmark Results
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                  <p className="text-sm text-slate-400 mb-1">Total Cases</p>
                  <p className="text-2xl font-bold text-white">{results.total_cases}</p>
                </div>
                <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                  <p className="text-sm text-slate-400 mb-1">With Ground Truth</p>
                  <p className="text-2xl font-bold text-white">{results.cases_with_ground_truth}</p>
                </div>
                <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                  <p className="text-sm text-slate-400 mb-1">MAE</p>
                  <p className="text-2xl font-bold text-amber-400">
                    {results.regression_metrics.mean_absolute_error.toFixed(3)}
                  </p>
                </div>
                <div className="bg-slate-800/30 rounded-xl p-4 border border-white/5">
                  <p className="text-sm text-slate-400 mb-1">Correlation</p>
                  <p className="text-2xl font-bold text-emerald-400">
                    {results.regression_metrics.correlation_coefficient.toFixed(3)}
                  </p>
                </div>
              </div>
            </GlassPanel>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default Benchmark;

