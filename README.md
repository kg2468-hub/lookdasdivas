# Look das Divas — E-commerce de Moda Feminina

Vitrine editorial e base modular para o e-commerce **Look das Divas** (roupas femininas, bolsas, calçados, colares e acessórios).

## Arquitetura por Blocos e Quarentena

Cada domínio da interface funciona como um módulo independente protegido por [`ModuleBoundary`](src/core/quarantine/ModuleBoundary.tsx):

- Se um bloco específico apresentar erro inesperado, **apenas ele** entra em estado de pausa elegante com botão de tentativa.
- O restante da vitrine continua funcionando normalmente.
- O incidente é registrado em [`errorTelemetry.ts`](src/core/quarantine/errorTelemetry.ts) (pronto para envio a API de observabilidade/Sentry no back-end).
- Você pode testar o fluxo em **Menu → Status dos módulos → Simular falha isolada**.

## Principais Recursos da Vitrine

- **Hero Banner rotativo no topo (full-bleed):** troca automática, arraste/swipe no celular e computador, clique direto na campanha, degradê inferior suave e botões flutuantes (Menu à esquerda, Lupa + Login + Sacola à direita).
- **Pesquisa inteligente expansiva:** ao clicar na lupa, a barra expande em tela branca, tolera erros de digitação, letras faltando, ausência de acentos e sinônimos em inglês/português (`src/core/search/fuzzySearch.ts`).
- **Links dinâmicos por peça (WhatsApp):** cada produto possui URL própria (`?produto=<slug>`). Copiar e enviar no WhatsApp abre exatamente a peça selecionada.
- **Dois fluxos de conversão:** compra direta no site (com login obrigatório para adicionar/comprar e comentar) ou envio direto para o WhatsApp da loja.
- **Navegação aberta:** visitantes podem explorar catálogo, cores, tamanhos e avaliações reais sem login.
- **Ícones profissionais:** utiliza `@phosphor-icons/react` em traço fino (`light`), sem emojis.
- **Responsividade fluida:** escala pensada de celulares (`360px`) até telas ultrawide e TVs 75" (`4K`).

## Segurança desde o início

- Content Security Policy (CSP) configurada no `index.html`.
- Sanitização de textos, buscas, slugs e mensagens de WhatsApp em `src/core/security/sanitize.ts`.
- Nenhuma senha é armazenada no navegador; autenticação real deverá usar sessão HTTP-only / OAuth no back-end.
- Preços, cupons, descontos, estoque e cálculo de frete por quilometragem deverão ser sempre validados no servidor na etapa de back-end.

## Executar localmente

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
```
