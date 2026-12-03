# Regras de negócio — ViajaJunto-Front

Regras de produto que o front impõe ou exibe. O contrato da API (rotas, payloads, códigos de erro) fica em `ViajaJunto-Back/docs/FRONTEND.md`. Aqui fica o **comportamento**: quem pode fazer o quê, o que aparece e quando.

**Como manter**: cada regra é um item curto e verificável. Ao mudar uma regra no código, atualize o item no mesmo PR. O `/commit` e o `/pr` conferem isso.

## Geral

- Valores calculados vêm sempre da API e nunca são recalculados no front: `averageRating`, `reviewCount`, `planned`, `remaining` e saldos.
- A única conta feita no front é a distância entre paradas: haversine sobre `latitude`/`longitude`, arredondada em km e sempre rotulada "em linha reta".
- Dinheiro é formatado em pt-BR na moeda da viagem (`trip.currency`). Datas em pt-BR, com intervalos no formato `12–18 dez 2026`.
- Toda ação que muda dados confirma com um toast embaixo, repetindo o verbo do botão ("Despesa adicionada", "Parada salva"); falha de ação de menu avisa no toast também ("Não deu para remover a despesa. Tente de novo."). O toast some em 4 segundos, e no máximo 3 aparecem juntos.

## Descobrir (Home)

- A Home é pública: não exige login.
- Mostra até 6 destinos (`GET /destinations/top`) e até 8 pontos turísticos (`GET /tourist-spots/top`) mais bem avaliados. A ordem e o filtro (só lugares com avaliação) vêm da API; o front não reordena nem filtra.
- Nota exibida com uma casa decimal em pt-BR (`4,8`), seguida da contagem (`1 avaliação`, `12 avaliações`). Lugar sem nota mostra "Sem avaliações".
- Lugar sem `photoUrl` mostra o ícone de local sobre fundo cinza, no mesmo tamanho da foto.
- Os cartões de destino e de ponto turístico abrem páginas públicas (`/destinos/:id` e `/pontos/:id`) com os dados, a nota da API e as avaliações mais recentes. A página do destino lista os pontos publicados dele, por nome.
- Quem entrou sugere destinos (nome, país, categoria, descrição) e pontos turísticos (nome, destino opcional, cidade, estado, país, categoria, endereço, descrição), com foto opcional (JPEG, PNG ou WebP, até 5 MB). A sugestão entra "Em análise"; se a foto não subir, ela segue sem foto e a pessoa é avisada.
- "Minhas sugestões" mostra o status de cada uma ("Em análise", "Publicada" ou "Recusada", com o motivo). Sugestão em análise ou recusada pode ser apagada; publicada, não.
- "Moderação" (menu da conta, só para admin) lista o que está em análise. Aprovar publica no Descobrir; recusar exige um motivo (3 a 500 caracteres), que vai para quem sugeriu.
- "Buscar lugares" (lupa no topo) procura destinos ou pontos turísticos publicados pelo nome, com filtro de categoria, e mostra até 30 resultados. Pontos vêm por nome quando há busca e pelas notas quando não há. A busca fica na URL. No celular e no tablet a lupa abre a tela de busca; a partir de 1024px, a lupa (ou a tecla "/") abre o campo na própria barra, e o Enter leva para a tela já com o termo (vazio, só abre a tela). Esc ou sair do campo vazio fecha.
- As telas que não estão na barra do topo têm "Voltar" (inclusive entrar e criar conta): volta para a tela anterior do app, ou para a tela de origem quando a pessoa abriu o link direto.
- Quem entrou salva destinos e pontos turísticos pelo coração (nos cartões e nas páginas de lugar) e vê os salvos em "Favoritos", que entra na navegação. Visitante não vê o coração. Salvar ou tirar confirma com um toast; se a API falhar, o coração volta e o toast avisa.
- Quem entrou vê "Sua próxima viagem": a viagem não concluída, com data de ida, que começa mais cedo a partir de hoje (inclui a que está acontecendo). Sem nenhuma assim, o cartão não aparece.
- "Explore destinos" mostra os mais bem avaliados ou os destinos publicados de uma categoria (Cidade, Praia, Natureza, Cultural), em ordem alfabética, até 6.

## Avaliações

- As páginas de destino e de ponto turístico têm "Sua avaliação": nota de 1 a 5 estrelas (obrigatória) e comentário opcional (até 2000 caracteres). Depois de publicada, a pessoa edita ou apaga (com confirmação). A nota média e as recentes vêm da API e se atualizam na hora.
- Ponto turístico: uma avaliação por pessoa (409 vira "Você já avaliou este ponto"). Quem cadastrou o ponto não pode avaliá-lo: o botão nem aparece.
- No ponto, a avaliação pode levar o dia da visita (opcional, até hoje), mostrado como "Visitou em 20 nov 2026". Depois de escolhido, o dia só troca por outro: a API não aceita apagar. Destino não tem dia da visita.
- Destino: só quem concluiu uma viagem que passou por ele pode avaliar. O front não sabe isso antes; o convite explica a regra e o 403 vira "Só quem concluiu uma viagem que passou por este destino pode avaliá-lo".
- Visitante vê "Entrar para avaliar", que volta para o lugar depois do login.
- Apagar o comentário na edição manda o texto vazio; a nota fica.

