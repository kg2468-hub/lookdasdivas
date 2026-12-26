import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE_URL = 'https://kg2468-hub.github.io/lookdasdivas';
const DIST_DIR = join(process.cwd(), 'dist');

const PRODUCTS_META = [
  {
    slug: 'vestido-midi-seda-marfim',
    name: 'Vestido Midi Seda Marfim',
    price: 'R$ 389,00',
    description: 'Corte enviesado com alças finas reguláveis. Look das Divas — Maceió.',
  },
  {
    slug: 'blazer-alfaiataria-linho-areia',
    name: 'Blazer Alfaiataria Linho Areia',
    price: 'R$ 459,00',
    description: 'Modelagem alongada em linho europeu com botões em madrepérola.',
  },
  {
    slug: 'bolsa-estruturada-couro-caramelo',
    name: 'Bolsa Estruturada Couro Caramelo',
    price: 'R$ 329,00',
    description: 'Couro legítimo macio com alça tiracolo ajustável e fecho dourado.',
  },
  {
    slug: 'colar-duplo-perola-banho-ouro',
    name: 'Colar Duplo Pérola & Medalha',
    price: 'R$ 169,00',
    description: 'Banho de ouro 18k com pérola barroca natural. Look das Divas.',
  },
  {
    slug: 'sandalia-tiras-nude-salto-fino',
    name: 'Sandália Tiras Nude Blush',
    price: 'R$ 279,00',
    description: 'Bico quadrado suave e palmilha acolchoada de conforto.',
  },
  {
    slug: 'saia-midi-cetim-rose-champanhe',
    name: 'Saia Midi Cetim Rosé',
    price: 'R$ 249,00',
    description: 'Cintura confortável com cós invisível e brilho discreto.',
  },
  {
    slug: 'mini-bolsa-envelope-blush',
    name: 'Mini Bolsa Envelope Blush',
    price: 'R$ 269,00',
    description: 'Formato compacto elegante com alça superior estruturada.',
  },
];

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

for (const product of PRODUCTS_META) {
  const dir = join(DIST_DIR, 'p', product.slug);
  mkdirSync(dir, { recursive: true });

  const pageUrl = `${SITE_URL}/p/${product.slug}/`;
  const targetUrl = `${SITE_URL}/?produto=${encodeURIComponent(product.slug)}`;
  const imageUrl = `${SITE_URL}/og/${product.slug}.jpg`;
  const title = `${product.name} — ${product.price} | Look das Divas`;

  const html = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeAttr(title)}</title>
    <meta name="description" content="${escapeAttr(product.description)}" />
    <meta property="og:type" content="product" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:site_name" content="Look das Divas" />
    <meta property="og:title" content="${escapeAttr(title)}" />
    <meta property="og:description" content="${escapeAttr(product.description)}" />
    <meta property="og:url" content="${escapeAttr(pageUrl)}" />
    <meta property="og:image" content="${escapeAttr(imageUrl)}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttr(title)}" />
    <meta name="twitter:description" content="${escapeAttr(product.description)}" />
    <meta name="twitter:image" content="${escapeAttr(imageUrl)}" />
    <meta http-equiv="refresh" content="0; url=${escapeAttr(targetUrl)}" />
    <script>
      window.location.replace(${JSON.stringify(targetUrl)});
    </script>
  </head>
  <body style="font-family: sans-serif; padding: 2rem; text-align: center; color: #1f1a17;">
    <p>Abrindo <strong>${escapeAttr(product.name)}</strong>...</p>
    <p><a href="${escapeAttr(targetUrl)}">Clique aqui se não redirecionar automaticamente</a></p>
  </body>
</html>
`;

  writeFileSync(join(dir, 'index.html'), html, 'utf8');
}

console.log(`Generated ${PRODUCTS_META.length} static WhatsApp OG pages in dist/p/`);
