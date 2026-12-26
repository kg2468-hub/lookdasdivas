import { Bug, CheckCircle, ShieldCheck, Trash, X } from '@phosphor-icons/react';
import type { IncidentReport } from '../../types/store';

interface QuarantinePanelProps {
  isOpen: boolean;
  reports: IncidentReport[];
  onClose: () => void;
  onClearReports: () => void;
  onSimulateQuarantine: () => void;
}

export function QuarantinePanel({
  isOpen,
  reports,
  onClose,
  onClearReports,
  onSimulateQuarantine,
}: QuarantinePanelProps) {
  if (!isOpen) return null;

  return (
    <>
      <div className="backdrop" onClick={onClose} aria-hidden="true" />
      <aside
        className="drawer drawer--right"
        role="dialog"
        aria-modal="true"
        aria-label="Monitor de quarentena e integridade dos módulos"
      >
        <div className="drawer__header">
          <span className="drawer__title">Integridade dos blocos</span>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar painel">
            <X size={20} weight="light" />
          </button>
        </div>

        <div className="drawer__body">
          <div
            style={{
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--bg-linen)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
            }}
          >
            <ShieldCheck size={22} weight="light" color="var(--status-success)" aria-hidden="true" />
            <p style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
              Cada seção do site roda em um bloco independente. Se houver erro em uma função, apenas
              ela entra em pausa de segurança e gera um relatório técnico, sem derrubar a vitrine.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h3 className="selector-group__label">Registro de incidentes ({reports.length})</h3>

            {reports.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                Todos os módulos operando normalmente. Nenhum incidente registrado.
              </p>
            ) : (
              reports.map((report) => (
                <article
                  key={report.id}
                  style={{
                    padding: '0.9rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-hairline)',
                    backgroundColor: 'var(--bg-canvas)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.3rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                    }}
                  >
                    <strong style={{ fontSize: '0.84rem' }}>{report.moduleName}</strong>
                    {report.recovered ? (
                      <span className="verified-badge" style={{ fontSize: '0.72rem' }}>
                        <CheckCircle size={12} weight="light" />
                        Restaurado
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.72rem', color: 'var(--status-warning)' }}>
                        Em quarentena
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                    {report.message}
                  </p>
                  <span style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>
                    {new Date(report.timestamp).toLocaleString('pt-BR')}
                  </span>
                </article>
              ))
            )}
          </div>
        </div>

        <div className="drawer__footer">
          <button
            type="button"
            className="btn btn--outline btn--full"
            onClick={() => {
              onClose();
              onSimulateQuarantine();
            }}
          >
            <Bug size={16} weight="light" aria-hidden="true" />
            <span>Simular falha isolada (teste)</span>
          </button>

          {reports.length > 0 && (
            <button
              type="button"
              className="btn btn--outline btn--full"
              onClick={onClearReports}
              style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}
            >
              <Trash size={15} weight="light" aria-hidden="true" />
              <span>Limpar relatórios</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
