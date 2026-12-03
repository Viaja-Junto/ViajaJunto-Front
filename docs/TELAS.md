# Telas do ViajaJunto

Um resumo de cada tela do front: para que serve e o que dá para fazer nela.

**Legenda:**

- 🔓 Aberta a qualquer pessoa.
- 🔒 Precisa de login.
- 🛡️ Só para administrador.

## Em todas as telas

- **Barra do topo:** Descobrir, Viagens e Favoritos. No celular, Favoritos fica no menu da conta.
- **Lupa:** no celular abre a tela de busca. No computador, abre o campo na própria barra (atalho `/`).
- **Sino:** quantas notificações não foram lidas e as mais recentes.
- **Menu da conta:** perfil, minhas sugestões, moderação (só admin) e sair.
- **Confirmações:** toda ação que muda dados mostra um aviso rápido embaixo ("Despesa adicionada").

## Descobrir e lugares

### Descobrir (Home) 🔓 `/`

Porta de entrada do app.

- Fotos dos lugares mais bem avaliados.
- Para quem entrou, o cartão "Sua próxima viagem".
- "Explore destinos": os mais bem avaliados ou por estilo (Cidade, Praia, Natureza, Cultural).
- Pontos turísticos em destaque.
- Coração para salvar nos favoritos.

### Buscar lugares 🔓 `/buscar`

- Procura destinos ou pontos turísticos pelo nome.
- Filtra por categoria.
- A busca fica no endereço, então dá para mandar o link.

### Página do destino 🔓 `/destinos/:id`

- Foto, país, categoria, descrição e a nota média.
- Os pontos turísticos do destino.
- As avaliações mais recentes.
- "Sua avaliação": só quem concluiu uma viagem que passou pelo destino pode avaliar.

### Página do ponto turístico 🔓 `/pontos/:id`

- Foto, endereço, nota e o destino a que pertence.
- As avaliações mais recentes.
- "Sua avaliação": nota, comentário e o dia da visita. É uma avaliação por pessoa, e quem cadastrou o ponto não avalia.

### Sugerir lugar 🔒 `/sugerir`

- Sugere um destino ou ponto turístico novo, com foto opcional.
- A sugestão fica "Em análise" até um admin olhar.

### Minhas sugestões 🔒 `/minhas-sugestoes`

- O status de cada sugestão: em análise, publicada ou recusada (com o motivo).
- Dá para apagar as que não foram publicadas.

### Moderação 🛡️ `/moderacao`

- Fila do que está em análise.
- O admin aprova (publica no Descobrir) ou recusa, explicando o motivo.

## Viagens

### Suas viagens 🔒 `/viagens`

- Lista as viagens da pessoa, com capa de fotos e o seu papel em cada uma.
- Filtro por status: planejando, confirmadas, concluídas.
- "Nova viagem": nome, datas e moeda.
- "Entrar com código": abre a tela de convite.

### Entrar numa viagem 🔒 `/viagens/entrar`

- Entra numa viagem pelo código de convite.
- O link de convite já chega com o código preenchido.

### Página da viagem 🔒 `/viagens/:id`

O centro do app. No topo ficam a galeria de fotos, a jornada (a linha da rota com os km entre as paradas), o botão "Adicionar à agenda" (baixa um `.ics` para Google Agenda, Apple ou Outlook) e, só para o dono, editar e apagar a viagem.

Abaixo, quatro abas (a aba fica no endereço):

- **Roteiro:**
  - paradas em ordem: adicionar, editar datas e anotações, subir, descer, remover;
  - em cada parada, as atividades (pontos turísticos com dia, horário, duração e custo): adicionar, editar, confirmar, remover.
- **Despesas:**
  - quem pagou o quê, dividido igual ou com um valor para cada pessoa;
  - saldo de cada um e o acerto de contas (quem paga quem).
- **Orçamento:** total do grupo, quanto já foi gasto, quanto está planejado nas atividades e quanto sobra, por categoria.
- **Pessoas:**
  - quem vai e o papel de cada um;
  - o dono convida (link, código ou busca pelo nome), troca papéis e remove pessoas.

**Papéis na viagem:**

- **Dono:** pode tudo.
- **Pode editar:** mexe no roteiro, nas atividades, no orçamento e nas despesas.
- **Só acompanha:** só vê.

## Conta

### Entrar e criar conta 🔓 `/entrar` e `/cadastro`

- Login com e-mail e senha, e Google quando estiver ligado.
- Depois de entrar, volta para a tela de onde a pessoa veio.

### Seu perfil 🔒 `/perfil`

- Muda nome e e-mail.
- Mapa e lista dos países das viagens concluídas.
- Apaga a conta (só depois de apagar as viagens de que é dono).

### Favoritos 🔒 `/favoritos`

- Destinos e pontos turísticos salvos pelo coração.

### Notificações 🔒 `/notificacoes`

- Todas as notificações, das não lidas para as lidas.
- Clicar numa notificação abre a viagem ou a sugestão.
- "Marcar todas como lidas".
