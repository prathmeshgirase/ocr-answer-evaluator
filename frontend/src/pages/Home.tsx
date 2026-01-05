import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FileText, TrendingUp, Shield, Zap, Sparkles, ArrowRight, Brain, CheckCircle2, Image as ImageIcon, BarChart3 } from 'lucide-react';
import { GlassPanel, Button } from '../components/ui';
import { useRef } from 'react';

const Home: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  const features = [
    {
      icon: FileText,
      title: 'OCR Technology',
      description: 'Advanced text extraction from handwritten images using Tesseract OCR',
      color: 'brand',
      gradient: 'from-blue-500/20 to-blue-600/10',
    },
    {
      icon: TrendingUp,
      title: 'Smart Evaluation',
      description: 'Intelligent answer comparison using semantic similarity and keyword matching',
      color: 'emerald',
      gradient: 'from-emerald-500/20 to-emerald-600/10',
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Your data is protected with JWT authentication and secure storage',
      color: 'purple',
      gradient: 'from-purple-500/20 to-purple-600/10',
    },
    {
      icon: Zap,
      title: 'Fast Processing',
      description: 'Get evaluation results in seconds with optimized ML pipeline',
      color: 'amber',
      gradient: 'from-amber-500/20 to-amber-600/10',
    },
  ];

  const benefits = [
    { icon: Brain, text: 'AI-Powered Analysis' },
    { icon: CheckCircle2, text: 'Instant Results' },
    { icon: ImageIcon, text: 'Handwritten Support' },
    { icon: BarChart3, text: 'Detailed Analytics' },
  ];

  const getColorClasses = (color: string) => {
    const colors: Record<string, { bg: string; icon: string; border: string; glow: string }> = {
      brand: {
        bg: 'bg-gradient-to-br from-brand-500/20 to-brand-600/10',
        icon: 'text-brand-400',
        border: 'border-brand-500/30',
        glow: 'shadow-lg shadow-brand-500/20',
      },
      emerald: {
        bg: 'bg-gradient-to-br from-emerald-500/20 to-emerald-600/10',
        icon: 'text-emerald-400',
        border: 'border-emerald-500/30',
        glow: 'shadow-lg shadow-emerald-500/20',
      },
      purple: {
        bg: 'bg-gradient-to-br from-purple-500/20 to-purple-600/10',
        icon: 'text-purple-400',
        border: 'border-purple-500/30',
        glow: 'shadow-lg shadow-purple-500/20',
      },
      amber: {
        bg: 'bg-gradient-to-br from-amber-500/20 to-amber-600/10',
        icon: 'text-amber-400',
        border: 'border-amber-500/30',
        glow: 'shadow-lg shadow-amber-500/20',
      },
    };
    return colors[color] || colors.brand;
  };

  return (
    <div className="min-h-screen relative">
      {/* Animated Background Elements - Optimized */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none gpu-accelerated">
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.25, 0.4, 0.25],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: [0.4, 0, 0.6, 1],
            repeatType: "reverse"
          }}
          className="absolute top-20 left-10 w-96 h-96 bg-brand-500/20 rounded-full blur-2xl gpu-accelerated"
          style={{ willChange: 'transform, opacity' }}
        />
        <motion.div
          animate={{
            scale: [1.15, 1, 1.15],
            opacity: [0.25, 0.4, 0.25],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: [0.4, 0, 0.6, 1],
            repeatType: "reverse",
            delay: 2
          }}
          className="absolute bottom-20 right-10 w-96 h-96 bg-accent-500/20 rounded-full blur-2xl gpu-accelerated"
          style={{ willChange: 'transform, opacity' }}
        />
      </div>

      {/* Hero Section */}
      <section ref={heroRef} className="relative overflow-hidden pt-32 pb-40 px-4 sm:px-6 lg:px-8">
        <motion.div 
          style={{ y, opacity }} 
          className="max-w-7xl mx-auto gpu-accelerated"
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            className="text-center mb-16"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 20 }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-brand-500/20 via-accent-500/20 to-brand-500/20 border border-brand-500/30 mb-8 backdrop-blur-sm gpu-accelerated"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                style={{ willChange: 'transform' }}
              >
                <Sparkles className="text-brand-400" size={18} />
              </motion.div>
              <span className="text-sm font-semibold text-brand-300">AI-Powered Evaluation Platform</span>
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
              className="text-6xl md:text-7xl lg:text-8xl font-extrabold text-white mb-6 leading-tight gpu-accelerated"
            >
              <span className="block">Transform</span>
              <span className="block bg-gradient-to-r from-brand-400 via-accent-400 to-brand-400 bg-clip-text text-transparent bg-[length:200%_auto] animate-[gradient_4s_ease_infinite]">
                Handwritten Answers
              </span>
              <span className="block">Into Insights</span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
              className="text-xl md:text-2xl lg:text-3xl text-slate-300 mb-4 max-w-4xl mx-auto leading-relaxed font-light"
            >
              Automatically evaluate handwritten student answers with
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
              className="text-lg md:text-xl text-slate-400 mb-12 max-w-3xl mx-auto"
            >
              cutting-edge OCR technology and intelligent NLP algorithms. Fast, accurate, and designed for educators.
            </motion.p>

            {/* Benefits Pills */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              className="flex flex-wrap items-center justify-center gap-3 mb-12"
            >
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon;
                return (
                  <motion.div
                    key={benefit.text}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.8 + index * 0.1, type: 'spring', stiffness: 200, damping: 20 }}
                    whileHover={{ scale: 1.05 }}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/60 backdrop-blur-sm border border-white/10 hover:border-brand-500/50 transition-all gpu-accelerated"
                  >
                    <Icon className="text-brand-400" size={16} />
                    <span className="text-sm text-slate-300 font-medium">{benefit.text}</span>
                  </motion.div>
                );
              })}
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              {!isAuthenticated ? (
                <>
                  <motion.div 
                    whileHover={{ scale: 1.05 }} 
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                    className="gpu-accelerated"
                  >
                    <Button
                      variant="primary"
                      size="lg"
                      icon={ArrowRight}
                      iconPosition="right"
                      onClick={() => navigate('/register')}
                      className="text-lg px-10 py-5 shadow-2xl shadow-brand-500/30 hover:shadow-brand-500/50"
                    >
                      Get Started Free
                    </Button>
                  </motion.div>
                  <motion.div 
                    whileHover={{ scale: 1.05 }} 
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                    className="gpu-accelerated"
                  >
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={() => navigate('/login')}
                      className="text-lg px-10 py-5 border-2 hover:border-brand-500/50"
                    >
                      Sign In
                    </Button>
                  </motion.div>
                </>
              ) : (
                <motion.div 
                  whileHover={{ scale: 1.05 }} 
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                  className="gpu-accelerated"
                >
                  <Button
                    variant="primary"
                    size="lg"
                    icon={ArrowRight}
                    iconPosition="right"
                    onClick={() => navigate('/upload')}
                    className="text-lg px-10 py-5 shadow-2xl shadow-brand-500/30"
                  >
                    Start Evaluating
                  </Button>
                </motion.div>
              )}
            </motion.div>
          </motion.div>

          {/* Features Grid */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-32"
          >
            {features.map((feature, index) => {
              const Icon = feature.icon;
              const colors = getColorClasses(feature.color);
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2 + index * 0.1, duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
                  whileHover={{ y: -8, scale: 1.01 }}
                  className="group gpu-accelerated"
                >
                  <GlassPanel className="p-8 h-full hover:border-white/20 transition-all duration-200 relative overflow-hidden">
                    {/* Gradient overlay on hover */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-200 -z-10`} />
                    
                    <motion.div
                      whileHover={{ scale: 1.08, rotate: 3 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                      className={`w-16 h-16 rounded-2xl ${colors.bg} border-2 ${colors.border} flex items-center justify-center mb-6 ${colors.glow} transition-all duration-200 gpu-accelerated`}
                    >
                      <Icon className={colors.icon} size={28} />
                    </motion.div>
                    <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-brand-300 transition-colors duration-200">
                      {feature.title}
                    </h3>
                    <p className="text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors duration-200">
                      {feature.description}
                    </p>
                  </GlassPanel>
                </motion.div>
              );
            })}
          </motion.div>

          {/* How It Works Section */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            className="mt-32 text-center"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              How It Works
            </h2>
            <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto">
              Three simple steps to get instant evaluation results
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {[
                { step: '1', title: 'Upload Image', desc: 'Upload your handwritten answer sheet' },
                { step: '2', title: 'AI Processing', desc: 'Our AI extracts and analyzes the text' },
                { step: '3', title: 'Get Results', desc: 'Receive detailed evaluation instantly' },
              ].map((item, index) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: index * 0.15, duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
                  whileHover={{ scale: 1.03, y: -4 }}
                  className="relative gpu-accelerated"
                >
                  <GlassPanel className="p-8">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-2xl font-bold text-white mb-4 mx-auto">
                      {item.step}
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                    <p className="text-slate-400">{item.desc}</p>
                  </GlassPanel>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
};

export default Home;
