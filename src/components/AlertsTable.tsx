import { useState, useMemo } from 'react';
import { Alert, formatTimestamp } from '@/lib/anomalyEngine';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  AlertTriangle,
  Info,
  AlertCircle,
  ChevronRight,
  ShieldAlert,
  Trash2,
  ArrowUpDown,
  Filter,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AlertsTableProps {
  alerts: Alert[];
  quarantinedAlertIds: Set<string>;
  onQuarantine: (id: string) => void;
  onDeleteAlert: (id: string) => void;
}

type SortField = 'timestamp' | 'process_name' | 'cpu' | 'memory' | 'anomaly_score' | 'severity';
type SortOrder = 'asc' | 'desc';

export function AlertsTable({
  alerts,
  quarantinedAlertIds,
  onQuarantine,
  onDeleteAlert
}: AlertsTableProps) {
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [severityFilter, setSeverityFilter] = useState<Alert['severity'] | 'ALL'>('ALL');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const filteredAndSortedAlerts = useMemo(() => {
    let result = [...alerts];

    // Filter
    if (severityFilter !== 'ALL') {
      result = result.filter(a => a.severity === severityFilter);
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'timestamp':
          comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
          break;
        case 'process_name':
          comparison = a.process_name.localeCompare(b.process_name);
          break;
        case 'cpu':
          comparison = a.cpu - b.cpu;
          break;
        case 'memory':
          comparison = a.memory - b.memory;
          break;
        case 'anomaly_score':
          comparison = a.anomaly_score - b.anomaly_score;
          break;
        case 'severity':
          const severityMap = { LOW: 0, MEDIUM: 1, HIGH: 2 };
          comparison = severityMap[a.severity] - severityMap[b.severity];
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [alerts, sortField, sortOrder, severityFilter]);

  const getSeverityIcon = (severity: Alert['severity']) => {
    switch (severity) {
      case 'HIGH':
        return <AlertTriangle className="h-4 w-4" />;
      case 'MEDIUM':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  const getSeverityBadge = (severity: Alert['severity']) => {
    const variants = {
      HIGH: 'high',
      MEDIUM: 'medium',
      LOW: 'low',
    } as const;
    return variants[severity];
  };

  if (alerts.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="rounded-xl border border-border glass p-16 text-center"
      >
        <motion.div
          className="mx-auto w-20 h-20 rounded-2xl glass flex items-center justify-center mb-6"
          animate={{
            boxShadow: ['0 0 20px hsl(var(--primary) / 0.2)', '0 0 40px hsl(var(--primary) / 0.1)', '0 0 20px hsl(var(--primary) / 0.2)']
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          >
            <Info className="h-10 w-10 text-primary" />
          </motion.div>
        </motion.div>
        <p className="text-xl font-semibold text-foreground mb-2">No Threats Detected</p>
        <p className="text-sm text-muted-foreground font-mono">
          System actively monitoring for anomalous behavior patterns...
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 px-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2 h-8 border-border bg-secondary/20">
              <Filter className="h-3.5 w-3.5" />
              Severity: {severityFilter === 'ALL' ? 'All' : severityFilter}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-40 glass border-border">
            <DropdownMenuItem onClick={() => setSeverityFilter('ALL')}>All Severities</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSeverityFilter('HIGH')} className="text-destructive font-bold">HIGH Only</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSeverityFilter('MEDIUM')} className="text-warning font-bold">MEDIUM Only</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSeverityFilter('LOW')} className="text-success font-bold">LOW Only</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
          Showing {filteredAndSortedAlerts.length} of {alerts.length} alerts
        </span>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="rounded-xl border border-border glass overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th
                  className="px-4 py-4 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-widest cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => handleSort('timestamp')}
                >
                  <div className="flex items-center gap-2">
                    Timestamp
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th
                  className="px-4 py-4 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-widest cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => handleSort('process_name')}
                >
                  <div className="flex items-center gap-2">
                    Process
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="px-4 py-4 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  PID
                </th>
                <th
                  className="px-4 py-4 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-widest cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => handleSort('cpu')}
                >
                  <div className="flex items-center gap-2">
                    CPU
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th
                  className="px-4 py-4 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-widest cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => handleSort('memory')}
                >
                  <div className="flex items-center gap-2">
                    Memory
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th
                  className="px-4 py-4 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-widest cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => handleSort('anomaly_score')}
                >
                  <div className="flex items-center gap-2">
                    Score
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th
                  className="px-4 py-4 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-widest cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => handleSort('severity')}
                >
                  <div className="flex items-center gap-2">
                    Severity
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="px-4 py-4 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  Analysis
                </th>
                <th className="px-4 py-4 text-right pr-6 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout" initial={false}>
                {filteredAndSortedAlerts.map((alert, index) => {
                  const isQuarantined = quarantinedAlertIds.has(alert.id);

                  return (
                    <motion.tr
                      key={alert.id}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3, delay: Math.min(index * 0.02, 0.5) }}
                      className={cn(
                        'border-b border-border/50 transition-all hover:bg-secondary/20 group',
                        alert.severity === 'HIGH' && 'bg-destructive/5 hover:bg-destructive/10',
                        isQuarantined && 'opacity-60 bg-primary/10 hover:bg-primary/20 grayscale-[0.5]'
                      )}
                    >
                      <td className="px-4 py-4 text-sm font-mono text-muted-foreground whitespace-nowrap">
                        {formatTimestamp(alert.timestamp)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          {alert.severity === 'HIGH' && !isQuarantined && (
                            <motion.span
                              className="w-2 h-2 rounded-full bg-destructive"
                              animate={{ scale: [1, 1.5, 1] }}
                              transition={{ duration: 1, repeat: Infinity }}
                            />
                          )}
                          <span className={cn(
                            'text-sm font-mono font-bold',
                            isQuarantined ? 'text-primary' :
                              alert.severity === 'HIGH' ? 'text-destructive' : 'text-foreground'
                          )}>
                            {alert.process_name}
                            {isQuarantined && <span className="ml-2 text-[10px] uppercase">[QUARANTINED]</span>}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm font-mono text-muted-foreground">
                        {alert.pid}
                      </td>
                      <td className="px-4 py-4">
                        <span className={cn(
                          'text-sm font-mono font-semibold',
                          isQuarantined ? 'text-muted-foreground' :
                            alert.cpu > 50 ? 'text-destructive' : alert.cpu > 30 ? 'text-warning' : 'text-muted-foreground'
                        )}>
                          {alert.cpu.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={cn(
                          'text-sm font-mono font-semibold',
                          isQuarantined ? 'text-muted-foreground' :
                            alert.memory > 500 ? 'text-destructive' : alert.memory > 300 ? 'text-warning' : 'text-muted-foreground'
                        )}>
                          {alert.memory} MB
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-16 h-1.5 rounded-full bg-secondary overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${alert.anomaly_score * 100}%` }}
                              transition={{ duration: 0.5 }}
                              className={cn(
                                'h-full rounded-full',
                                isQuarantined ? 'bg-primary' :
                                  alert.anomaly_score >= 0.8 ? 'bg-destructive' :
                                    alert.anomaly_score >= 0.5 ? 'bg-warning' : 'bg-success'
                              )}
                            />
                          </div>
                          <span className="text-sm font-mono font-bold text-foreground">
                            {alert.anomaly_score.toFixed(2)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant={isQuarantined ? 'default' : getSeverityBadge(alert.severity)} className="flex items-center gap-1.5 w-fit h-6 px-3">
                          {isQuarantined ? <ShieldAlert className="h-3 w-3" /> : getSeverityIcon(alert.severity)}
                          <span className="text-[10px] font-bold">{isQuarantined ? 'QUARANTINED' : alert.severity}</span>
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-xs text-muted-foreground max-w-[150px] truncate" title={alert.explanation}>
                        {alert.explanation}
                      </td>
                      <td className="px-4 py-4 text-right pr-6">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="outline"
                            size="sm"
                            className={cn(
                              "h-8 gap-2 border-border transition-all",
                              isQuarantined
                                ? "bg-primary/20 text-primary border-primary/50 hover:bg-primary/30"
                                : "hover:bg-primary/10 hover:text-primary hover:border-primary/50"
                            )}
                            onClick={() => onQuarantine(alert.id)}
                            title={isQuarantined ? "Restore process" : "Quarantine process"}
                          >
                            {isQuarantined ? <CheckCircle2 className="h-3.5 w-3.5" /> : <ShieldAlert className="h-3.5 w-3.5" />}
                            <span className="text-[10px] font-bold">{isQuarantined ? 'RESTORE' : 'QUARANTINE'}</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            onClick={() => onDeleteAlert(alert.id)}
                            title="Dismiss alert"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
