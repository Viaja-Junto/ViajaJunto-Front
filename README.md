# ViajaJunto - Front-end

Aplicação web do projeto ViajaJunto.

## Stack

- React + Vite + TypeScript (strict, alias `@/` → `src/`)
- Tailwind CSS v4 com os tokens do design system (`src/styles/`)
- TanStack React Query (requisições)
- oxlint (lint) + Prettier (formatação), rodando no pre-commit via Husky + lint-staged

Os padrões de código, arquitetura, commits e PRs estão em [`CLAUDE.md`](CLAUDE.md). As regras de negócio estão em [`docs/REGRAS_DE_NEGOCIO.md`](docs/REGRAS_DE_NEGOCIO.md).

## Pré-requisitos

- **Node.js 22.23.2** (obrigatório, mesma versão do back). Com o 22.13 o Vitest 5 não consegue iniciar os testes, e antes do 22.13 o Vite 8 não roda.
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

## Fluxo de branches

```
feat/minha-tarefa ──(PR, squash)──▶ staging ──(PR, merge commit)──▶ main
```

- **`staging`** (branch default): integração. Recebe PRs das branches de tarefa com **squash**.
- **`main`**: versão estável. Só recebe PR vindo da `staging`, com **merge commit**.
- As duas branches são protegidas: nada de push direto, todo PR precisa de **1 aprovação** e dos checks verdes:
  - lint e formatação, typecheck, build, auditoria de dependências (`npm audit`) e quality gate do SonarCloud
  - título do PR em Conventional Commits (ex.: `feat: Tela de viagens`), que vira a mensagem do commit no squash
  - na `main`, PR vindo da `staging`

Detalhes de nomes de branch, commits e PRs estão em [`CLAUDE.md`](CLAUDE.md#git).

## Deploy (Vercel)

O front-end está pronto para ser publicado na Vercel (build padrão do Vite), mas nenhum deploy ou configuração de conta foi feito até o momento.

## Observações

Estrutura, padrões e ferramentas estão configurados. Nenhuma tela ou funcionalidade foi implementada ainda. O CI roda em todo PR para `staging` e `main` (veja [Fluxo de branches](#fluxo-de-branches)).
