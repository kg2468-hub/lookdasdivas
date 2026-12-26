import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ArrowClockwise, ShieldWarning } from '@phosphor-icons/react';
import { markIncidentRecovered, reportModuleIncident } from './errorTelemetry';

interface ModuleBoundaryProps {
  moduleName: string;
  children: ReactNode;
  fallbackMessage?: string;
  compact?: boolean;
  onIncident?: (moduleName: string) => void;
}

interface ModuleBoundaryState {
  hasError: boolean;
  incidentId: string | null;
}

/**
 * Isola qualquer falha em um bloco específico da interface ("quarentena"),
 * preservando o restante da vitrine e registrando o evento para diagnóstico.
 */
export class ModuleBoundary extends Component<ModuleBoundaryProps, ModuleBoundaryState> {
  public state: ModuleBoundaryState = {
    hasError: false,
    incidentId: null,
  };

  public static getDerivedStateFromError(): Partial<ModuleBoundaryState> {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, _errorInfo: ErrorInfo): void {
    const incident = reportModuleIncident(this.props.moduleName, error);
    this.setState({ incidentId: incident.id });
    this.props.onIncident?.(this.props.moduleName);
  }

  private handleRetry = (): void => {
    if (this.state.incidentId) {
      markIncidentRecovered(this.state.incidentId);
    }
    this.setState({ hasError: false, incidentId: null });
  };

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { moduleName, fallbackMessage, compact } = this.props;

    return (
      <section
        role="status"
        aria-live="polite"
        className={`quarantine-fallback ${compact ? 'quarantine-fallback--compact' : ''}`}
      >
        <div className="quarantine-fallback__icon" aria-hidden="true">
          <ShieldWarning size={compact ? 22 : 28} weight="light" />
        </div>
        <div className="quarantine-fallback__body">
          <p className="quarantine-fallback__eyebrow">Seção em manutenção temporária</p>
          <p className="quarantine-fallback__title">
            {fallbackMessage ??
              `O bloco "${moduleName}" foi colocado em pausa de segurança. O restante da loja continua funcionando normalmente.`}
          </p>
        </div>
        <button
          type="button"
          className="quarantine-fallback__retry"
          onClick={this.handleRetry}
        >
          <ArrowClockwise size={15} weight="light" aria-hidden="true" />
          <span>Tentar novamente</span>
        </button>
      </section>
    );
  }
}
