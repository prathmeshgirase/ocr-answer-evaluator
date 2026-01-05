import { motion } from 'framer-motion';
import { ReactNode, HTMLAttributes } from 'react';

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: 'default' | 'elevated' | 'subtle';
  className?: string;
}

const GlassPanel: React.FC<GlassPanelProps> = ({
  children,
  variant = 'default',
  className = '',
  ...props
}) => {
  const variants = {
    default: 'glass-panel',
    elevated: 'card-elevated',
    subtle: 'bg-slate-900/40 backdrop-blur-sm border border-white/5 rounded-2xl',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={`${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default GlassPanel;

