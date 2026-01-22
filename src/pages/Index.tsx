import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { MetricsCard } from '@/components/MetricsCard';
import { AlertsTable } from '@/components/AlertsTable';
import { LiveFeed } from '@/components/LiveFeed';
import { ControlPanel } from '@/components/ControlPanel';
import { ThreatRadar } from '@/components/ThreatRadar';
import {
  Alert,
  EndpointEvent,
  generateRandomEvent,
  processEvent
} from '@/lib/anomalyEngine';
import { Shield, AlertTriangle, Activity, Cpu, Brain, Network } from 'lucide-react';

const Index = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [events, setEvents] = useState<EndpointEvent[]>([]);
  const [isScanning, setIsScanning] = useState(true);
  const [totalProcessed, setTotalProcessed] = useState(0);
  const [quarantinedAlertIds, setQuarantinedAlertIds] = useState<Set<string>>(new Set());

  const processIncomingEvent = useCallback(() => {
    const event = generateRandomEvent();
    setEvents(prev => [...prev.slice(-49), event]);
    setTotalProcessed(prev => prev + 1);

    const alert = processEvent(event);
    if (alert) {
      setAlerts(prev => [alert, ...prev].slice(0, 100));
    }
  }, []);

  const runSimulation = useCallback((distribution: { LOW: number; MEDIUM: number; HIGH: number }) => {
    const batch: EndpointEvent[] = [];

    // Generate events for each severity
    (Object.entries(distribution) as [keyof typeof distribution, number][]).forEach(([severity, count]) => {
      for (let i = 0; i < count; i++) {
        batch.push(generateRandomEvent(severity));
      }
    });

    // Shuffle batch
    const shuffled = batch.sort(() => Math.random() - 0.5);

    // Process batch with slight delays to feel real
    shuffled.forEach((event, index) => {
      setTimeout(() => {
        setEvents(prev => [...prev.slice(-49), event]);
        setTotalProcessed(prev => prev + 1);

        const alert = processEvent(event);
        if (alert) {
          setAlerts(prev => [alert, ...prev].slice(0, 100));
        }
      }, index * 150);
    });
  }, []);

  const simulateAttack = useCallback(() => {
    const maliciousProcesses = [
      { name: 'cryptominer.exe', cpu: 95, memory: 800 },
      { name: 'backdoor_agent.exe', cpu: 2, memory: 950 },
      { name: 'unknown_binary.exe', cpu: 88, memory: 650 },
      { name: 'ransomware.exe', cpu: 75, memory: 720 },
    ];

    maliciousProcesses.forEach((proc, index) => {
      setTimeout(() => {
        const event: EndpointEvent = {
          pid: Math.floor(1000 + Math.random() * 9000),
          process_name: proc.name,
          cpu: proc.cpu + Math.random() * 5,
          memory: proc.memory + Math.floor(Math.random() * 50),
          timestamp: new Date().toISOString(),
        };

        setEvents(prev => [...prev.slice(-49), event]);
        setTotalProcessed(prev => prev + 1);

        const alert = processEvent(event);
        if (alert) {
          setAlerts(prev => [alert, ...prev].slice(0, 100));
        }
      }, index * 300);
    });
  }, []);

  const handleQuarantine = (id: string) => {
    setQuarantinedAlertIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDeleteAlert = (id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
    setQuarantinedAlertIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  useEffect(() => {
    if (!isScanning) return;
    const interval = setInterval(processIncomingEvent, 1500);
    return () => clearInterval(interval);
  }, [isScanning, processIncomingEvent]);

  const highAlerts = alerts.filter(a => a.severity === 'HIGH').length;
  const mediumAlerts = alerts.filter(a => a.severity === 'MEDIUM').length;
  const maxScore = alerts.length > 0
    ? Math.max(...alerts.map(a => a.anomaly_score))
    : 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Animated background grid */}
      <div className="fixed inset-0 cyber-grid pointer-events-none" />

      {/* Gradient orbs */}
      <div className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[400px] h-[400px] bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      <Header isScanning={isScanning} alertCount={alerts.length} highAlertCount={highAlerts} />

      <main className="relative container mx-auto px-6 py-8">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-10"
        >
          <div>
            <h2 className="text-2xl font-bold tracking-tight mb-1">
              Threat Detection Dashboard
            </h2>
            <p className="text-sm text-muted-foreground font-mono flex items-center gap-2">
              <Brain className="h-4 w-4 text-primary" />
              Real-time behavioral analysis powered by Isolation Forest ML
            </p>
          </div>
          <ControlPanel
            isScanning={isScanning}
            onToggleScanning={() => setIsScanning(!isScanning)}
            onClearAlerts={() => {
              setAlerts([]);
              setQuarantinedAlertIds(new Set());
            }}
            onSimulateAttack={simulateAttack}
            onRunSimulation={runSimulation}
          />
        </motion.div>

        {/* Main Grid */}
        <div className="grid grid-cols-12 gap-6 mb-8">
          {/* Metrics Cards */}
          <div className="col-span-12 lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricsCard
              title="Critical Threats"
              value={highAlerts}
              subtitle="Require immediate action"
              icon={AlertTriangle}
              variant={highAlerts > 0 ? 'danger' : 'default'}
              delay={0}
            />
            <MetricsCard
              title="Warnings"
              value={mediumAlerts}
              subtitle="Suspicious patterns"
              icon={Shield}
              variant={mediumAlerts > 0 ? 'warning' : 'default'}
              delay={0.1}
            />
            <MetricsCard
              title="Events Analyzed"
              value={totalProcessed}
              subtitle="Endpoint telemetry"
              icon={Activity}
              variant="default"
              delay={0.2}
            />
            <MetricsCard
              title="Detection Rate"
              value={totalProcessed > 0 ? (alerts.length / totalProcessed) * 100 : 0}
              suffix="%"
              decimals={1}
              subtitle="Anomaly ratio"
              icon={Cpu}
              variant="success"
              delay={0.3}
            />
          </div>

          {/* Threat Radar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="col-span-12 lg:col-span-4 rounded-xl border border-border glass p-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <Network className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold uppercase tracking-wider">Threat Radar</h3>
            </div>
            <ThreatRadar alerts={alerts} maxScore={maxScore} />
          </motion.div>
        </div>

        {/* Live Feed */}
        <div className="grid grid-cols-12 gap-6 mb-8">
          <div className="col-span-12">
            <LiveFeed events={events} />
          </div>
        </div>

        {/* Alerts Table */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-semibold">Security Alerts</h3>
              {highAlerts > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="px-2 py-1 rounded text-xs font-bold bg-destructive/20 text-destructive border border-destructive/30"
                >
                  {highAlerts} CRITICAL
                </motion.span>
              )}
            </div>
            <span className="text-sm text-muted-foreground font-mono">
              {alerts.length} total alerts
            </span>
          </div>
          <AlertsTable
            alerts={alerts}
            quarantinedAlertIds={quarantinedAlertIds}
            onQuarantine={handleQuarantine}
            onDeleteAlert={handleDeleteAlert}
          />
        </motion.div>

        {/* Footer */}
        <footer className="text-center py-8 border-t border-border/50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center gap-2 text-xs text-muted-foreground font-mono"
          >
            <Shield className="h-4 w-4 text-primary" />
            <span>AegisX v1.0.0</span>
            <span className="text-border">•</span>
            <span>AI-Powered Zero-Day Threat Detection</span>
            <span className="text-border">•</span>
            <span className="text-primary">Isolation Forest ML Engine</span>
          </motion.div>
        </footer>
      </main>
    </div>
  );
};

export default Index;
