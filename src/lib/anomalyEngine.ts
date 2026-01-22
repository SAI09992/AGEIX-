// Simulated Isolation Forest Anomaly Detection Engine
// In production, this would call the Python FastAPI backend

export interface EndpointEvent {
  pid: number;
  process_name: string;
  cpu: number;
  memory: number;
  timestamp: string;
}

export interface Alert {
  id: string;
  timestamp: string;
  process_name: string;
  pid: number;
  cpu: number;
  memory: number;
  anomaly_score: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  explanation: string;
}

// Baseline "normal" behavior (simulating learned patterns)
const BASELINE = {
  cpu: { mean: 15, std: 10 },
  memory: { mean: 200, std: 100 },
};

// High-risk processes that trigger deterministic fail-safes
const CRITICAL_PROCESSES = [
  'cryptominer.exe',
  'ransomware.exe',
  'backdoor_agent.exe',
  'unknown_binary.exe'
];

// Common process names for simulation
const PROCESS_NAMES = [
  'chrome.exe',
  'firefox.exe',
  'explorer.exe',
  'svchost.exe',
  'node.exe',
  'python.exe',
  'code.exe',
  'slack.exe',
  'spotify.exe',
  'powershell.exe',
  'cmd.exe',
  ...CRITICAL_PROCESSES
];

// Generate explanation based on metrics (XAI)
function generateExplanation(cpu: number, memory: number, anomalyScore: number, processName: string): string {
  const explanations: string[] = [];

  if (CRITICAL_PROCESSES.includes(processName.toLowerCase())) {
    explanations.push(`Critical process signature detected: ${processName}`);
  }
  if (cpu > BASELINE.cpu.mean + 3 * BASELINE.cpu.std) {
    explanations.push('Critical CPU spike detected');
  } else if (cpu > BASELINE.cpu.mean + 2 * BASELINE.cpu.std) {
    explanations.push('High CPU usage detected');
  }
  if (memory > BASELINE.memory.mean + 3 * BASELINE.memory.std) {
    explanations.push('Massive memory consumption spike');
  } else if (memory > BASELINE.memory.mean + 2 * BASELINE.memory.std) {
    explanations.push('Unusual memory consumption');
  }
  if (cpu < 1 && memory > 500) {
    explanations.push('Suspicious low CPU with high memory footprint (potential dormant payload)');
  }
  if (anomalyScore > 0.8) {
    explanations.push('Process behavior highly diverges from learned baseline');
  } else if (anomalyScore > 0.5) {
    explanations.push('Behavioral patterns deviate from normal baseline');
  }

  return explanations.length > 0 
    ? explanations.join('. ') + '.'
    : 'Minor behavioral deviation detected.';
}

// Calculate anomaly score using simplified Isolation Forest concept
// Real implementation would use sklearn's IsolationForest
function calculateAnomalyScore(cpu: number, memory: number, processName: string): number {
  // Deterministic fail-safe for critical processes
  if (CRITICAL_PROCESSES.includes(processName.toLowerCase())) {
    return 0.95; // Guaranteed high severity
  }

  // Z-score based anomaly detection (simplified)
  const cpuZScore = Math.abs(cpu - BASELINE.cpu.mean) / BASELINE.cpu.std;
  const memoryZScore = Math.abs(memory - BASELINE.memory.mean) / BASELINE.memory.std;
  
  // Combine scores and normalize to 0-1
  const combinedScore = (cpuZScore + memoryZScore) / 2;
  let normalizedScore = Math.min(1, combinedScore / 5);
  
  // Add some randomness to simulate real ML model variance
  const noise = (Math.random() - 0.5) * 0.1;
  return Math.max(0, Math.min(1, normalizedScore + noise));
}

// Determine severity based on anomaly score
function getSeverity(score: number): 'LOW' | 'MEDIUM' | 'HIGH' {
  if (score >= 0.8) return 'HIGH';
  if (score >= 0.5) return 'MEDIUM';
  return 'LOW';
}

// Process an endpoint event and return alert if anomalous
export function processEvent(event: EndpointEvent): Alert | null {
  const anomalyScore = calculateAnomalyScore(event.cpu, event.memory, event.process_name);
  
  // Only generate alerts for scores above threshold
  // Except for critical processes which always generate alerts
  if (anomalyScore < 0.3 && !CRITICAL_PROCESSES.includes(event.process_name.toLowerCase())) {
    return null;
  }

  const severity = getSeverity(anomalyScore);
  const explanation = generateExplanation(event.cpu, event.memory, anomalyScore, event.process_name);

  return {
    id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: event.timestamp,
    process_name: event.process_name,
    pid: event.pid,
    cpu: event.cpu,
    memory: event.memory,
    anomaly_score: Math.round(anomalyScore * 100) / 100,
    severity,
    explanation,
  };
}

// Generate a random endpoint event for simulation
export function generateRandomEvent(forceSeverity?: 'LOW' | 'MEDIUM' | 'HIGH'): EndpointEvent {
  let cpu: number;
  let memory: number;
  let processName: string;

  if (forceSeverity) {
    if (forceSeverity === 'HIGH') {
      cpu = 80 + Math.random() * 20;
      memory = 800 + Math.random() * 400;
      processName = CRITICAL_PROCESSES[Math.floor(Math.random() * CRITICAL_PROCESSES.length)];
    } else if (forceSeverity === 'MEDIUM') {
      cpu = 40 + Math.random() * 20;
      memory = 400 + Math.random() * 200;
      processName = PROCESS_NAMES[Math.floor(Math.random() * (PROCESS_NAMES.length - CRITICAL_PROCESSES.length))];
    } else {
      cpu = 25 + Math.random() * 10;
      memory = 250 + Math.random() * 100;
      processName = PROCESS_NAMES[Math.floor(Math.random() * (PROCESS_NAMES.length - CRITICAL_PROCESSES.length))];
    }
  } else {
    const isAnomalous = Math.random() < 0.3; // 30% chance of anomalous behavior
    
    if (isAnomalous) {
      // Generate anomalous metrics
      cpu = Math.random() < 0.5 
        ? Math.random() * 100 // High CPU
        : Math.random() * 5; // Suspiciously low
      memory = 300 + Math.random() * 700; // High memory
      processName = PROCESS_NAMES[Math.floor(Math.random() * PROCESS_NAMES.length)];
    } else {
      // Generate normal metrics
      cpu = BASELINE.cpu.mean + (Math.random() - 0.5) * BASELINE.cpu.std * 2;
      memory = BASELINE.memory.mean + (Math.random() - 0.5) * BASELINE.memory.std * 2;
      processName = PROCESS_NAMES.slice(0, 10)[Math.floor(Math.random() * 10)];
    }
  }

  return {
    pid: Math.floor(1000 + Math.random() * 9000),
    process_name: processName,
    cpu: Math.max(0, Math.round(cpu * 10) / 10),
    memory: Math.max(0, Math.round(memory)),
    timestamp: new Date().toISOString(),
  };
}

// Format timestamp for display
export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}
