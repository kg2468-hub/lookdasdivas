import { useCallback, useEffect, useState } from 'react';
import { sanitizeSlug } from '../security/sanitize';

function readProductSlugFromLocation(): string | null {
  if (typeof window === 'undefined') return null;

  // Support both `?produto=slug` (ideal for WhatsApp links) and `#/produto/slug`
  const params = new URLSearchParams(window.location.search);
  const querySlug = sanitizeSlug(params.get('produto'));
  if (querySlug) return querySlug;

  const hash = window.location.hash;
  if (hash.startsWith('#/produto/')) {
    return sanitizeSlug(hash.replace('#/produto/', ''));
  }

  return null;
}

export function useDynamicRoute() {
  const [activeProductSlug, setActiveProductSlug] = useState<string | null>(() =>
    readProductSlugFromLocation()
  );

  useEffect(() => {
    const syncRoute = () => {
      setActiveProductSlug(readProductSlugFromLocation());
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const openProductRoute = useCallback((slug: string) => {
    const safeSlug = sanitizeSlug(slug);
    if (!safeSlug) return;
    const url = new URL(window.location.href);
    url.searchParams.set('produto', safeSlug);
    url.hash = '';
    window.history.pushState({ produto: safeSlug }, '', url.toString());
    setActiveProductSlug(safeSlug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const closeProductRoute = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('produto');
    url.hash = '';
    window.history.pushState({}, '', url.toString());
    setActiveProductSlug(null);
  }, []);

  return {
    activeProductSlug,
    openProductRoute,
    closeProductRoute,
  };
}