## Membros e papéis

- Ações não permitidas pelo papel ficam **escondidas**, não desabilitadas sem explicação.
- `VIEWER` só lê roteiro, atividades, orçamento e despesas.
- `EDITOR` edita roteiro, atividades, orçamento e despesas. Não vê "Convidar", "Membros › gerenciar" nem "Excluir viagem".
- `OWNER` pode tudo.
- Usuário com `role === 'ADMIN'` em `/auth/me` vê "Moderação" na navegação.
- Todo membro vê "Quem vai": o dono ("Criou a viagem") e os convidados ("Pode editar" ou "Só acompanha").
- Só o dono convida: vê o código de convite (8 letras e números, sem I, L, O, 0 e 1) e o link com o código. Gerar outro código pede confirmação; o anterior para de funcionar, e quem já entrou continua na viagem.
- Quem entra pelo código chega como "Só acompanha" (`VIEWER`). Código digitado em minúsculas ou com espaços é aceito.
- O dono também adiciona direto quem já tem conta: busca pelo nome ou e-mail (a partir de 2 letras, até 8 resultados), escolhe o papel ("Só acompanha" vem marcado) e a pessoa entra na hora. Quem já está na viagem não aparece na busca; se aparecer (ex.: entrou nesse meio-tempo), o 409 vira "Essa pessoa já está na viagem".
- Só o dono troca o papel de um convidado (editar ou só acompanhar) ou remove alguém da viagem. Remover pede confirmação; para voltar, a pessoa precisa de um novo convite.

## Viagens

- Status: `PLANNING` aparece como "Planejando", `CONFIRMED` como "Confirmada" e `COMPLETED` como "Concluída".
- "Suas viagens" (`/viagens`) exige login e lista só as viagens de que a pessoa é membro, 20 por vez ("Mostrar mais").
- O filtro por status (Todas, Planejando, Confirmadas, Concluídas) fica na URL (`?status=`). Status inválido na URL mostra todas.
- Viagem em planejamento com data de ida mostra a contagem: "Planejando, faltam N dias", "falta 1 dia" ou "começa hoje". É contada em dias a partir de hoje (fuso da pessoa); sem data, ou com a ida já passada, mostra só "Planejando".
- Na lista, o papel aparece ao lado das datas: "você pode editar" (`EDITOR`) e "só leitura" (`VIEWER`). O dono não leva rótulo.
- Na lista, cada viagem mostra as fotos das primeiras paradas (até 3) e a rota pelos nomes das paradas, na ordem do roteiro. Viagem sem paradas mostra "Roteiro em aberto".
- Viagem sem datas mostra "Sem data"; com uma só, "A partir de …" ou "Até …".
- As datas da viagem vêm da API à meia-noite UTC e são mostradas em UTC, para não mudarem de dia por causa do fuso.
- Nova viagem: nome de 2 a 120 caracteres, ida e volta opcionais (a volta não pode ser antes da ida) e moeda padrão Real (BRL). Datas e moeda podem mudar depois.
- Ao criar uma viagem, a lista volta para "Todas", para a nova aparecer.
- Ida e volta são escolhidas num calendário só: escolhida a ida, ele segue para a volta e marca os dias entre as duas. Escolher a volta antes da ida faz desse dia a nova ida; escolher a ida depois da volta apaga a volta.
- A página da viagem (`/viagens/:id`) só abre para quem é membro. Para os outros (ou se ela foi apagada), a API responde 404 e a tela diz que não encontrou a viagem.
- Qualquer membro baixa a viagem para a agenda ("Adicionar à agenda", arquivo `.ics` com as paradas e as atividades com data). Baixar de novo atualiza os eventos, sem duplicar.
- A página da viagem tem as abas Roteiro, Despesas, Orçamento e Pessoas, guardadas na URL (`?aba=`).
- Só o dono edita a viagem (nome, descrição, datas, status e moeda) e a apaga. Apagar pede confirmação, some com tudo da viagem para todo mundo e leva para "Suas viagens".
- A página da viagem mostra uma galeria com as fotos dos destinos do roteiro (até 3, na ordem, sem repetir destino) e a rota com os km em linha reta entre as paradas. Sem paradas, nem a galeria nem a rota aparecem. Durante a viagem, a parada do dia (hoje entre a chegada e a saída) mostra "Você está aqui".

## Roteiro e atividades

