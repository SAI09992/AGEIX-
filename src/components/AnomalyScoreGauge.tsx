import { cn } from '@/lib/utils';

interface AnomalyScoreGaugeProps {
  score: number;
  label: string;
}

export function AnomalyScoreGauge({ score, label }: AnomalyScoreGaugeProps) {
  const percentage = score * 100;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getColor = () => {
    if (score >= 0.8) return 'text-destructive';
    if (score >= 0.5) return 'text-warning';
    return 'text-success';
  };

  const getGlow = () => {
    if (score >= 0.8) return 'drop-shadow-[0_0_10px_hsl(var(--destructive))]';
    if (score >= 0.5) return 'drop-shadow-[0_0_10px_hsl(var(--warning))]';
    return 'drop-shadow-[0_0_10px_hsl(var(--success))]';
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-secondary"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={cn('transition-all duration-500', getColor(), getGlow())}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn('text-xl font-bold font-mono', getColor())}>
            {score.toFixed(2)}
          </span>
        </div>
      </div>
      <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}
