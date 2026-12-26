/**
 * Security utilities for front-end sanitization, safe URL validation,
 * and strict formatting. Server-side validation must always remain the
 * final source of truth once the backend is connected.
 */

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;
const HTML_TAG_RE = /<[^>]*>/g;
const MULTI_SPACE_RE = /\s{2,}/g;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function sanitizePlainText(input: string, maxLength = 500): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(CONTROL_CHARS_RE, '')
    .replace(HTML_TAG_RE, '')
    .replace(/[<>]/g, '')
    .replace(MULTI_SPACE_RE, ' ')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeSearchQuery(input: string, maxLength = 80): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(CONTROL_CHARS_RE, '')
    .replace(/[<>"'`;\\]/g, '')
    .slice(0, maxLength);
}

export function sanitizeSlug(input: string | null | undefined): string | null {
  if (!input || typeof input !== 'string') return null;
  const cleaned = input.trim().toLowerCase();
  if (cleaned.length > 96 || !SLUG_RE.test(cleaned)) return null;
  return cleaned;
}

export function isValidEmail(email: string): boolean {
  const cleaned = email.trim().toLowerCase();
  if (cleaned.length < 5 || cleaned.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned);
}

export function isSafeInternalOrHttpsUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  if (url.startsWith('/')) return !url.startsWith('//');
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const PRODUCTION_SITE_URL = 'https://kg2468-hub.github.io/lookdasdivas';

export function buildSafeProductUrl(slug: string): string {
  const safeSlug = sanitizeSlug(slug) ?? '';
  if (typeof window === 'undefined') {
    return `${PRODUCTION_SITE_URL}/p/${encodeURIComponent(safeSlug)}/`;
  }
  const host = window.location.hostname;
  const isLocal = host === 'localhost' || host === '127.0.0.1';
  if (!isLocal) {
    return `${PRODUCTION_SITE_URL}/p/${encodeURIComponent(safeSlug)}/`;
  }
  const url = new URL(window.location.href);
  url.searchParams.set('produto', safeSlug);
  url.hash = '';
  return url.toString();
}

export function buildWhatsAppOrderUrl(phoneDigits: string, message: string): string {
  const numericPhone = phoneDigits.replace(/\D/g, '');
  const safeMessage = sanitizePlainText(message, 1200);
  return `https://wa.me/${numericPhone}?text=${encodeURIComponent(safeMessage)}`;
}

export function formatCurrencyBRL(cents: number): string {
  const safeCents = Number.isFinite(cents) && cents >= 0 ? cents : 0;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(safeCents / 100);
}

export function calculateInstallmentValue(priceCents: number, installments: number): string {
  const safeCount = Math.max(1, Math.min(12, Math.floor(installments)));
  return formatCurrencyBRL(Math.round(priceCents / safeCount));
}
