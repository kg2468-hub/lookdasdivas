import { InstagramLogo, MapPin, ShieldCheck, WhatsappLogo } from '@phosphor-icons/react';
import type { ProductCategory } from '../types/store';
import { CATEGORY_LABELS, STORE_CONFIG } from '../data/catalog';
import { buildWhatsAppOrderUrl } from '../core/security/sanitize';

interface FooterProps {
  onSelectCategory: (category: ProductCategory) => void;
  onOpenDiagnostics: () => void;
}

export function Footer({ onSelectCategory, onOpenDiagnostics }: FooterProps) {
  const whatsappUrl = buildWhatsAppOrderUrl(
    STORE_CONFIG.whatsappPhone,
    `Olá, ${STORE_CONFIG.brandName}! Gostaria de atendimento.`
  );

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="footer-brand">{STORE_CONFIG.brandName}</p>
            <p
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.84rem',
                color: '#c4b8ac',
              }}
            >
              <MapPin size={15} weight="light" aria-hidden="true" />
              <span>{STORE_CONFIG.cityBase}</span>
            </p>
            <p style={{ fontSize: '0.76rem', color: '#9c9085', marginTop: '0.25rem' }}>
              {STORE_CONFIG.addressNote}
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Categorias</h3>
            <ul className="footer-links">
              {(['vestidos', 'alfaiataria', 'saias', 'bolsas', 'calcados', 'joias'] as const).map(
                (cat) => (
                  <li key={cat}>
                    <button type="button" onClick={() => onSelectCategory(cat)}>
                      {CATEGORY_LABELS[cat]}
                    </button>
                  </li>
                )
              )}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Contato</h3>
            <ul className="footer-links">
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
                >
                  <WhatsappLogo size={16} weight="light" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </li>
              <li>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <InstagramLogo size={16} weight="light" aria-hidden="true" />
                  <span>{STORE_CONFIG.instagramHandle}</span>
                </span>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenDiagnostics}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <ShieldCheck size={15} weight="light" aria-hidden="true" />
                  <span>Status dos blocos</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {STORE_CONFIG.brandName} · {STORE_CONFIG.cityBase}
          </span>
          <span>
            Criado por <strong>{STORE_CONFIG.creatorName}</strong> ·{' '}
            <a
              href={STORE_CONFIG.creatorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-creator-link"
            >
              {STORE_CONFIG.creatorHandle}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
