# CLAUDE.md — ViajaJunto-Front

Padrões do front do ViajaJunto. Valem para qualquer pessoa ou agente que escreva código aqui.

## Fontes da verdade

| O quê                                                | Onde                                  |
| ---------------------------------------------------- | ------------------------------------- |
| Padrões de código e arquitetura                      | este arquivo                          |
| Visual (cores, tipografia, espaçamento, componentes) | `../viajajunto-design/DESIGN.md`      |
| Contrato da API (rotas, erros, permissões)           | `../ViajaJunto-Back/docs/FRONTEND.md` |
| Regras de negócio vistas pelo front                  | `docs/REGRAS_DE_NEGOCIO.md`           |

O `AGENTS.md` do design system foi escrito para CSS puro. **Neste repo usamos Tailwind e `index.tsx` por pasta.** As regras visuais do `DESIGN.md` continuam valendo.

## Regra permanente: regras de negócio

Em todo pedido, e obrigatoriamente no `/commit` e no `/pr`, verifique se a mudança cria ou altera uma regra de negócio: permissão por papel, validação, cálculo, estado, fluxo ou texto com regra. Se a regra não estiver em `docs/REGRAS_DE_NEGOCIO.md`, sugira registrá-la (ou diga por que não vale) e só edite o doc com aprovação.

## Stack

React 19, Vite 8 e TypeScript (strict). Tailwind v4 com o tema do DS, React Query (`@tanstack/react-query`), oxlint, Prettier, Husky e lint-staged.

## Estrutura

```
src/
  animations/            animações (futuro)
  assets/
  components/<Nome>/     componentes gerais do app
    index.tsx
    hooks/ components/   (opcional, locais ao componente)
  constants/
  hooks/                 hooks globais
  pages/<Tela>/
    index.tsx
    components/          componentes usados só nesta tela
    hooks/
  services/
    api.ts               client base da API
    queryClient.ts
    <dominio>/
      index.ts           funções de request (getTrips, createTrip…)
      types.ts           contratos do back (DTOs e respostas)
      queries.ts         hooks do React Query (useTrips, useCreateTrip…)
  styles/                tokens.css e theme.css (cópias do DS)
  types/                 tipos globais do app (não são contratos da API)
  utils/                 funções puras (cn, formatadores…)
docs/REGRAS_DE_NEGOCIO.md
```

- Um componente usado por mais de uma tela vai para `src/components`. Um componente específico de uma tela vai para `src/pages/<Tela>/components`. Se depois passar a ser usado por outra tela, mova para `src/components`.
- Todo componente e toda página têm a própria pasta com `index.tsx`. Hooks, subcomponentes e utils locais ficam dentro dela.
- Sem barrels: não crie `index.ts` que só reexporta outros arquivos.

## Código

- **Imports**: sempre com o alias `@/` (`@/components/Button`), nunca `./` ou `../`. Ficam todos no topo do arquivo, sem dois imports do mesmo módulo.
- **Componentes**: só funcionais (arrow function + hooks). Nada de class component.
- **Lógica complexa fora do JSX**: estado e efeitos vão para um hook (`useAlgo.ts`), cálculos e transformações vão para `utils/`, e acesso a dados fica em `services/`. O componente só compõe a tela.
- **Dados**: toda requisição passa pelo React Query, com funções e hooks em `services/<dominio>/`. Componente nunca chama `fetch` direto. Dado do servidor não é copiado para `useState`.
- **Tipos**: sem `any` (use `unknown` e refine). Arrays como `T[]`, não `Array<T>`. Contratos do back em `services/<dominio>/types.ts`.
- **Estilo**: só Tailwind, com as classes do tema do DS (`bg-surface`, `text-on-surface`, `rounded-md`, `p-lg`…). Nada de hex, `px` ou raio literal. Para classes condicionais, use `cn()` de `@/utils/cn`.
- **Tokens do DS**: `src/styles/tokens.css` e `src/styles/theme.css` são cópias de `../viajajunto-design/tokens/`. Não edite. Quando o DS mudar, copie de novo.
- **Idioma**: código (nomes de variáveis, funções, arquivos) em inglês. Texto da interface em português do Brasil.
- **Nomes**: pastas de componente e página em `PascalCase`, hooks `useAlgo.ts`, demais arquivos em `camelCase.ts`.

## Lint e formatação

- **oxlint** (`.oxlintrc.json`) cuida das regras de código:
  - alias obrigatório e imports no topo
  - sem duplicados, sem variáveis não usadas, sem `any`
  - `eqeqeq`, `prefer-const`
  - regras de hooks e só componente funcional
  - acessibilidade (`jsx-a11y`)
- **Prettier** (`.prettierrc`) cuida da formatação:
  - aspas simples, e duplas no JSX
  - parênteses sempre na arrow function
  - vírgula final em objetos, arrays e imports, mas nunca nos argumentos
  - no máximo uma linha em branco
  - ordem das classes Tailwind
- O pre-commit roda os dois nos arquivos staged. Nunca use `--no-verify`.

```bash
npm run typecheck     # tsc
npm run lint          # oxlint (avisos também falham)
npm run lint:fix
npm run format        # prettier --write
npm run format:check  # o mesmo que o CI roda
npm run build
```

## Git

- **Fluxo**: `<tipo>/<descricao>` → PR para `staging` (squash) → PR `staging` → `main` (merge commit).
  - `staging` é a branch default e de integração. Toda branch sai dela e volta para ela.
  - `main` é a versão estável e só recebe PR vindo da `staging`.
  - Nunca commite direto na `main` nem na `staging`. As duas são protegidas: exigem PR, 1 aprovação e os checks verdes.
- **Branch**: `<tipo>/<descricao-em-portugues>`, ex.: `feat/tela-viagens`, `fix/redirect-login`.
- **Commit**: Conventional Commits em português, no imperativo e em minúsculas, ex.: `feat: adiciona listagem de viagens`. Tipos: `feat`, `fix`, `refactor`, `style`, `chore`, `docs`, `test`, `perf`, `ci`, `build`.
- **PR**: draft, base `staging`, título `feat: Tela de viagens`, corpo pelo `.github/pull_request_template.md`. O título vira a mensagem do commit no squash, por isso o CI valida o formato.
- **Checks** (obrigatórios para o merge):
  - `.github/workflows/ci.yml`: lint e formatação, typecheck, build, `npm audit` (falha em vulnerabilidade alta ou crítica) e SonarQube (quality gate do SonarCloud, configurado em `sonar-project.properties`)
  - `.github/workflows/pr-rules.yml`: título do PR em Conventional Commits e, na `main`, origem `staging`
- **Comandos do Claude**: `/commit` e `/pr` (em `.claude/commands/`).

## Próximos padrões (a definir quando chegarmos lá)

- Camada HTTP em `services/api.ts`: token, `ApiError` com `status` e `message[]`, e tratamento de 401, 403, 404, 409, 422, 429 e 503 conforme o AGENTS.md do DS
- Query keys por domínio (`tripKeys.detail(id)`) e invalidação após mutations
- `react-router` com paths em `constants/routes.ts`, lazy por página e rota protegida
- Formulários com `react-hook-form` + `zod`
- Variáveis de ambiente validadas em `constants/env.ts`
- Error Boundary global
- Testes com Vitest + Testing Library + MSW
