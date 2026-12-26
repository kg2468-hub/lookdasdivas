import { ArrowRight, ShieldCheck, WhatsappLogo, X } from '@phosphor-icons/react';
import type { ProductCategory } from '../../types/store';
import { CATEGORY_LABELS, STORE_CONFIG } from '../../data/catalog';
import { buildWhatsAppOrderUrl } from '../../core/security/sanitize';

interface MenuDrawerProps {
  isOpen: boolean;
  incidentCount: number;
  onClose: () => void;
  onSelectCategory: (category: ProductCategory) => void;
  onOpenDiagnostics: () => void;
}

const ORDERED_CATEGORIES: ProductCategory[] = [
  'todos',
  'vestidos',
  'alfaiataria',
  'saias',
  'bolsas',
  'calcados',
  'joias',
];

export function MenuDrawer({
  isOpen,
  incidentCount,
  onClose,
  onSelectCategory,
  onOpenDiagnostics,
}: MenuDrawerProps) {
  if (!isOpen) return null;

  const whatsappGeneralUrl = buildWhatsAppOrderUrl(
    STORE_CONFIG.whatsappPhone,
    `Olá, ${STORE_CONFIG.brandName}! Gostaria de tirar uma dúvida sobre uma peça da vitrine.`
  );

  return (
    <>
      <div className="backdrop" onClick={onClose} aria-hidden="true" />
      <aside
        className="drawer drawer--left"
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navegação"
      >
        <div className="drawer__header">
          <span className="drawer__title">{STORE_CONFIG.brandName}</span>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar menu">
            <X size={20} weight="light" />
          </button>
        </div>

        <div className="drawer__body">
          <p
            style={{
              fontSize: '0.72rem',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: 'var(--ink-muted)',
            }}
          >
            Departamentos
          </p>

          <nav className="drawer-nav-list" aria-label="Categorias de produtos">
            {ORDERED_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className="drawer-nav-item"
                onClick={() => {
                  onSelectCategory(category);
                  onClose();
                }}
              >
                <span>{CATEGORY_LABELS[category]}</span>
                <ArrowRight size={17} weight="light" aria-hidden="true" />
              </button>
            ))}
          </nav>

          <div
            style={{
              marginTop: 'auto',
              padding: '1.1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--bg-linen)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.6rem',
            }}
          >
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-primary)', fontWeight: 500 }}>
              Atendimento personalizado
            </p>
            <p style={{ fontSize: '0.79rem', color: 'var(--ink-secondary)' }}>
              Prefere escolher pelo WhatsApp? Copie o link da peça ou fale direto com nossa equipe.
            </p>
            <a
              href={whatsappGeneralUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--whatsapp btn--full"
              style={{ minHeight: '42px', fontSize: '0.76rem' }}
            >
              <WhatsappLogo size={18} weight="light" aria-hidden="true" />
              <span>Falar no WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="drawer__footer">
          <button
            type="button"
            className="btn btn--outline btn--full"
            style={{ minHeight: '40px', fontSize: '0.74rem' }}
            onClick={() => {
              onClose();
              onOpenDiagnostics();
            }}
          >
            <ShieldCheck size={16} weight="light" aria-hidden="true" />
            <span>
              Status dos módulos {incidentCount > 0 ? `(${incidentCount})` : '(normal)'}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
