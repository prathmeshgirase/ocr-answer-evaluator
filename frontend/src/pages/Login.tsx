import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogIn, Mail, Lock, Eye, EyeOff, Sparkles, ArrowRight, Brain } from 'lucide-react';
import { GlassPanel, Button } from '../components/ui';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (error) {
      // Error handled in context
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Animated Background - Optimized */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none gpu-accelerated">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.15, 0.3, 0.15],
            x: [0, 80, 0],
            y: [0, 40, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: [0.4, 0, 0.6, 1],
            repeatType: "reverse"
          }}
          className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-500/20 rounded-full blur-2xl gpu-accelerated"
          style={{ willChange: 'transform, opacity' }}
        />
        <motion.div
          animate={{
            scale: [1.1, 1, 1.1],
            opacity: [0.15, 0.3, 0.15],
            x: [0, -80, 0],
            y: [0, -40, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: [0.4, 0, 0.6, 1],
            repeatType: "reverse",
            delay: 3
          }}
          className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent-500/20 rounded-full blur-2xl gpu-accelerated"
          style={{ willChange: 'transform, opacity' }}
        />
      </div>

      <div className="max-w-5xl w-full grid md:grid-cols-2 gap-8 items-center relative z-10">
        {/* Left Side - Branding */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          className="hidden md:block gpu-accelerated"
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 20 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-brand-500 to-accent-500 mb-6 shadow-2xl shadow-brand-500/30 gpu-accelerated"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
              style={{ willChange: 'transform' }}
            >
              <Brain className="text-white" size={40} />
            </motion.div>
          </motion.div>
          
          <h1 className="text-5xl font-extrabold text-white mb-4 leading-tight">
            Welcome Back to
            <br />
            <span className="bg-gradient-to-r from-brand-400 via-accent-400 to-brand-400 bg-clip-text text-transparent bg-[length:200%_auto] animate-[gradient_3s_ease_infinite]">
              AnswerEval
            </span>
          </h1>
          
          <p className="text-xl text-slate-300 mb-8 leading-relaxed">
            Sign in to continue evaluating handwritten answers with our AI-powered platform.
          </p>

          <div className="space-y-4">
            {[
              { icon: Sparkles, text: 'AI-Powered Evaluation' },
              { icon: Lock, text: 'Secure & Private' },
              { icon: Brain, text: 'Smart Analysis' },
            ].map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.text}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.1, duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                  className="flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
                    <Icon className="text-brand-400" size={20} />
                  </div>
                  <span className="text-slate-300 font-medium">{item.text}</span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Right Side - Login Form */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          className="w-full gpu-accelerated"
        >
          <GlassPanel className="p-8 md:p-10 border-2 border-white/10 hover:border-brand-500/30 transition-all duration-200 shadow-2xl">
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 200, damping: 20 }}
                className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500/20 to-accent-500/20 border-2 border-brand-500/30 mb-4 shadow-lg shadow-brand-500/20 gpu-accelerated"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  style={{ willChange: 'transform' }}
                >
                  <Sparkles className="text-brand-400" size={32} />
                </motion.div>
              </motion.div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">Sign In</h2>
              <p className="text-slate-400">Enter your credentials to continue</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              >
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  Email Address
                </label>
                <div className="relative group">
                  <motion.div
                    animate={{
                      scale: focusedField === 'email' ? 1.03 : 1,
                    }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 bg-gradient-to-r from-brand-500/20 to-accent-500/20 rounded-xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-200"
                  />
                  <div className="relative">
                    <Mail className={`absolute left-4 top-1/2 transform -translate-y-1/2 transition-colors ${
                      focusedField === 'email' ? 'text-brand-400' : 'text-slate-500'
                    }`} size={20} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                      required
                      className="w-full pl-12 pr-4 py-4 bg-slate-800/80 border-2 border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all backdrop-blur-sm"
                      placeholder="your@email.com"
                    />
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              >
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  Password
                </label>
                <div className="relative group">
                  <motion.div
                    animate={{
                      scale: focusedField === 'password' ? 1.03 : 1,
                    }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 bg-gradient-to-r from-brand-500/20 to-accent-500/20 rounded-xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-200"
                  />
                  <div className="relative">
                    <Lock className={`absolute left-4 top-1/2 transform -translate-y-1/2 transition-colors ${
                      focusedField === 'password' ? 'text-brand-400' : 'text-slate-500'
                    }`} size={20} />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => setFocusedField(null)}
                      required
                      maxLength={72}
                      className="w-full pl-12 pr-12 py-4 bg-slate-800/80 border-2 border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all backdrop-blur-sm"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-brand-400 focus:outline-none transition-colors"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff size={20} className="cursor-pointer" />
                      ) : (
                        <Eye size={20} className="cursor-pointer" />
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              >
                <Button
                  type="submit"
                  disabled={loading}
                  variant="primary"
                  size="lg"
                  icon={LogIn}
                  iconPosition="right"
                  fullWidth
                  loading={loading}
                  className="shadow-2xl shadow-brand-500/30 hover:shadow-brand-500/50"
                >
                  Sign In
                </Button>
              </motion.div>
            </form>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-8 text-center"
            >
              <p className="text-slate-400">
                Don't have an account?{' '}
                <Link
                  to="/register"
                  className="text-brand-400 hover:text-brand-300 font-semibold transition-colors inline-flex items-center gap-1 group"
                >
                  Sign up
                  <ArrowRight className="group-hover:translate-x-1 transition-transform" size={16} />
                </Link>
              </p>
            </motion.div>
          </GlassPanel>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
