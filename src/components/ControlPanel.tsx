import { useState } from 'react';
import { Play, Pause, Trash2, Crosshair, Settings2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ControlPanelProps {
  isScanning: boolean;
  onToggleScanning: () => void;
  onClearAlerts: () => void;
  onSimulateAttack: () => void;
  onRunSimulation: (distribution: { LOW: number; MEDIUM: number; HIGH: number }) => void;
}

export function ControlPanel({
  isScanning,
  onToggleScanning,
  onClearAlerts,
  onSimulateAttack,
  onRunSimulation
}: ControlPanelProps) {
  const [showSimulator, setShowSimulator] = useState(false);
  const [distribution, setDistribution] = useState({ LOW: 7, MEDIUM: 4, HIGH: 4 });

  const handleRunSimulation = () => {
    onRunSimulation(distribution);
    setShowSimulator(false);
  };

  return (
    <div className="flex flex-col items-end gap-3">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex items-center gap-3"
      >
        <Button
          onClick={onToggleScanning}
          size="lg"
          className={`gap-2 font-semibold transition-all ${isScanning
              ? 'bg-destructive hover:bg-destructive/90 glow-danger'
              : 'bg-primary hover:bg-primary/90 glow-primary'
            }`}
        >
          {isScanning ? (
            <>
              <Pause className="h-4 w-4" />
              Stop Scan
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Start Scan
            </>
          )}
        </Button>

        <Button
          onClick={() => setShowSimulator(!showSimulator)}
          size="lg"
          variant="outline"
          className={`gap-2 border-primary/50 text-primary hover:bg-primary/10 font-semibold ${showSimulator ? 'bg-primary/10 border-primary' : ''}`}
        >
          <Settings2 className="h-4 w-4" />
          Simulator
        </Button>

        <Button
          onClick={onSimulateAttack}
          size="lg"
          variant="outline"
          className="gap-2 border-warning/50 text-warning hover:bg-warning/10 hover:text-warning hover:border-warning font-semibold"
        >
          <Crosshair className="h-4 w-4" />
          Quick Inject
        </Button>

        <Button
          onClick={onClearAlerts}
          size="lg"
          variant="ghost"
          className="gap-2 text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
          Clear
        </Button>
      </motion.div>

      <AnimatePresence>
        {showSimulator && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            className="w-full max-w-md bg-secondary/30 border border-border rounded-xl p-4 glass overflow-hidden"
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                <Zap className="h-4 w-4 text-warning" />
                Event Simulator Settings
              </h4>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="space-y-2">
                <Label htmlFor="low-count" className="text-[10px] uppercase text-muted-foreground">Low Severity</Label>
                <Input
                  id="low-count"
                  type="number"
                  value={distribution.LOW}
                  onChange={(e) => setDistribution(prev => ({ ...prev, LOW: parseInt(e.target.value) || 0 }))}
                  className="bg-background/50 h-8 font-mono text-xs"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="med-count" className="text-[10px] uppercase text-muted-foreground">Medium Severity</Label>
                <Input
                  id="med-count"
                  type="number"
                  value={distribution.MEDIUM}
                  onChange={(e) => setDistribution(prev => ({ ...prev, MEDIUM: parseInt(e.target.value) || 0 }))}
                  className="bg-background/50 h-8 font-mono text-xs"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="high-count" className="text-[10px] uppercase text-muted-foreground">High Severity</Label>
                <Input
                  id="high-count"
                  type="number"
                  value={distribution.HIGH}
                  onChange={(e) => setDistribution(prev => ({ ...prev, HIGH: parseInt(e.target.value) || 0 }))}
                  className="bg-background/50 h-8 font-mono text-xs"
                />
              </div>
            </div>

            <Button
              onClick={handleRunSimulation}
              className="w-full gap-2 bg-warning hover:bg-warning/90 text-warning-foreground font-bold"
            >
              <Play className="h-4 w-4 fill-current" />
              RUN BATCH SIMULATION
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
