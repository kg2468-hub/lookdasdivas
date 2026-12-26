import { InstagramLogo, ShieldCheck, WhatsappLogo } from '@phosphor-icons/react';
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
            <p style={{ fontSize: '0.84rem', color: '#c4b8ac', maxWidth: '34ch', lineHeight: 1.65 }}>
              Moda feminina, bolsas, calçados e acessórios escolhidos com delicadeza para vestir
              momentos reais com conforto e sofisticação.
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
            <h3 className="footer-heading">Atendimento</h3>
            <ul className="footer-links">
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
                >
                  <WhatsappLogo size={16} weight="light" aria-hidden="true" />
                  <span>Pedido via WhatsApp</span>
                </a>
              </li>
              <li>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <InstagramLogo size={16} weight="light" aria-hidden="true" />
                  <span>{STORE_CONFIG.instagramHandle}</span>
                </span>
              </li>
              <li>{STORE_CONFIG.cityBase}</li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Arquitetura & Segurança</h3>
            <ul className="footer-links">
              <li>Navegação protegida e sanitizada</li>
              <li>Links dinâmicos por peça</li>
              <li>
                <button
                  type="button"
                  onClick={onOpenDiagnostics}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <ShieldCheck size={15} weight="light" aria-hidden="true" />
                  <span>Monitor de blocos</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {STORE_CONFIG.brandName}. Todos os direitos reservados.
          </span>
          <span>Vitrine preparada para integração segura com Pix, cartão e frete por km.</span>
        </div>
      </div>
    </footer>
  );
}
