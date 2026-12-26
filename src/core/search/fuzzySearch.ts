import type { Product } from '../../types/store';
import { sanitizeSearchQuery } from '../security/sanitize';

/**
 * Normaliza texto removendo acentos, pontuações e diferenças de caixa.
 */
function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Mapa de sinônimos bilíngues (PT-BR / EN) e variações comuns de moda feminina
 * para encontrar peças mesmo com termos em inglês ou linguagem natural.
 */
const SYNONYM_GROUPS: string[][] = [
  ['vestido', 'dress', 'midi', 'longo', 'slip', 'seda', 'silk', 'festa', 'noite'],
  ['blazer', 'casaco', 'jaqueta', 'jacket', 'coat', 'alfaiataria', 'tailoring', 'linho', 'linen', 'terninho'],
  ['saia', 'skirt', 'cetim', 'satin', 'plissada', 'midi'],
  ['bolsa', 'bag', 'handbag', 'purse', 'tote', 'crossbody', 'tiracolo', 'couro', 'leather', 'carteira', 'clutch', 'mini'],
  ['sandalia', 'sapato', 'salto', 'shoe', 'shoes', 'heel', 'heels', 'sandal', 'calcado', 'scarpin', 'rasteira'],
  ['colar', 'necklace', 'joia', 'semijoia', 'jewelry', 'jewellery', 'ouro', 'gold', 'perola', 'pearl', 'corrente', 'chain', 'gargantilha', 'acessorio', 'accessory'],
  ['nude', 'bege', 'beige', 'champagne', 'champanhe', 'marfim', 'ivory', 'offwhite', 'creme', 'cream', 'branco', 'white', 'areia', 'sand'],
  ['caramelo', 'caramel', 'conhaque', 'cognac', 'marrom', 'brown', 'cafe', 'terracota'],
  ['rosa', 'rose', 'pink', 'blush', 'rosewood', 'queimado', 'dusty'],
  ['preto', 'black', 'dark', 'escuro'],
  ['promocao', 'promo', 'desconto', 'sale', 'black', 'oferta', 'rebaixo', 'barato', 'liquida'],
];

const SYNONYM_MAP = new Map<string, string[]>();
for (const group of SYNONYM_GROUPS) {
  for (const term of group) {
    const existing = SYNONYM_MAP.get(term) ?? [];
    SYNONYM_MAP.set(term, Array.from(new Set([...existing, ...group])));
  }
}

/**
 * Distância de Damerau-Levenshtein simplificada para tolerância a erros de digitação,
 * letras faltando, trocadas ou sobrando.
 */
function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  const al = a.length;
  const bl = b.length;
  if (al === 0) return bl;
  if (bl === 0) return al;
  if (Math.abs(al - bl) > 3) return 4;

  const dp: number[][] = Array.from({ length: al + 1 }, () => new Array(bl + 1).fill(0));
  for (let i = 0; i <= al; i++) dp[i][0] = i;
  for (let j = 0; j <= bl; j++) dp[0][j] = j;

  for (let i = 1; i <= al; i++) {
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[al][bl];
}

function getAllowedDistance(tokenLen: number): number {
  if (tokenLen <= 2) return 0;
  if (tokenLen <= 4) return 1;
  if (tokenLen <= 7) return 2;
  return 3;
}

function expandTokenWithSynonyms(token: string): string[] {
  const expanded = new Set<string>([token]);
  const direct = SYNONYM_MAP.get(token);
  if (direct) {
    direct.forEach((s) => expanded.add(s));
  } else {
    // Also match close typo against synonym keys (e.g. "dres", "blser", "colr")
    for (const key of SYNONYM_MAP.keys()) {
      if (editDistance(token, key) <= 1 && Math.abs(token.length - key.length) <= 1) {
        const list = SYNONYM_MAP.get(key);
        list?.forEach((s) => expanded.add(s));
      }
    }
  }
  return Array.from(expanded);
}

export interface SearchResultItem {
  product: Product;
  score: number;
  matchedBy: 'exact' | 'prefix' | 'synonym' | 'fuzzy';
}

