# Marketplace / Angular

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Marketplace multi-vendedor em Angular 19 + Tailwind: site público (produtos de várias lojas, página da loja, carrinho agrupado por loja) e painel do vendedor/admin com dashboard (vendas, comissões, repasses), produtos, pedidos, vendedores (aprovar/comissão), repasses e avaliações. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Produtos de várias lojas + página da loja
- Carrinho agrupado por loja
- Vendedores: aprovar, suspender, comissão
- Dashboard: vendas, comissões e repasses
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Produtos: Multi-loja e filtros
- Loja: Vitrine do vendedor
- Pedidos: Status e repasses
- Dashboard: Vendas e comissões

## Stack

- Angular 19
- TypeScript
- Tailwind CSS v4
- Transloco
- ApexCharts
- RxJS

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `vendedor@market.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/app/
├── components/  app, layout, marketplace, ui
├── core/  guards, services
├── data/
├── lib/
├── pages/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/marketplace-react
- Vue 3: https://github.com/danilo62x/marketplace-vue3
- Laravel 11: https://github.com/danilo62x/marketplace-laravel
- HTML estático: https://github.com/danilo62x/marketplace-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
