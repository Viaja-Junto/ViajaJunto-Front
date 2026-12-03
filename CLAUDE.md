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

React 19, Vite 8 e TypeScript (strict). Tailwind v4 com o tema do DS, React Query (`@tanstack/react-query`), Motion (`motion`) para animações, oxlint, Prettier, Husky e lint-staged.

## Estrutura

```
src/
  animations/            presets.ts (movimento do DS) e MotionProvider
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
- **Funções com `function`, sempre**: componentes, páginas, hooks, services e utils são declarados com `function` (`function Home() { return (...); }`, `function useTrips() {}`, `function formatRating() {}`), nunca `const nome = () => ...`. Nada de class component. O lint barra tudo isso (`func-style`, `react/function-component-definition` e `react/prefer-function-component`). Arrow só em callback inline (`onClick={() => ...}`, `.map((item) => ...)`) e em propriedade de objeto.
- **Lógica complexa fora do JSX**: estado e efeitos vão para um hook (`useAlgo.ts`), cálculos e transformações vão para `utils/`, e acesso a dados fica em `services/`. O componente só compõe a tela.
- **Dados**: toda requisição passa pelo React Query, com funções e hooks em `services/<dominio>/`. Componente nunca chama `fetch` direto. Dado do servidor não é copiado para `useState`.
- **Tipos**: sem `any` (use `unknown` e refine). Arrays como `T[]`, não `Array<T>`. Contratos do back em `services/<dominio>/types.ts`.
- **Estilo**: só Tailwind, com as classes do tema do DS (`bg-surface`, `text-on-surface`, `rounded-md`, `p-lg`…). Nada de hex, `px` ou raio literal. Para classes condicionais, use `cn()` de `@/utils/cn`.
- **Tipografia e sombras**: use `type-*` (`type-display`, `type-headline-lg`, `type-title`, `type-body`, `type-label`, `type-number`…) e `shadow-card`, `shadow-hover` e `shadow-float`. Eles vêm de `src/styles/utilities.css`, que só expõe as variáveis `--vj-*`. Não use `text-*`/`font-*` do tema para tipografia: eles não trazem altura de linha.
- **Tokens do DS**: `src/styles/tokens.css` e `src/styles/theme.css` são cópias de `../viajajunto-design/tokens/`. Não edite. Quando o DS mudar, copie de novo.
- **Ícones**: `lucide-react`, `strokeWidth={1.75}`, 18–20px, com `aria-hidden` quando houver texto ao lado. Botão só com ícone exige `aria-label`.
- **Loading é obrigatório**: todo componente que consome API (ou qualquer coisa assíncrona) trata o carregamento. Não existe tela ou botão que "congela" sem feedback.
  - **Leitura (query)**: skeleton com a forma final do conteúdo enquanto `isPending`. Nada de spinner de página inteira nem tela em branco.
  - **Skeleton fiel**: a troca do skeleton pelo conteúdo não pode mexer no layout.
    - Cada cartão com dados tem um `<Nome>Skeleton` que importa as mesmas classes de layout do cartão (`<Nome>/styles.ts`).
    - Cada texto vira `<SkeletonText typography="type-*">` com a mesma tipografia do texto real, que dá a altura de linha exata.
    - Blocos (foto, miniatura) usam `<Skeleton>` com o mesmo tamanho e raio.
    - Ao mudar o cartão, mude o skeleton junto. O teste do skeleton compara as classes com as do cartão.
  - **Ação (mutation, envio de formulário, "Tentar de novo")**: `<Button loading={isPending}>`, que mostra o spinner, bloqueia novos cliques e marca `aria-busy`.
  - **Vazio**: `EmptyState`, com frase útil e a ação principal quando houver.
  - **Erro**: `ErrorState`, que traduz o `ApiError` e oferece "Tentar de novo" com `retrying={isFetching}`.
- **Animações** (Motion: `import * as m from 'motion/react-m'` e use `m.div`, `m.ul`…, nunca `motion.*`, que traz a biblioteca inteira; o `MotionProvider` já está no app):
  - Use os presets de `@/animations/presets`, nunca durações e curvas soltas: `fadeRise` (aparece subindo 8px), `staggerList` (40ms entre itens), `EASE` e `DURATION*` (espelham `--vj-ease` e `--vj-duration*`).
  - **Onde**: entrada de listas que acabaram de carregar (só se passaram pelo skeleton; vindas do cache, aparecem direto), fade das fotos ao carregar (o `PlacePhoto` já faz), reveal único do título da página e transições de estado (abrir diálogo, toast, trocar aba).
  - **Como**: curto (140–240ms) e com pouco deslocamento. Movimento serve para orientar, não para enfeitar.
  - **Não faça**: mola que quica, parallax, scroll-jacking, entrada em cada elemento da tela, contadores girando, brilho ou degradê animado decorativo. É o que dá cara de IA.
  - `prefers-reduced-motion` é respeitado pelo `MotionProvider` (`reducedMotion="user"`). Em CSS, use `motion-reduce:`.
  - Este padrão substitui a linha do `DESIGN.md` que dizia que "a única animação de entrada é a linha da jornada". Ela foi escrita quando só existia o protótipo de uma tela.
- **Idioma**: código (nomes de variáveis, funções, arquivos) em inglês. Texto da interface em português do Brasil.
- **Nomes**: pastas de componente e página em `PascalCase`, hooks `useAlgo.ts`, demais arquivos em `camelCase.ts`.

## Lint e formatação

- **oxlint** (`.oxlintrc.json`) cuida das regras de código:
  - alias obrigatório e imports no topo
  - sem duplicados, sem variáveis não usadas, sem `any`
  - `eqeqeq`, `prefer-const`
  - regras de hooks, tudo com `function` e nada de class component
  - acessibilidade (`jsx-a11y`)
- **Prettier** (`.prettierrc`) cuida da formatação:
  - aspas simples, e duplas no JSX
  - parênteses sempre na arrow function
  - vírgula final em objetos, arrays e imports, mas nunca nos argumentos
  - no máximo uma linha em branco
  - ordem das classes Tailwind
- O pre-commit roda os dois nos arquivos staged. Nunca use `--no-verify`.

## Testes

- **Stack**: Vitest + Testing Library + MSW (`src/test/`: `setup.ts`, `server.ts` com os handlers padrão da API, `fixtures.ts` com `build*()` e `render.tsx` com `renderWithProviders`).
- **Onde**: ao lado do que testa, como `index.test.tsx` na pasta do componente e `format.test.ts` ao lado de `format.ts`.
- **O quê**:
  - Todo componente, página, hook, service e util novo entra com teste.
  - Páginas testam os estados de carregando, sucesso, vazio e erro com a API mockada pelo MSW. Para sobrescrever uma resposta, use `server.use(http.get(apiUrl('/rota'), ...))`.
  - Requisição sem handler quebra o teste (`onUnhandledFrame: 'error'`).
- **Como**: busque por papel e nome acessível (`getByRole('button', { name: 'Salvar' })`), não por classe ou `data-testid`. Interação com `userEvent`.
- **Cobertura**: o quality gate do SonarCloud exige **80% no código novo**. O CI roda `npm run test:coverage` e envia o `coverage/lcov.info` para o Sonar.

```bash
npm run typecheck     # tsc
npm run lint          # oxlint (avisos também falham)
npm run lint:fix
npm run format        # prettier --write
npm run format:check  # o mesmo que o CI roda
npm run test          # vitest
npm run test:watch
npm run test:coverage # o mesmo que o CI roda antes do Sonar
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
  - `.github/workflows/ci.yml`: lint e formatação, typecheck, build, `npm audit` (falha em vulnerabilidade alta ou crítica) e SonarQube (testes com cobertura + quality gate do SonarCloud, configurado em `sonar-project.properties`)
  - `.github/workflows/pr-rules.yml`: título do PR em Conventional Commits e, na `main`, origem `staging`
- **Comandos do Claude**: `/commit` e `/pr` (em `.claude/commands/`).

## Próximos padrões (a definir quando chegarmos lá)

- Camada HTTP: `services/api.ts` já tem `ApiError` (`status`, `messages`, `retryAfter`) e o `queryClient` não repete erro 4xx. Falta o token e o redirecionamento no 401
- Query keys: já seguem o padrão `<dominio>Keys` em `services/<dominio>/queries.ts`. Falta definir a invalidação após mutations
- Rotas: `react-router` com paths em `constants/routes.ts` e layout em `components/AppLayout`. Falta lazy por página e rota protegida
- Formulários com `react-hook-form` + `zod`
- Variáveis de ambiente validadas em `constants/env.ts`
- Error Boundary global
