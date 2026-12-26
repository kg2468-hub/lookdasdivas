import type { IncidentReport } from '../../types/store';
import { sanitizePlainText } from '../security/sanitize';

const STORAGE_KEY = 'lookdasdivas_quarantine_reports_v1';
const MAX_REPORTS = 30;

type Listener = (reports: IncidentReport[]) => void;

const listeners = new Set<Listener>();

function loadStoredReports(): IncidentReport[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_REPORTS) : [];
  } catch {
    return [];
  }
}

let reportsCache: IncidentReport[] = loadStoredReports();

function persistAndNotify(): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reportsCache));
  } catch {
    // Ignore storage quota errors without disrupting the storefront
  }
  const snapshot = [...reportsCache];
  listeners.forEach((fn) => fn(snapshot));
}

export function reportModuleIncident(moduleName: string, error: unknown): IncidentReport {
  const rawMessage = error instanceof Error ? error.message : String(error ?? 'Erro inesperado');
  const incident: IncidentReport = {
    id: `inc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    moduleName: sanitizePlainText(moduleName, 60) || 'Bloco Desconhecido',
    message: sanitizePlainText(rawMessage, 220) || 'Falha isolada no módulo.',
    timestamp: new Date().toISOString(),
    recovered: false,
  };

  reportsCache = [incident, ...reportsCache].slice(0, MAX_REPORTS);
  persistAndNotify();

  // Integration point for future backend telemetry endpoint (e.g. POST /api/telemetry/incidents)
  if (import.meta.env.DEV) {
    console.warn(`[Quarentena] Módulo "${incident.moduleName}" isolado:`, error);
  }

  return incident;
}

export function markIncidentRecovered(id: string): void {
  reportsCache = reportsCache.map((r) => (r.id === id ? { ...r, recovered: true } : r));
  persistAndNotify();
}

export function clearIncidentReports(): void {
  reportsCache = [];
  persistAndNotify();
}

export function getIncidentReports(): IncidentReport[] {
  return [...reportsCache];
}

export function subscribeIncidentReports(listener: Listener): () => void {
  listeners.add(listener);
  listener([...reportsCache]);
  return () => {
    listeners.delete(listener);
  };
}
