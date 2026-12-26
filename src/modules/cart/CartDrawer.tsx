import { useState } from 'react';
import {
  CreditCard,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Trash,
  WhatsappLogo,
  X,
} from '@phosphor-icons/react';
import type { CartItem } from '../../types/store';
import { STORE_CONFIG } from '../../data/catalog';
import {
  buildWhatsAppOrderUrl,
  formatCurrencyBRL,
} from '../../core/security/sanitize';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  onNotify: (message: string) => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onNotify,
}: CartDrawerProps) {
  const [estimatedKm, setEstimatedKm] = useState<string>('5');

  if (!isOpen) return null;

  const subtotalCents = items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
  const parsedKm = Math.max(0, Math.min(200, Number(estimatedKm) || 0));
  const freeShippingReached = subtotalCents >= STORE_CONFIG.freeShippingThresholdCents;
  const deliveryEstimateCents =
    items.length === 0 || freeShippingReached
      ? 0
      : Math.round(parsedKm * STORE_CONFIG.deliveryRatePerKmCents);
  const totalCents = subtotalCents + deliveryEstimateCents;

  const whatsappSummary = [
    `Olá, ${STORE_CONFIG.brandName}! Gostaria de finalizar meu pedido:`,
    ...items.map(
      (item) =>
        `• ${item.quantity}x ${item.name} (${item.selectedColor}, tam. ${item.selectedSize}) — ${formatCurrencyBRL(item.priceCents * item.quantity)}`
    ),
    `Subtotal: ${formatCurrencyBRL(subtotalCents)}`,
    freeShippingReached
      ? 'Frete: Grátis'
      : `Estimativa entrega (${parsedKm} km): ${formatCurrencyBRL(deliveryEstimateCents)}`,
  ].join(' ');

  const whatsappUrl = buildWhatsAppOrderUrl(STORE_CONFIG.whatsappPhone, whatsappSummary);

  return (
    <>
      <div className="backdrop" onClick={onClose} aria-hidden="true" />
      <aside
        className="drawer drawer--right"
        role="dialog"
        aria-modal="true"
        aria-label="Sacola de compras"
      >
        <div className="drawer__header">
          <span className="drawer__title">Sua sacola</span>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar sacola">
            <X size={20} weight="light" />
          </button>
        </div>

        <div className="drawer__body">
          {items.length === 0 ? (
            <div
              style={{
                marginBlock: 'auto',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.75rem',
                color: 'var(--ink-secondary)',
              }}
            >
              <ShoppingBag size={36} weight="thin" aria-hidden="true" />
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: 'var(--ink-primary)' }}>
                Sua sacola está vazia
              </p>
              <p style={{ fontSize: '0.84rem', maxWidth: '30ch' }}>
                Explore nossa vitrine e adicione suas peças favoritas.
              </p>
            </div>
          ) : (
            <>
              {items.map((item, idx) => (
                <div
                  key={`${item.productId}-${item.selectedColor}-${item.selectedSize}`}
                  className="cart-item"
                >
                  <img src={item.imageUrl} alt={item.name} className="cart-item__img" />
                  <div className="cart-item__body">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        alignItems: 'flex-start',
                      }}
                    >
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.08rem', lineHeight: 1.2 }}>
                        {item.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(idx)}
                        aria-label={`Remover ${item.name}`}
                        style={{ color: 'var(--ink-muted)', padding: '2px' }}
                      >
                        <Trash size={15} weight="light" />
                      </button>
                    </div>
                    <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                      {item.selectedColor} • Tam. {item.selectedSize}
                    </span>
                    <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>
                      {formatCurrencyBRL(item.priceCents * item.quantity)}
                    </span>

                    <div className="qty-control" aria-label={`Quantidade de ${item.name}`}>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(idx, -1)}
                        aria-label="Diminuir quantidade"
                      >
                        <Minus size={12} weight="light" />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(idx, 1)}
                        aria-label="Aumentar quantidade"
                      >
                        <Plus size={12} weight="light" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Prévia do cálculo por km (será validado no back-end) */}
              <div
                style={{
                  padding: '0.9rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-linen)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem',
                }}
              >
                <label
                  htmlFor="delivery-km-preview"
                  style={{ fontSize: '0.76rem', fontWeight: 500, color: 'var(--ink-secondary)' }}
                >
                  Simulação de entrega por distância (km)
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <input
                    id="delivery-km-preview"
                    type="number"
                    min={0}
                    max={200}
                    value={estimatedKm}
                    onChange={(e) => setEstimatedKm(e.target.value)}
                    className="form-input"
                    style={{ width: '96px', padding: '0.42rem 0.65rem' }}
                  />
                  <span style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                    {freeShippingReached
                      ? 'Frete grátis liberado'
                      : `Estimativa: ${formatCurrencyBRL(deliveryEstimateCents)}`}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer__footer">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              <span>Subtotal</span>
              <span>{formatCurrencyBRL(subtotalCents)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              <span>Entrega ({freeShippingReached ? 'grátis' : `${parsedKm} km`})</span>
              <span>{freeShippingReached ? 'Grátis' : formatCurrencyBRL(deliveryEstimateCents)}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.05rem',
                fontWeight: 600,
                paddingTop: '0.4rem',
                borderTop: '1px solid var(--border-hairline)',
              }}
            >
              <span>Total estimado</span>
              <span>{formatCurrencyBRL(totalCents)}</span>
            </div>

            <button
              type="button"
              className="btn btn--primary btn--full"
              onClick={() =>
                onNotify('Checkout com Pix e Cartão será conectado na etapa do back-end.')
              }
            >
              <CreditCard size={17} weight="light" aria-hidden="true" />
              <QrCode size={17} weight="light" aria-hidden="true" />
              <span>Checkout (Pix / Cartão)</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--whatsapp btn--full"
            >
              <WhatsappLogo size={18} weight="light" aria-hidden="true" />
              <span>Enviar pedido no WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={onClearCart}
              style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', paddingBlock: '0.2rem' }}
            >
              Limpar sacola
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
