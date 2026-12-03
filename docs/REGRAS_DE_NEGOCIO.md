# Regras de negócio — ViajaJunto-Front

Regras de produto que o front impõe ou exibe. O contrato da API (rotas, payloads, códigos de erro) fica em `ViajaJunto-Back/docs/FRONTEND.md`. Aqui fica o **comportamento**: quem pode fazer o quê, o que aparece e quando.

**Como manter**: cada regra é um item curto e verificável. Ao mudar uma regra no código, atualize o item no mesmo PR. O `/commit` e o `/pr` conferem isso.

## Geral

- Valores calculados vêm sempre da API e nunca são recalculados no front: `averageRating`, `reviewCount`, `planned`, `remaining` e saldos.
- A única conta feita no front é a distância entre paradas: haversine sobre `latitude`/`longitude`, arredondada em km e sempre rotulada "em linha reta".
- Dinheiro é formatado em pt-BR na moeda da viagem (`trip.currency`). Datas em pt-BR, com intervalos no formato `12–18 dez 2026`.

## Descobrir (Home)

- A Home é pública: não exige login.
- Mostra até 6 destinos (`GET /destinations/top`) e até 8 pontos turísticos (`GET /tourist-spots/top`) mais bem avaliados. A ordem e o filtro (só lugares com avaliação) vêm da API; o front não reordena nem filtra.
- Nota exibida com uma casa decimal em pt-BR (`4,8`), seguida da contagem (`1 avaliação`, `12 avaliações`). Lugar sem nota mostra "Sem avaliações".
- Lugar sem `photoUrl` mostra o ícone de local sobre fundo cinza, no mesmo tamanho da foto.

## Membros e papéis

- Ações não permitidas pelo papel ficam **escondidas**, não desabilitadas sem explicação.
- `VIEWER` só lê roteiro, atividades, orçamento e despesas.
- `EDITOR` edita roteiro, atividades, orçamento e despesas. Não vê "Convidar", "Membros › gerenciar" nem "Excluir viagem".
- `OWNER` pode tudo.
- Usuário com `role === 'ADMIN'` em `/auth/me` vê "Moderação" na navegação.

## Viagens

- Status: `PLANNING` aparece como "Planejando", `CONFIRMED` como "Confirmada" e `COMPLETED` como "Concluída".

## Roteiro e atividades

- Só atividades `PENDING` recebem a tag "em aberto".

## Orçamento e despesas

<!-- a preencher -->

## Conta e sessão

- O cadastro pede nome (2 a 80 caracteres), e-mail e senha (8 a 72 caracteres). Quem cria a conta já entra.
- A sessão dura 1 hora. Quando ela vence, ou quando a API recusa o token (401), a pessoa vai para o login e, depois de entrar, volta à rota onde estava.
- "Sair" encerra a sessão em todos os dispositivos da conta, não só no atual.
- Quem já entrou e abre o login ou o cadastro vai direto para a rota de volta, ou para a Home.
- "Continuar com Google" só aparece quando o back tem o login com Google configurado.