export function searchProductsIntelligent(products: Product[], rawQuery: string): SearchResultItem[] {
  const sanitized = sanitizeSearchQuery(rawQuery);
  const normalizedQuery = normalizeText(sanitized);
  if (!normalizedQuery) return [];

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  const results: SearchResultItem[] = [];

  for (const product of products) {
    const nameNorm = normalizeText(product.name);
    const subtitleNorm = normalizeText(product.subtitle);
    const categoryNorm = normalizeText(product.category);
    const descNorm = normalizeText(product.description);
    const colorsNorm = product.colors.map((c) => normalizeText(c.name)).join(' ');
    const keywordsNorm = product.keywords.map((k) => normalizeText(k)).join(' ');
    const promoTokens = product.originalPriceCents ? 'promocao desconto sale oferta rebaixo' : '';

    const fullCorpus = `${nameNorm} ${subtitleNorm} ${categoryNorm} ${colorsNorm} ${keywordsNorm} ${promoTokens} ${descNorm}`;
    const corpusWords = Array.from(new Set(fullCorpus.split(' ').filter((w) => w.length >= 2)));

    let totalScore = 0;
    let matchedTokens = 0;
    let bestMode: SearchResultItem['matchedBy'] = 'fuzzy';

    // Exact full phrase boost
    if (nameNorm.includes(normalizedQuery)) {
      totalScore += 180;
      bestMode = 'exact';
    } else if (fullCorpus.includes(normalizedQuery)) {
      totalScore += 95;
      bestMode = 'exact';
    }

    for (const token of tokens) {
      let tokenScore = 0;
      let tokenMode: SearchResultItem['matchedBy'] = 'fuzzy';

      if (nameNorm.includes(token)) {
        tokenScore = Math.max(tokenScore, 90);
        tokenMode = 'exact';
      } else if (subtitleNorm.includes(token) || categoryNorm.includes(token)) {
        tokenScore = Math.max(tokenScore, 68);
        tokenMode = 'exact';
      } else if (colorsNorm.includes(token) || keywordsNorm.includes(token)) {
        tokenScore = Math.max(tokenScore, 58);
        tokenMode = 'exact';
      } else if (promoTokens.includes(token)) {
        tokenScore = Math.max(tokenScore, 60);
        tokenMode = 'synonym';
      }

      // Prefix match (typing partial words like "vest", "sand")
      if (tokenScore === 0 && token.length >= 2) {
        const hasPrefix = corpusWords.some((word) => word.startsWith(token));
        if (hasPrefix) {
          tokenScore = 50;
          tokenMode = 'prefix';
        }
      }

      // Bilingual & semantic synonym expansion
      if (tokenScore === 0) {
        const synonyms = expandTokenWithSynonyms(token);
        const synMatch = synonyms.some((syn) => fullCorpus.includes(syn));
        if (synMatch) {
          tokenScore = 44;
          tokenMode = 'synonym';
        }
      }

      // Fuzzy Damerau-Levenshtein match for typos & missing letters
      if (tokenScore === 0 && token.length >= 3) {
        const maxDist = getAllowedDistance(token.length);
        let bestDist = maxDist + 1;
        for (const word of corpusWords) {
          const dist = editDistance(token, word);
          if (dist < bestDist) {
            bestDist = dist;
          }
          // Substring distance check for compound words
          if (bestDist === 1) break;
        }
        if (bestDist <= maxDist) {
          tokenScore = Math.max(18, 42 - bestDist * 10);
          tokenMode = 'fuzzy';
        }
      }

      if (tokenScore > 0) {
        matchedTokens += 1;
        totalScore += tokenScore;
        if (tokenMode === 'exact') bestMode = 'exact';
        else if (tokenMode === 'prefix' && bestMode !== 'exact') bestMode = 'prefix';
        else if (tokenMode === 'synonym' && bestMode === 'fuzzy') bestMode = 'synonym';
      }
    }

    if (matchedTokens > 0) {
      // Bonus when all typed tokens match the product
      if (matchedTokens === tokens.length) {
        totalScore += 40;
      }
      if (product.isBestSeller) totalScore += 6;
      results.push({ product, score: totalScore, matchedBy: bestMode });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

export const SUGGESTED_SEARCH_TERMS = [
  'Vestido seda',
  'Blazer linho',
  'Bolsa caramelo',
  'Sandália nude',
  'Colar pérola',
  'Promoção',
  'Dress',
  'Leather bag',
];
