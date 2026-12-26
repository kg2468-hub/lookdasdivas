import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Heart,
  LinkSimple,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  WhatsappLogo,
} from '@phosphor-icons/react';
import type { AuthUser, Product, ProductReview } from '../../types/store';
import { CATEGORY_LABELS, STORE_CONFIG } from '../../data/catalog';
import {
  buildSafeProductUrl,
  buildWhatsAppOrderUrl,
  calculateInstallmentValue,
  formatCurrencyBRL,
} from '../../core/security/sanitize';
import { ModuleBoundary } from '../../core/quarantine/ModuleBoundary';
import { ReviewsSection } from './ReviewsSection';

interface ProductDetailViewProps {
  product: Product;
  reviews: ProductReview[];
  currentUser: AuthUser | null;
  isWishlisted: boolean;
  onBack: () => void;
  onAddToCart: (product: Product, colorName: string, size: string) => void;
  onToggleWishlist: (productId: string) => void;
  onCopyLink: (product: Product) => void;
  onAddReview: (review: Omit<ProductReview, 'id' | 'createdAt' | 'verifiedPurchase'>) => void;
  onRequireLogin: (reason: string) => void;
}

export function ProductDetailView({
  product,
  reviews,
  currentUser,
  isWishlisted,
  onBack,
  onAddToCart,
  onToggleWishlist,
  onCopyLink,
  onAddReview,
  onRequireLogin,
}: ProductDetailViewProps) {
  const [activeImage, setActiveImage] = useState(product.images[0]);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] ?? 'Único');

  useEffect(() => {
    setActiveImage(product.images[0]);
    setSelectedColorIdx(0);
    setSelectedSize(product.sizes[0] ?? 'Único');
  }, [product]);

  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0];
  const shareUrl = buildSafeProductUrl(product.slug);
  const whatsappMessage = `Olá, ${STORE_CONFIG.brandName}! Tenho interesse na peça "${product.name}" (cor: ${activeColor?.name ?? '-'}, tamanho: ${selectedSize}, ${formatCurrencyBRL(product.priceCents)}). Link: ${shareUrl}`;
  const whatsappOrderUrl = buildWhatsAppOrderUrl(STORE_CONFIG.whatsappPhone, whatsappMessage);

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : product.ratingAverage;

  const handleBuyOnline = () => {
    if (!currentUser) {
      onRequireLogin('Entre na sua conta para adicionar peças à sacola e finalizar sua compra.');
      return;
    }
    onAddToCart(product, activeColor?.name ?? 'Padrão', selectedSize);
  };

  return (
    <div className="product-detail-page">
      <div className="container">
        <div className="breadcrumb-bar">
          <button type="button" className="back-link" onClick={onBack}>
            <ArrowLeft size={16} weight="light" aria-hidden="true" />
            <span>Voltar para a vitrine</span>
          </button>
          <span>{CATEGORY_LABELS[product.category]}</span>
        </div>

        <div className="product-detail-grid">
          {/* Galeria */}
          <div className="product-gallery">
            <div className="product-gallery__main">
              <img src={activeImage} alt={`${product.name} — ${activeColor?.name ?? ''}`} />
            </div>

            {product.images.length > 1 && (
              <div className="product-gallery__thumbs">
                {product.images.map((img, i) => (
                  <button
                    key={`${product.id}-img-${i}`}
                    type="button"
                    className={`product-gallery__thumb ${activeImage === img ? 'product-gallery__thumb--active' : ''}`}
                    onClick={() => setActiveImage(img)}
                    aria-label={`Ver imagem ${i + 1} de ${product.name}`}
                  >
                    <img src={img} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Informações & Ações */}
          <div className="product-info-panel">
            <div>
              <span className="product-info-panel__sku">Ref. {product.sku}</span>
              <h1 className="product-info-panel__title">{product.name}</h1>
              <p className="product-info-panel__subtitle">{product.subtitle}</p>
            </div>

            <div className="product-card__row" style={{ justifyContent: 'flex-start', gap: '1rem' }}>
              <div className="stars-row">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={14}
                    weight={n <= Math.round(avgRating) ? 'fill' : 'light'}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                {avgRating.toFixed(1)} ({reviews.length} avaliações)
              </span>
            </div>

            <div className="product-info-panel__price-box">
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.7rem' }}>
                <span className="product-info-panel__price">
                  {formatCurrencyBRL(product.priceCents)}
                </span>
                {product.originalPriceCents && (
                  <span className="product-card__original" style={{ fontSize: '0.95rem' }}>
                    {formatCurrencyBRL(product.originalPriceCents)}
                  </span>
                )}
              </div>
              <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                em até {product.installments}x de{' '}
                {calculateInstallmentValue(product.priceCents, product.installments)} sem juros ou
                Pix na finalização
              </span>
            </div>

            {/* Cores */}
            <div className="selector-group">
              <span className="selector-group__label">
                Cor: <span>{activeColor?.name}</span>
              </span>
              <div className="swatch-row" style={{ gap: '0.65rem' }}>
                {product.colors.map((color, idx) => (
                  <button
                    key={color.id}
                    type="button"
                    className={`swatch ${idx === selectedColorIdx ? 'swatch--active' : ''}`}
                    style={{ backgroundColor: color.hex, width: '26px', height: '26px' }}
                    onClick={() => {
                      setSelectedColorIdx(idx);
                      if (color.imageUrl) setActiveImage(color.imageUrl);
                    }}
                    aria-label={`Selecionar cor ${color.name}`}
                    title={color.name}
                  />
                ))}
              </div>
            </div>

            {/* Tamanhos */}
            <div className="selector-group">
              <span className="selector-group__label">
                Tamanho: <span>{selectedSize}</span>
              </span>
              <div className="size-grid">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`size-pill ${selectedSize === size ? 'size-pill--active' : ''}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Dois fluxos: Compra direta no site OU Envio/Pedido pelo WhatsApp */}
            <div className="cta-stack">
              <button type="button" className="btn btn--primary btn--full" onClick={handleBuyOnline}>
                <ShoppingBag size={18} weight="light" aria-hidden="true" />
                <span>Comprar no site</span>
              </button>

              <a
                href={whatsappOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--whatsapp btn--full"
              >
                <WhatsappLogo size={19} weight="light" aria-hidden="true" />
                <span>Enviar esta peça no WhatsApp</span>
              </a>

              <div className="cta-split-row">
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => onCopyLink(product)}
                >
                  <LinkSimple size={16} weight="light" aria-hidden="true" />
                  <span>Copiar link</span>
                </button>

                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => onToggleWishlist(product.id)}
                >
                  <Heart
                    size={16}
                    weight={isWishlisted ? 'fill' : 'light'}
                    color={isWishlisted ? 'var(--accent-rose)' : undefined}
                    aria-hidden="true"
                  />
                  <span>{isWishlisted ? 'Favoritada' : 'Favoritar'}</span>
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <p className="detail-note">
                <Truck size={17} weight="light" aria-hidden="true" />
                <span>
                  Frete calculado por quilometragem no fechamento (grátis acima de{' '}
                  {formatCurrencyBRL(STORE_CONFIG.freeShippingThresholdCents)}).
                </span>
              </p>
              <p className="detail-note">
                <ShieldCheck size={17} weight="light" aria-hidden="true" />
                <span>Compra protegida — link dinâmico oficial desta peça.</span>
              </p>
            </div>

            <div className="detail-accordion">
              <div>
                <h2 className="selector-group__label" style={{ marginBottom: '0.45rem' }}>
                  Sobre a peça
                </h2>
                <p>{product.description}</p>
              </div>

              <div>
                <h2 className="selector-group__label" style={{ marginBottom: '0.35rem' }}>
                  Composição
                </h2>
                <ul className="detail-list">
                  {product.composition.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="selector-group__label" style={{ marginBottom: '0.35rem' }}>
                  Cuidados
                </h2>
                <ul className="detail-list">
                  {product.careInstructions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Avaliações em bloco isolado (quarentena independente) */}
        <ModuleBoundary moduleName="Avaliações de Clientes" compact>
          <ReviewsSection
            productId={product.id}
            reviews={reviews}
            currentUser={currentUser}
            onAddReview={onAddReview}
            onRequireLogin={() =>
              onRequireLogin('Entre na sua conta para publicar uma avaliação sobre esta peça.')
            }
          />
        </ModuleBoundary>
      </div>
    </div>
  );
}
