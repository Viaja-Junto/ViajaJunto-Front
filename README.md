# ViajaJunto - Front-end

Aplicação web do projeto ViajaJunto.

## Stack

- React + Vite + TypeScript (strict, alias `@/` → `src/`), com o React Compiler
- Tailwind CSS v4 com os tokens do design system (`src/styles/`)
- React Router (rotas, com páginas carregadas sob demanda)
- TanStack React Query (cache e estado das requisições), Axios (cliente HTTP) e zod (contratos da API, validados em toda resposta)
- react-hook-form + zod (formulários) e zustand (estado de cliente, como a sessão)
- Motion (animações)
- d3-geo + topojson-client + world-atlas (mapa de países visitados, só no perfil)
- Vitest + Testing Library + MSW (testes)
- oxlint (lint) + Prettier (formatação), rodando no pre-commit via Husky + lint-staged

Os padrões de código, arquitetura, commits e PRs estão em [`CLAUDE.md`](CLAUDE.md). As regras de negócio estão em [`docs/REGRAS_DE_NEGOCIO.md`](docs/REGRAS_DE_NEGOCIO.md), o resumo de cada tela em [`docs/TELAS.md`](docs/TELAS.md) e a arquitetura em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

## Pré-requisitos

- **Node.js 22.23.2** (obrigatório, mesma versão do back). Com o 22.13 o Vitest 5 não consegue iniciar os testes, e antes do 22.13 o Vite 8 não roda.
- npm

A versão exigida está definida em `.nvmrc`. Se você usa [nvm](https://github.com/nvm-sh/nvm), rode `nvm use` dentro desta pasta.

## Como executar

```bash
nvm use
cp .env.example .env
npm install
npm run dev
```

A aplicação sobe por padrão em `http://localhost:5173`.

> Para consumir a API, o back-end precisa estar rodando (por padrão em `http://localhost:3000`).

### Variáveis de ambiente

| Variável                   | Para quê                                                                                            | Padrão fora da produção     |
| -------------------------- | --------------------------------------------------------------------------------------------------- | --------------------------- |
| `VITE_API_URL`             | URL da API, com o prefixo /api                                                                      | `http://localhost:3000/api` |
| `VITE_GOOGLE_AUTH_ENABLED` | Mostra o "Continuar com Google" (`true`/`false`). Só ligue se o back tiver as credenciais do Google | `false`                     |

Elas são validadas na carga do app (`src/constants/env.ts`). No build de produção, variável faltando ou inválida quebra o app na hora, com a causa no console.

## Scripts

```bash
npm run dev           # inicia o servidor de desenvolvimento
npm run build         # compila o projeto para produção
npm run typecheck     # checa os tipos (tsc)
npm run lint          # roda o oxlint (avisos também falham)
npm run lint:fix      # corrige o que o oxlint consegue
npm run format        # formata o código com Prettier
npm run format:check  # confere a formatação (usado no CI)
npm run test          # roda os testes
npm run test:coverage # testes com cobertura (usado no CI)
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

O front-end está pronto para ser publicado na Vercel (build padrão do Vite), mas nenhum deploy ou configuração de conta foi feito até o momento. Ao configurar:

1. Defina `VITE_API_URL` nas variáveis de ambiente do projeto na Vercel.
2. Adicione o domínio do front ao `CORS_ORIGINS` do back-end.

O `vercel.json` já faz toda rota cair no `index.html` (sem 404 ao recarregar uma página), guarda os arquivos de `assets/` em cache e envia headers de segurança.

## Observações

A tela inicial (Descobrir) está pronta, com os rankings de destinos e pontos turísticos, além de entrar, criar conta e sair. As contas do seed do back usam a senha `viaja-junto-demo`. O CI roda em todo PR para `staging` e `main` (veja [Fluxo de branches](#fluxo-de-branches)).
