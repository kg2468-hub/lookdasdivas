import { useEffect, useRef, useState } from 'react';
import {
  List,
  MagnifyingGlass,
  ShoppingBag,
  User,
  X,
} from '@phosphor-icons/react';
import type { AuthUser } from '../../types/store';
import { STORE_CONFIG } from '../../data/catalog';
import { sanitizeSearchQuery } from '../../core/security/sanitize';

interface TopOverlayBarProps {
  isOverHero: boolean;
  isSearchOpen: boolean;
  searchQuery: string;
  cartCount: number;
  currentUser: AuthUser | null;
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onCloseSearch: () => void;
  onSearchChange: (q: string) => void;
  onOpenAuth: () => void;
  onOpenCart: () => void;
  onGoHome: () => void;
}

export function TopOverlayBar({
  isOverHero,
  isSearchOpen,
  searchQuery,
  cartCount,
  currentUser,
  onOpenMenu,
  onOpenSearch,
  onCloseSearch,
  onSearchChange,
  onOpenAuth,
  onOpenCart,
  onGoHome,
}: TopOverlayBarProps) {
  const [scrolled, setScrolled] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (isSearchOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseSearch();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSearchOpen, onCloseSearch]);

  const variantClass = isSearchOpen
    ? 'top-overlay--search-open'
    : isOverHero && !scrolled
      ? 'top-overlay--hero'
      : 'top-overlay--solid';

  return (
    <header className={`top-overlay ${variantClass}`} role="banner">
      {isSearchOpen ? (
        <div className="expanded-search-bar" role="search">
          <MagnifyingGlass size={21} weight="light" aria-hidden="true" />
          <input
            ref={inputRef}
            id="global-search-input"
            type="search"
            className="expanded-search-bar__input"
            value={searchQuery}
            onChange={(e) => onSearchChange(sanitizeSearchQuery(e.target.value))}
            placeholder="Busque por peça, cor, tecido ou termo em inglês (ex: vestido seda, dress, bolsa)..."
            aria-label="Pesquisar produtos na loja"
            autoComplete="off"
          />
          {searchQuery && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => onSearchChange('')}
              aria-label="Limpar busca"
            >
              <X size={18} weight="light" />
            </button>
          )}
          <button
            type="button"
            className="btn btn--outline"
            style={{ minHeight: '38px', padding: '0.4rem 1rem', fontSize: '0.74rem' }}
            onClick={onCloseSearch}
          >
            Fechar
          </button>
        </div>
      ) : (
        <>
          <div className="top-overlay__left">
            <button
              id="btn-open-menu"
              type="button"
              className="icon-btn"
              onClick={onOpenMenu}
              aria-label="Abrir menu de navegação"
            >
              <List size={22} weight="light" />
              <span className="icon-btn__label icon-btn__label--hide-mobile">Menu</span>
            </button>
          </div>

          <button
            type="button"
            className="top-overlay__brand"
            onClick={onGoHome}
            aria-label={`${STORE_CONFIG.brandName} — ir para a página inicial`}
          >
            {STORE_CONFIG.brandName}
          </button>

          <div className="top-overlay__right">
            <button
              id="btn-open-search"
              type="button"
              className="icon-btn"
              onClick={onOpenSearch}
              aria-label="Abrir pesquisa inteligente"
            >
              <MagnifyingGlass size={21} weight="light" />
            </button>

            <button
              id="btn-open-auth"
              type="button"
              className="icon-btn"
              onClick={onOpenAuth}
              aria-label={currentUser ? `Minha conta (${currentUser.name})` : 'Entrar ou criar conta'}
            >
              <User size={21} weight="light" />
              <span className="icon-btn__label icon-btn__label--hide-mobile">
                {currentUser ? currentUser.name.split(' ')[0] : 'Entrar'}
              </span>
            </button>

            <button
              id="btn-open-cart"
              type="button"
              className="icon-btn"
              onClick={onOpenCart}
              aria-label={`Abrir sacola (${cartCount} itens)`}
            >
              <ShoppingBag size={21} weight="light" />
              {cartCount > 0 && <span className="icon-btn__badge">{cartCount}</span>}
            </button>
          </div>
        </>
      )}
    </header>
  );
}
