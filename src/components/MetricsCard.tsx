import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { AnimatedCounter } from './AnimatedCounter';

interface MetricsCardProps {
  title: string;
  value: number;
  suffix?: string;
  decimals?: number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'default' | 'danger' | 'warning' | 'success';
  delay?: number;
}

export function MetricsCard({ 
  title, 
  value, 
  suffix = '',
  decimals = 0,
  subtitle, 
  icon: Icon, 
  variant = 'default',
  delay = 0 
}: MetricsCardProps) {
  const variantStyles = {
    default: {
      icon: 'text-primary',
      glow: 'bg-primary/20',
      border: 'border-primary/20 hover:border-primary/40',
      value: 'text-primary',
    },
    danger: {
      icon: 'text-destructive',
      glow: 'bg-destructive/20',
      border: 'border-destructive/30 hover:border-destructive/50',
      value: 'text-destructive',
    },
    warning: {
      icon: 'text-warning',
      glow: 'bg-warning/20',
      border: 'border-warning/20 hover:border-warning/40',
      value: 'text-warning',
    },
    success: {
      icon: 'text-success',
      glow: 'bg-success/20',
      border: 'border-success/20 hover:border-success/40',
      value: 'text-success',
    },
  };

  const styles = variantStyles[variant];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
      className={cn(
        'relative overflow-hidden rounded-xl border glass transition-all cursor-default group',
        styles.border
      )}
    >
      {/* Background glow */}
      <motion.div 
        className={cn(
          'absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity',
          styles.glow
        )}
      />
      
      {/* Scan line effect */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute w-full h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent"
          initial={{ top: '-10%' }}
          animate={{ top: '110%' }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />
      </div>
      
      <div className="relative p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
              {title}
            </p>
            <div className="flex items-baseline gap-1">
              <AnimatedCounter
                value={value}
                decimals={decimals}
                suffix={suffix}
                className={cn('text-4xl font-bold font-mono', styles.value)}
              />
            </div>
            {subtitle && (
              <p className="text-xs text-muted-foreground font-mono">
                {subtitle}
              </p>
            )}
          </div>
          <motion.div
            className={cn('p-3 rounded-xl glass', styles.icon)}
            whileHover={{ rotate: 10 }}
          >
            <Icon className="h-6 w-6" />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
