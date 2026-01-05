import { motion } from 'framer-motion';
import { ComponentType } from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon?: ComponentType<{ size?: number; className?: string }>;
  trend?: {
    value: number;
    label: string;
    positive?: boolean;
  };
  description?: string;
  className?: string;
  delay?: number;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  description,
  className = '',
  delay = 0,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`card-elevated p-6 ${className}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-400 mb-1">{title}</p>
          <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
        </div>
        {Icon && (
          <div className="p-2.5 rounded-xl bg-brand-500/10 border border-brand-500/20">
            <Icon className="text-brand-400" size={24} />
          </div>
        )}
      </div>
      
      {trend && (
        <div className={`flex items-center gap-1.5 text-sm font-medium ${
          trend.positive !== false ? 'text-emerald-400' : 'text-red-400'
        }`}>
          <span>{trend.positive !== false ? '↑' : '↓'}</span>
          <span>{trend.value}%</span>
          <span className="text-slate-400">{trend.label}</span>
        </div>
      )}
      
      {description && (
        <p className="text-xs text-slate-500 mt-3">{description}</p>
      )}
    </motion.div>
  );
};

export default MetricCard;

