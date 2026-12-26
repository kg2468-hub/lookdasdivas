import type { Product, ProductCategory } from '../../types/store';
import { CATEGORY_LABELS } from '../../data/catalog';
import { ProductCard } from './ProductCard';

interface ProductShowcaseProps {
  products: Product[];
  selectedCategory: ProductCategory;
  wishlistIds: Set<string>;
  onSelectCategory: (category: ProductCategory) => void;
  onOpenProduct: (slug: string) => void;
  onToggleWishlist: (productId: string) => void;
  onCopyLink: (product: Product) => void;
}

const FILTER_TABS: ProductCategory[] = [
  'todos',
  'vestidos',
  'alfaiataria',
  'saias',
  'bolsas',
  'calcados',
  'joias',
];

export function ProductShowcase({
  products,
  selectedCategory,
  wishlistIds,
  onSelectCategory,
  onOpenProduct,
  onToggleWishlist,
  onCopyLink,
}: ProductShowcaseProps) {
  const filteredProducts =
    selectedCategory === 'todos'
      ? products
      : products.filter((p) => p.category === selectedCategory);

  return (
    <section id="vitrine-section" className="section" aria-labelledby="vitrine-heading">
      <div className="container">
        <div className="section-header">
          <span className="section-header__eyebrow">Curadoria Atemporal</span>
          <h2 id="vitrine-heading" className="section-header__title">
            Peças em destaque
          </h2>
          <p className="section-header__subtitle">
            Navegue livremente, veja cores, tamanhos e avaliações reais. Compre pelo site ou copie o
            link da sua peça favorita para enviar no WhatsApp.
          </p>
        </div>

        <div className="category-tabs" role="tablist" aria-label="Filtrar vitrine por categoria">
          {FILTER_TABS.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              className={`category-tab ${selectedCategory === category ? 'category-tab--active' : ''}`}
              onClick={() => onSelectCategory(category)}
            >
              {CATEGORY_LABELS[category]}
            </button>
          ))}
        </div>

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.has(product.id)}
              onOpenProduct={onOpenProduct}
              onToggleWishlist={onToggleWishlist}
              onCopyLink={onCopyLink}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
