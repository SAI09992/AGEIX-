import { motion } from 'framer-motion';
import { Alert } from '@/lib/anomalyEngine';

interface ThreatRadarProps {
  alerts: Alert[];
  maxScore: number;
}

export function ThreatRadar({ alerts, maxScore }: ThreatRadarProps) {
  const highAlerts = alerts.filter(a => a.severity === 'HIGH').slice(0, 5);
  const threatLevel = maxScore >= 0.8 ? 'CRITICAL' : maxScore >= 0.5 ? 'ELEVATED' : 'NORMAL';
  
  const threatColors = {
    CRITICAL: 'text-destructive',
    ELEVATED: 'text-warning',
    NORMAL: 'text-success',
  };

  return (
    <div className="relative flex items-center justify-center">
      {/* Outer glow */}
      <div className="absolute inset-0 rounded-full bg-primary/5 blur-3xl" />
      
      {/* Radar container */}
      <div className="relative w-64 h-64">
        {/* Concentric circles */}
        {[1, 0.75, 0.5, 0.25].map((scale, i) => (
          <motion.div
            key={i}
            className="absolute inset-0 rounded-full border border-primary/20"
            style={{
              transform: `scale(${scale})`,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.1 }}
          />
        ))}

        {/* Radar sweep */}
        <motion.div
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        >
          <div 
            className="absolute top-1/2 left-1/2 w-1/2 h-0.5 origin-left"
            style={{
              background: 'linear-gradient(90deg, hsl(var(--primary)), transparent)',
            }}
          />
          <div 
            className="absolute top-1/2 left-1/2 w-1/2 h-24 origin-left -translate-y-12"
            style={{
              background: 'conic-gradient(from -90deg at 0% 50%, hsl(var(--primary) / 0.3), transparent 30deg)',
            }}
          />
        </motion.div>

        {/* Center hub */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div 
            className="w-20 h-20 rounded-full glass flex flex-col items-center justify-center"
            animate={{ 
              boxShadow: maxScore >= 0.8 
                ? ['0 0 20px hsl(var(--destructive) / 0.5)', '0 0 40px hsl(var(--destructive) / 0.3)', '0 0 20px hsl(var(--destructive) / 0.5)']
                : ['0 0 20px hsl(var(--primary) / 0.3)', '0 0 30px hsl(var(--primary) / 0.2)', '0 0 20px hsl(var(--primary) / 0.3)']
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className={`text-xs font-bold ${threatColors[threatLevel]}`}>
              {threatLevel}
            </span>
            <span className="text-lg font-mono font-bold text-foreground">
              {(maxScore * 100).toFixed(0)}
            </span>
          </motion.div>
        </div>

        {/* Threat dots */}
        {highAlerts.map((alert, i) => {
          const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
          const radius = 80 + (1 - alert.anomaly_score) * 40;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          
          return (
            <motion.div
              key={alert.id}
              className="absolute w-3 h-3 rounded-full bg-destructive threat-pulse"
              style={{
                left: `calc(50% + ${x}px - 6px)`,
                top: `calc(50% + ${y}px - 6px)`,
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.1 }}
            />
          );
        })}

        {/* Grid lines */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 256 256">
          <line x1="128" y1="0" x2="128" y2="256" stroke="hsl(var(--primary) / 0.1)" strokeWidth="1" />
          <line x1="0" y1="128" x2="256" y2="128" stroke="hsl(var(--primary) / 0.1)" strokeWidth="1" />
          <line x1="38" y1="38" x2="218" y2="218" stroke="hsl(var(--primary) / 0.05)" strokeWidth="1" />
          <line x1="218" y1="38" x2="38" y2="218" stroke="hsl(var(--primary) / 0.05)" strokeWidth="1" />
        </svg>
      </div>
    </div>
  );
}
