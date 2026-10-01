# ViajaJunto - Front-end

Aplicação web do projeto ViajaJunto.

## Stack

- React + Vite + TypeScript
- oxlint (lint)
- Prettier (formatação)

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
npm run dev      # inicia o servidor de desenvolvimento
npm run build    # compila o projeto para produção
npm run lint     # roda o oxlint
npm run format   # formata o código com Prettier
```

## Deploy (Vercel)

O front-end está pronto para ser publicado na Vercel (build padrão do Vite), mas nenhum deploy ou configuração de conta foi feito até o momento.

## Observações

Este diretório contém apenas o boilerplate inicial: estrutura e configuração de ferramentas. Nenhuma tela ou funcionalidade foi implementada ainda.