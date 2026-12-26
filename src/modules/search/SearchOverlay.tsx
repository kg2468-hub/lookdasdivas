import { useMemo } from 'react';
import { MagnifyingGlass, Sparkle } from '@phosphor-icons/react';
import type { Product } from '../../types/store';
import {
  searchProductsIntelligent,
  SUGGESTED_SEARCH_TERMS,
} from '../../core/search/fuzzySearch';
import { formatCurrencyBRL } from '../../core/security/sanitize';

interface SearchOverlayProps {
  isOpen: boolean;
  query: string;
  products: Product[];
  onSelectSuggestion: (term: string) => void;
  onSelectProduct: (slug: string) => void;
}

const MATCH_LABELS = {
  exact: 'Correspondência exata',
  prefix: 'Início do nome',
  synonym: 'Termo relacionado',
  fuzzy: 'Aproximado',
} as const;

export function SearchOverlay({
  isOpen,
  query,
  products,
  onSelectSuggestion,
  onSelectProduct,
}: SearchOverlayProps) {
  const results = useMemo(() => searchProductsIntelligent(products, query), [products, query]);

  if (!isOpen) return null;

  const trimmed = query.trim();

  return (
    <div
      className="search-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Resultados da pesquisa inteligente"
    >
      <div className="search-overlay__inner">
        {!trimmed ? (
          <>
            <p className="search-overlay__meta">
              <span>
                Encontre peças mesmo com erros de digitação, sem acentos ou em inglês.
              </span>
            </p>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.6rem',
                fontWeight: 400,
                marginBottom: '0.4rem',
              }}
            >
              Buscas sugeridas
            </h2>
            <div className="search-chips">
              {SUGGESTED_SEARCH_TERMS.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="search-chip"
                  onClick={() => onSelectSuggestion(term)}
                >
                  {term}
                </button>
              ))}
            </div>

            <div style={{ marginTop: '2.6rem' }}>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.6rem',
                  fontWeight: 400,
                  marginBottom: '1.2rem',
                }}
              >
                Mais procuradas agora
              </h2>
              <div className="search-results-grid">
                {products.slice(0, 4).map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    className="search-result-item"
                    onClick={() => onSelectProduct(product.slug)}
                  >
                    <div className="search-result-item__media">
                      <img src={product.images[0]} alt={product.name} loading="lazy" />
                    </div>
                    <span className="product-card__title" style={{ fontSize: '1.08rem' }}>
                      {product.name}
                    </span>
                    <span className="product-card__price">
                      {formatCurrencyBRL(product.priceCents)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : results.length > 0 ? (
          <>
            <div className="search-overlay__meta">
              <span>
                {results.length}{' '}
                {results.length === 1 ? 'peça encontrada' : 'peças encontradas'} para &ldquo;
                {trimmed}&rdquo;
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Sparkle size={14} weight="light" aria-hidden="true" />
                Busca inteligente ativa
              </span>
            </div>

            <div className="search-results-grid">
              {results.map(({ product, matchedBy }) => (
                <button
                  key={product.id}
                  type="button"
                  className="search-result-item"
                  onClick={() => onSelectProduct(product.slug)}
                >
                  <div className="search-result-item__media">
                    <img src={product.images[0]} alt={product.name} loading="lazy" />
                    {matchedBy !== 'exact' && (
                      <span className="search-result-item__mode">{MATCH_LABELS[matchedBy]}</span>
                    )}
                  </div>
                  <span className="product-card__title" style={{ fontSize: '1.08rem' }}>
                    {product.name}
                  </span>
                  <span className="product-card__price">
                    {formatCurrencyBRL(product.priceCents)}
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div
            style={{
              paddingBlock: '4rem',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.9rem',
            }}
          >
            <MagnifyingGlass size={34} weight="thin" color="var(--ink-muted)" aria-hidden="true" />
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 400 }}>
              Nenhuma peça encontrada para &ldquo;{trimmed}&rdquo;
            </h2>
            <p style={{ color: 'var(--ink-secondary)', maxWidth: '46ch', fontSize: '0.9rem' }}>
              Experimente buscar por categoria, cor ou tecido. Você também pode clicar em uma das
              sugestões abaixo:
            </p>
            <div className="search-chips" style={{ justifyContent: 'center' }}>
              {SUGGESTED_SEARCH_TERMS.slice(0, 5).map((term) => (
                <button
                  key={term}
                  type="button"
                  className="search-chip"
                  onClick={() => onSelectSuggestion(term)}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
