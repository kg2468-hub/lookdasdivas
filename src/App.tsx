import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ShieldCheck,
  Sparkle,
  Truck,
  WhatsappLogo,
} from '@phosphor-icons/react';
import type {
  AuthUser,
  CartItem,
  IncidentReport,
  Product,
  ProductCategory,
  ProductReview,
} from './types/store';
import {
  HERO_SLIDES,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  STORE_CONFIG,
} from './data/catalog';
import {
  clearIncidentReports,
  subscribeIncidentReports,
} from './core/quarantine/errorTelemetry';
import { ModuleBoundary } from './core/quarantine/ModuleBoundary';
import { useDynamicRoute } from './core/router/useDynamicRoute';
import { buildSafeProductUrl, formatCurrencyBRL } from './core/security/sanitize';
import { TopOverlayBar } from './modules/header-hero/TopOverlayBar';
import { HeroCarousel } from './modules/header-hero/HeroCarousel';
import { SearchOverlay } from './modules/search/SearchOverlay';
import { MenuDrawer } from './modules/navigation/MenuDrawer';
import { ProductShowcase } from './modules/catalog/ProductShowcase';
import { ProductDetailView } from './modules/product/ProductDetailView';
import { AuthModal } from './modules/auth/AuthModal';
import { CartDrawer } from './modules/cart/CartDrawer';
import { QuarantinePanel } from './modules/diagnostics/QuarantinePanel';
import { Footer } from './components/Footer';

const STORAGE_CART_KEY = 'lookdasdivas_cart_v1';
const STORAGE_WISHLIST_KEY = 'lookdasdivas_wishlist_v1';
const STORAGE_REVIEWS_KEY = 'lookdasdivas_reviews_v1';
const STORAGE_USER_KEY = 'lookdasdivas_user_v1';

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** Componente auxiliar apenas para demonstrar uma falha isolada dentro de um bloco em quarentena. */
function SimulatedFaultWidget({ active }: { active: boolean }) {
  if (active) {
    throw new Error('Falha simulada para validar o isolamento de quarentena.');
  }
  return null;
}