- O roteiro aparece na ordem que a API devolve. Parada nova entra no fim.
- Dono e editor mudam a ordem pelo menu da parada ("Subir no roteiro", "Descer no roteiro"): o front manda a ordem nova de todas as paradas e a API renumera. A primeira não sobe e a última não desce.
- "Editar parada" muda a chegada, a saída e as anotações (até 2000 caracteres). O destino não muda: para trocar a cidade, remove e adiciona outra. Campo vazio apaga o valor.
- Cada parada mostra "Parada N" e, a partir da segunda, a distância em linha reta desde a anterior ("Parada 2, 80 km em linha reta"). Se um dos destinos não tem coordenadas, a distância não aparece.
- Nova parada: o destino é buscado pelo nome (a partir de 2 letras, só destinos publicados). Chegada e saída são opcionais, ficam dentro das datas da viagem e a saída não pode ser antes da chegada.
- Remover uma parada pede confirmação, porque as atividades planejadas para ela saem junto.
- Só atividades `PENDING` recebem a tag "em aberto".
- Cada parada lista as atividades em ordem cronológica (como a API devolve), com horário e dia, ponto turístico, duração e custo por pessoa ("Grátis" quando 0, "Sem preço" quando vazio).
- Nova atividade: o ponto turístico tem que ser um publicado do destino da parada, e o dia sai dos dias da estadia (chegada até saída). Dia e horário vão juntos, ou os dois ficam em branco; parada sem datas não oferece dia. Duração e custo por pessoa são opcionais.
- Atividade nova entra "em aberto" (`PENDING`). Dono e editor editam, marcam como confirmada, voltam para "em aberto" ou removem; quem só acompanha não vê essas ações.
- "Editar atividade" muda dia e horário, duração e custo; o ponto turístico não muda. Campo vazio apaga o valor. Horário ou duração fora das opções (ex.: 10:15) aparece como está.
- Criar, editar ou remover atividade atualiza o orçamento (o planejado soma os custos).

## Orçamento e despesas

- "Orçamento do grupo" mostra o total, o já gasto, o planejado (atividades) e o livre, todos calculados pela API. Avisa quando o planejado passa do total e quantas atividades ainda não têm custo previsto.
- Dono e editor definem e mudam o total do orçamento; quem só acompanha só vê.
- Despesa: descrição (até 200 caracteres), valor maior que zero, quem pagou (alguém da viagem), dia opcional (dentro das datas da viagem) e categoria opcional. Divisão "Igual": em partes iguais entre as pessoas marcadas (pelo menos uma; todas vêm marcadas, e quem está logado vem como quem pagou). Divisão "Valores diferentes": um valor para cada pessoa (quem fica em branco não entra), e a soma precisa dar exatamente o valor da despesa; enquanto a pessoa digita, a tela mostra quanto falta ou quanto passou.
- Dono e editor adicionam, editam e removem despesas; quem só acompanha só vê.
- Na edição de despesa, a categoria e o dia já escolhidos só trocam por outro valor: a API não apaga esses campos, então a opção "sem" não aparece.
- "Acerto de contas" mostra o saldo de cada um (recebe, deve ou quite) e quem paga quem, com o menor número de transferências. Os valores vêm da API.

## Conta e sessão

- O cadastro pede nome (2 a 80 caracteres), e-mail e senha (8 a 72 caracteres). Quem cria a conta já entra.
- A sessão dura 1 hora. Quando ela vence, ou quando a API recusa o token (401), a pessoa vai para o login e, depois de entrar, volta à rota onde estava.
- "Sair" encerra a sessão em todos os dispositivos da conta, não só no atual.
- Quem já entrou e abre o login ou o cadastro vai direto para a rota de volta, ou para a Home.
- "Continuar com Google" só aparece quando o back tem o login com Google configurado.
- "Seu perfil" (menu da conta) muda o nome (2 a 80 caracteres) e o e-mail. E-mail que já é de outra conta não é aceito.
- O perfil mostra os países das viagens concluídas num mapa-múndi (pintados de laranja, pelo `countryCode` da API) e numa lista com quantas viagens em cada um (calculado pela API). País sem código ou que não existe no mapa só aparece na lista.
- Apagar a conta pede confirmação e encerra a sessão. Quem ainda é dono de alguma viagem precisa apagá-las antes (a API recusa com 409).
- O sino do topo mostra quantas notificações não foram lidas (acima de 9, "9+") e confere a cada minuto. O painel mostra as 20 mais recentes e "Ver todas" abre a tela "Notificações" (`/notificacoes`), que carrega de 20 em 20 com "Mostrar mais". As não lidas vêm primeiro (ordem da API). Abrir uma marca como lida e leva para a viagem dela; as de moderação levam para "Minhas sugestões". "Marcar todas como lidas" zera o número.
- Os textos das notificações são montados no front, em pt-BR, a partir do tipo e dos dados que a API manda (a API não manda o texto). Tipo novo que o front não conhece aparece como "Novidade em <viagem>".
