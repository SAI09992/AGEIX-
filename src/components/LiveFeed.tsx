import { EndpointEvent, formatTimestamp } from '@/lib/anomalyEngine';
import { Activity, Terminal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface LiveFeedProps {
  events: EndpointEvent[];
}

export function LiveFeed({ events }: LiveFeedProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="rounded-xl border border-border glass overflow-hidden h-full"
    >
      <div className="px-4 py-3 border-b border-border bg-secondary/30 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold">Endpoint Stream</span>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <motion.div
            className="h-2 w-2 rounded-full bg-success"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <span className="text-xs text-muted-foreground font-mono">
            {events.length} events
          </span>
        </div>
      </div>
      
      <div className="h-64 overflow-y-auto p-3 space-y-1 font-mono text-xs relative">
        {/* Data stream effect */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute inset-0 data-stream opacity-30" />
        </div>
        
        {events.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-3">
            <Activity className="h-8 w-8 animate-pulse" />
            <span>Awaiting endpoint telemetry...</span>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {events.slice(-20).reverse().map((event, index) => (
              <motion.div
                key={`${event.timestamp}-${event.pid}-${index}`}
                layout
                initial={{ opacity: 0, x: -10, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                className={cn(
                  'px-3 py-2 rounded-lg flex items-center gap-4 relative overflow-hidden',
                  event.cpu > 50 
                    ? 'bg-destructive/10 border border-destructive/20' 
                    : 'bg-secondary/30'
                )}
              >
                <span className="text-muted-foreground w-16 shrink-0">
                  {formatTimestamp(event.timestamp)}
                </span>
                <span className="text-primary truncate w-28 shrink-0">
                  {event.process_name}
                </span>
                <span className="text-muted-foreground shrink-0">
                  #{event.pid}
                </span>
                <div className="flex items-center gap-4 ml-auto">
                  <span className={cn(
                    'shrink-0',
                    event.cpu > 50 ? 'text-destructive font-semibold' : 'text-muted-foreground'
                  )}>
                    CPU: {event.cpu.toFixed(1)}%
                  </span>
                  <span className={cn(
                    'shrink-0',
                    event.memory > 500 ? 'text-warning font-semibold' : 'text-muted-foreground'
                  )}>
                    MEM: {event.memory}MB
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  );
}