export default function App() {
  const { activeProductSlug, openProductRoute, closeProductRoute } = useDynamicRoute();

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('todos');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authReason, setAuthReason] = useState<string | undefined>(undefined);
  const [isDiagnosticsOpen, setIsDiagnosticsOpen] = useState(false);
  const [simulateFault, setSimulateFault] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => readJsonStorage(STORAGE_CART_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readJsonStorage(STORAGE_WISHLIST_KEY, [])
  );
  const [reviews, setReviews] = useState<ProductReview[]>(() =>
    readJsonStorage(STORAGE_REVIEWS_KEY, INITIAL_REVIEWS)
  );
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() =>
    readJsonStorage(STORAGE_USER_KEY, null)
  );
  const [incidentReports, setIncidentReports] = useState<IncidentReport[]>([]);

  useEffect(() => {
    return subscribeIncidentReports(setIncidentReports);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore storage errors
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(reviews));
    } catch {
      // ignore storage errors
    }
  }, [reviews]);

  useEffect(() => {
    try {
      if (currentUser) {
        window.localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(currentUser));
      } else {
        window.localStorage.removeItem(STORAGE_USER_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [currentUser]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const wishlistSet = useMemo(() => new Set(wishlist), [wishlist]);

  const activeProduct = useMemo(() => {
    if (!activeProductSlug) return null;
    return INITIAL_PRODUCTS.find((p) => p.slug === activeProductSlug) ?? null;
  }, [activeProductSlug]);

  const bestSellers = useMemo(
    () => INITIAL_PRODUCTS.filter((p) => p.isBestSeller).slice(0, 4),
    []
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleSelectCategoryAndScroll = useCallback(
    (category?: ProductCategory, slug?: string) => {
      if (slug) {
        openProductRoute(slug);
        return;
      }
      if (category) {
        setSelectedCategory(category);
      }
      if (activeProductSlug) {
        closeProductRoute();
        window.setTimeout(() => {
          document.getElementById('vitrine-section')?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        document.getElementById('vitrine-section')?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [activeProductSlug, closeProductRoute, openProductRoute]
  );

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removida dos favoritos' : 'Adicionada aos favoritos');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const handleCopyProductLink = useCallback(
    async (product: Product) => {
      const url = buildSafeProductUrl(product.slug);
      try {
        await navigator.clipboard.writeText(url);
        showToast('Link da peça copiado! Cole no WhatsApp.');
      } catch {
        showToast(`Link pronto: ${url}`);
      }
    },
    [showToast]
  );

  const handleAddToCart = useCallback(
    (product: Product, colorName: string, size: string) => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) =>
            item.productId === product.id &&
            item.selectedColor === colorName &&
            item.selectedSize === size
        );
        if (idx >= 0) {
          return prev.map((item, i) =>
            i === idx ? { ...item, quantity: Math.min(20, item.quantity + 1) } : item
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            imageUrl: product.images[0],
            priceCents: product.priceCents,
            originalPriceCents: product.originalPriceCents,
            selectedColor: colorName,
            selectedSize: size,
            quantity: 1,
          },
        ];
      });
      setIsCartOpen(true);
      showToast(`${product.name} adicionada à sacola`);
    },
    [showToast]
  );

  const handleUpdateCartQty = useCallback((index: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, i) =>
          i === index ? { ...item, quantity: Math.max(0, Math.min(20, item.quantity + delta)) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveCartItem = useCallback((index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleAddReview = useCallback(
    (newReview: Omit<ProductReview, 'id' | 'createdAt' | 'verifiedPurchase'>) => {
      const review: ProductReview = {
        ...newReview,
        id: `rev_${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
        verifiedPurchase: false,
      };
      setReviews((prev) => [review, ...prev]);
      showToast('Sua avaliação foi publicada. Obrigada!');
    },
    [showToast]
  );

  const openAuthModal = useCallback((reason?: string) => {
    setAuthReason(reason);
    setIsAuthOpen(true);
  }, []);

  const handleSelectSearchProduct = useCallback(
    (slug: string) => {
      setIsSearchOpen(false);
      openProductRoute(slug);
    },
    [openProductRoute]
  );

  const productReviews = useMemo(() => {
    if (!activeProduct) return [];
    return reviews.filter((r) => r.productId === activeProduct.id);
  }, [activeProduct, reviews]);

  return (
    <div className="app-shell">
      <ModuleBoundary moduleName="Cabeçalho Superior" compact>
        <TopOverlayBar
          isOverHero={!activeProduct}
          isSearchOpen={isSearchOpen}
          searchQuery={searchQuery}
          cartCount={cartCount}
          currentUser={currentUser}
          onOpenMenu={() => setIsMenuOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onCloseSearch={() => setIsSearchOpen(false)}
          onSearchChange={setSearchQuery}
          onOpenAuth={() => openAuthModal()}
          onOpenCart={() => setIsCartOpen(true)}
          onGoHome={() => {
            setIsSearchOpen(false);
            closeProductRoute();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </ModuleBoundary>

      <ModuleBoundary moduleName="Pesquisa Inteligente" compact>
        <SearchOverlay
          isOpen={isSearchOpen}
          query={searchQuery}
          products={INITIAL_PRODUCTS}
          onSelectSuggestion={setSearchQuery}
          onSelectProduct={handleSelectSearchProduct}
        />
      </ModuleBoundary>

      <main>
        {activeProduct ? (
          <ModuleBoundary moduleName="Página de Produto">
            <ProductDetailView
              product={activeProduct}
              reviews={productReviews}
              currentUser={currentUser}
              isWishlisted={wishlistSet.has(activeProduct.id)}
              onBack={closeProductRoute}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              onCopyLink={handleCopyProductLink}
              onAddReview={handleAddReview}
              onRequireLogin={(reason) => openAuthModal(reason)}
            />
          </ModuleBoundary>
        ) : (
          <>
            {/* Hero Banner Rotativo no Topo */}
            <ModuleBoundary moduleName="Banner Principal">
              <HeroCarousel
                slides={HERO_SLIDES}
                onSelectSlideAction={handleSelectCategoryAndScroll}
              />
            </ModuleBoundary>

            {/* Bloco opcional de teste de quarentena (invisível em uso normal) */}
            {simulateFault && (
              <div className="container">
                <ModuleBoundary
                  moduleName="Módulo de Promoções (Teste)"
                  compact
                  onIncident={() => {
                    showToast('Falha isolada em quarentena. O site segue normal.');
                  }}
                >
                  <SimulatedFaultWidget active={simulateFault} />
                </ModuleBoundary>
              </div>
            )}

            {/* Faixa sutil de confiança */}
            <div className="trust-ribbon" aria-label="Diferenciais da loja">
              <div className="container trust-ribbon__grid">
                <div className="trust-item">
                  <Truck size={22} weight="light" aria-hidden="true" />
                  <div>
                    <strong>Entrega por distância</strong>
                    <span>
                      Frete grátis acima de {formatCurrencyBRL(STORE_CONFIG.freeShippingThresholdCents)}
                    </span>
                  </div>
                </div>

                <div className="trust-item">
                  <WhatsappLogo size={22} weight="light" aria-hidden="true" />
                  <div>
                    <strong>Link direto WhatsApp</strong>
                    <span>Compartilhe qualquer peça em 1 clique</span>
                  </div>
                </div>

                <div className="trust-item">
                  <ShieldCheck size={22} weight="light" aria-hidden="true" />
                  <div>
                    <strong>Vitrine protegida</strong>
                    <span>Dados validados e fluxo seguro</span>
                  </div>
                </div>

                <div className="trust-item">
                  <Sparkle size={22} weight="light" aria-hidden="true" />
                  <div>
                    <strong>Curadoria delicada</strong>
                    <span>Roupas, bolsas, sapatos e joias</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Vitrine Principal Filtrável */}
            <ModuleBoundary moduleName="Vitrine de Produtos">
              <ProductShowcase
                products={INITIAL_PRODUCTS}
                selectedCategory={selectedCategory}
                wishlistIds={wishlistSet}
                onSelectCategory={setSelectedCategory}
                onOpenProduct={openProductRoute}
                onToggleWishlist={handleToggleWishlist}
                onCopyLink={handleCopyProductLink}
              />
            </ModuleBoundary>

            {/* Destaque Editorial: Mais Desejadas */}
            <ModuleBoundary moduleName="Seleção Mais Vendidas">
              <section className="section section--linen" aria-labelledby="bestsellers-heading">
                <div className="container">
                  <div className="editorial-split">
                    <div className="editorial-split__image">
                      <img
                        src="./images/hero-acessorios.jpg"
                        alt="Curadoria feminina de acessórios delicados, bolsa e sandália nude"
                        loading="lazy"
                      />
                    </div>
                    <div className="editorial-split__copy">
                      <span className="section-header__eyebrow">As mais desejadas</span>
                      <h2
                        id="bestsellers-heading"
                        className="section-header__title"
                        style={{ textAlign: 'left' }}
                      >
                        Escolhidas por quem já vestiu
                      </h2>
                      <p style={{ color: 'var(--ink-secondary)', fontSize: '0.94rem', fontWeight: 300 }}>
                        Peças com as melhores avaliações das nossas clientes. Veja cada detalhe,
                        compare cores e decida se prefere finalizar direto pelo site ou enviar o
                        link no WhatsApp da loja.
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                        {bestSellers.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            className="search-chip"
                            onClick={() => openProductRoute(item.slug)}
                          >
                            {item.name}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="btn btn--primary"
                        onClick={() => handleSelectCategoryAndScroll('bolsas')}
                      >
                        <span>Ver bolsas & acessórios</span>
                        <ArrowRight size={16} weight="light" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            </ModuleBoundary>
          </>
        )}
      </main>

      <Footer
        onSelectCategory={(cat) => handleSelectCategoryAndScroll(cat)}
        onOpenDiagnostics={() => setIsDiagnosticsOpen(true)}
      />

      {/* Drawers e Modais em blocos independentes */}
      <ModuleBoundary moduleName="Menu Lateral" compact>
        <MenuDrawer
          isOpen={isMenuOpen}
          incidentCount={incidentReports.filter((r) => !r.recovered).length}
          onClose={() => setIsMenuOpen(false)}
          onSelectCategory={(cat) => handleSelectCategoryAndScroll(cat)}
          onOpenDiagnostics={() => setIsDiagnosticsOpen(true)}
        />
      </ModuleBoundary>

      <ModuleBoundary moduleName="Autenticação" compact>
        <AuthModal
          isOpen={isAuthOpen}
          reason={authReason}
          currentUser={currentUser}
          onClose={() => {
            setIsAuthOpen(false);
            setAuthReason(undefined);
          }}
          onLogin={(user) => {
            setCurrentUser(user);
            showToast(`Bem-vinda, ${user.name.split(' ')[0]}`);
          }}
          onLogout={() => {
            setCurrentUser(null);
            showToast('Você saiu da sua conta.');
          }}
        />
      </ModuleBoundary>

      <ModuleBoundary moduleName="Sacola de Compras" compact>
        <CartDrawer
          isOpen={isCartOpen}
          items={cart}
          onClose={() => setIsCartOpen(false)}
          onUpdateQty={handleUpdateCartQty}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={() => {
            setCart([]);
            showToast('Sacola esvaziada.');
          }}
          onNotify={showToast}
        />
      </ModuleBoundary>

      <ModuleBoundary moduleName="Monitor de Integridade" compact>
        <QuarantinePanel
          isOpen={isDiagnosticsOpen}
          reports={incidentReports}
          onClose={() => setIsDiagnosticsOpen(false)}
          onClearReports={clearIncidentReports}
          onSimulateQuarantine={() => {
            if (activeProductSlug) closeProductRoute();
            setSimulateFault(true);
            window.scrollTo({ top: 320, behavior: 'smooth' });
          }}
        />
      </ModuleBoundary>

      {toastMessage && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={16} weight="light" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
