import { useState } from 'react';
import { Heart, LinkSimple, Star } from '@phosphor-icons/react';
import type { Product } from '../../types/store';
import { CATEGORY_LABELS } from '../../data/catalog';
import { calculateInstallmentValue, formatCurrencyBRL } from '../../core/security/sanitize';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onOpenProduct: (slug: string) => void;
  onToggleWishlist: (productId: string) => void;
  onCopyLink: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onOpenProduct,
  onToggleWishlist,
  onCopyLink,
}: ProductCardProps) {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0];
  const displayImage = activeColor?.imageUrl ?? product.images[0];

  return (
    <article className="product-card" aria-label={product.name}>
      <div
        className="product-card__media"
        onClick={() => onOpenProduct(product.slug)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenProduct(product.slug);
          }
        }}
        aria-label={`Ver detalhes de ${product.name}`}
      >
        <img
          src={displayImage}
          alt={`${product.name} — cor ${activeColor?.name ?? ''}`}
          className="product-card__image"
          loading="lazy"
        />

        {product.badgeLabel && (
          <span className="product-card__badge">{product.badgeLabel}</span>
        )}

        <div className="product-card__quick-actions">
          <button
            type="button"
            className={`product-card__action-btn ${isWishlisted ? 'product-card__action-btn--active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            aria-label={
              isWishlisted
                ? `Remover ${product.name} dos favoritos`
                : `Favoritar ${product.name}`
            }
          >
            <Heart size={16} weight={isWishlisted ? 'fill' : 'light'} />
          </button>

          <button
            type="button"
            className="product-card__action-btn"
            onClick={(e) => {
              e.stopPropagation();
              onCopyLink(product);
            }}
            aria-label={`Copiar link de ${product.name} para WhatsApp`}
            title="Copiar link desta peça"
          >
            <LinkSimple size={16} weight="light" />
          </button>
        </div>
      </div>

      <div className="product-card__info">
        <div className="product-card__row">
          <span className="product-card__category">{CATEGORY_LABELS[product.category]}</span>
          <span className="product-card__rating" aria-label={`Nota ${product.ratingAverage}`}>
            <Star size={12} weight="fill" color="var(--accent-gold)" aria-hidden="true" />
            {product.ratingAverage.toFixed(1)}
          </span>
        </div>

        <button
          type="button"
          className="product-card__title"
          onClick={() => onOpenProduct(product.slug)}
        >
          {product.name}
        </button>

        <div className="product-card__price-group">
          <span className="product-card__price">{formatCurrencyBRL(product.priceCents)}</span>
          {product.originalPriceCents && (
            <span className="product-card__original">
              {formatCurrencyBRL(product.originalPriceCents)}
            </span>
          )}
        </div>

        <span className="product-card__installments">
          ou {product.installments}x de{' '}
          {calculateInstallmentValue(product.priceCents, product.installments)} sem juros
        </span>

        {product.colors.length > 0 && (
          <div className="swatch-row" role="group" aria-label={`Cores disponíveis para ${product.name}`}>
            {product.colors.map((color, idx) => (
              <button
                key={color.id}
                type="button"
                className={`swatch ${idx === selectedColorIdx ? 'swatch--active' : ''}`}
                style={{ backgroundColor: color.hex }}
                onClick={() => setSelectedColorIdx(idx)}
                aria-label={`Cor ${color.name}`}
                title={color.name}
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
