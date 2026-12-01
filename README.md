# ViajaJunto - Front-end

Aplicação web do projeto ViajaJunto.

## Stack

- React + Vite + TypeScript (strict, alias `@/` → `src/`)
- Tailwind CSS v4 com os tokens do design system (`src/styles/`)
- TanStack React Query (requisições)
- oxlint (lint) + Prettier (formatação), rodando no pre-commit via Husky + lint-staged

Os padrões de código, arquitetura, commits e PRs estão em [`CLAUDE.md`](CLAUDE.md). As regras de negócio estão em [`docs/REGRAS_DE_NEGOCIO.md`](docs/REGRAS_DE_NEGOCIO.md).

## Pré-requisitos

- **Node.js >= 22.13.0** (obrigatório). Versões anteriores, incluindo `22.11.0` e `22.12.0`, não são compatíveis com o Vite 8.
- npm

A versão exigida está definida em `.nvmrc`. Se você usa [nvm](https://github.com/nvm-sh/nvm), rode `nvm use` dentro desta pasta.

## Como executar

```bash
cd frontend
nvm use
cp .env.example .env
npm install
npm run dev
```

A aplicação sobe por padrão em `http://localhost:5173`.

> Para consumir a API, o back-end precisa estar rodando (por padrão em `http://localhost:3000`). Confira a variável de ambiente correspondente no `.env`.

## Scripts

```bash
npm run dev           # inicia o servidor de desenvolvimento
npm run build         # compila o projeto para produção
npm run typecheck     # checa os tipos (tsc)
npm run lint          # roda o oxlint (avisos também falham)
npm run lint:fix      # corrige o que o oxlint consegue
npm run format        # formata o código com Prettier
npm run format:check  # confere a formatação (usado no CI)
```

## Deploy (Vercel)

O front-end está pronto para ser publicado na Vercel (build padrão do Vite), mas nenhum deploy ou configuração de conta foi feito até o momento.

## Observações

Estrutura, padrões e ferramentas estão configurados. Nenhuma tela ou funcionalidade foi implementada ainda. O CI (`.github/workflows/ci.yml`) roda typecheck, lint, formatação e build em todo PR.
