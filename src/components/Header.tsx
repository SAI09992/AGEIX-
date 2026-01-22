import { Shield, Activity, Wifi, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { AnimatedCounter } from './AnimatedCounter';

interface HeaderProps {
  isScanning: boolean;
  alertCount: number;
  highAlertCount: number;
}

export function Header({ isScanning, alertCount, highAlertCount }: HeaderProps) {
  return (
    <header className="relative border-b border-border/50 glass-strong">
      {/* Animated top border */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo & Title */}
          <motion.div 
            className="flex items-center gap-4"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="relative">
              <motion.div
                animate={{ 
                  rotate: [0, 5, -5, 0],
                  scale: [1, 1.05, 1]
                }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Shield className="h-12 w-12 text-primary" />
              </motion.div>
              <div className="absolute inset-0 blur-xl bg-primary/40 animate-pulse-glow" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                <span className="gradient-text text-glow">Aegis</span>
                <span className="text-foreground">X</span>
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <Zap className="h-3 w-3 text-primary" />
                <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest">
                  AI-Powered Zero-Day Detection
                </p>
              </div>
            </div>
          </motion.div>

          {/* Status Indicators */}
          <motion.div 
            className="flex items-center gap-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {/* Scanning Status */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass">
              <motion.div 
                className={`h-2 w-2 rounded-full ${isScanning ? 'bg-success' : 'bg-muted'}`}
                animate={isScanning ? { scale: [1, 1.2, 1] } : {}}
                transition={{ duration: 1, repeat: Infinity }}
              />
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                {isScanning ? 'Active Scan' : 'Paused'}
              </span>
            </div>

            {/* Connection Status */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass">
              <Wifi className="h-3.5 w-3.5 text-success" />
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                Connected
              </span>
            </div>

            {/* Alert Counter */}
            <motion.div 
              className="flex items-center gap-3 px-4 py-2 rounded-lg border-gradient"
              animate={highAlertCount > 0 ? { 
                boxShadow: ['0 0 20px hsl(var(--destructive) / 0.3)', '0 0 40px hsl(var(--destructive) / 0.1)', '0 0 20px hsl(var(--destructive) / 0.3)']
              } : {}}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Activity className="h-4 w-4 text-primary" />
              <div className="flex items-baseline gap-1">
                <AnimatedCounter 
                  value={alertCount} 
                  className="text-lg font-mono font-bold text-primary text-glow-sm"
                />
                <span className="text-xs text-muted-foreground font-mono">ALERTS</span>
              </div>
              {highAlertCount > 0 && (
                <motion.span 
                  className="px-2 py-0.5 rounded text-xs font-bold bg-destructive/20 text-destructive"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                >
                  {highAlertCount} CRITICAL
                </motion.span>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </header>
  );
}
