# Deploy na AWS emulada (MiniStack)

Como o ViajaJunto roda "como se fosse na AWS": o que foi alterado no back, o que foi alterado no front, como as peças conversam e como subir tudo de novo. Nada disso usa conta AWS nem gera custo: tudo roda no computador, dentro do **MiniStack**, um emulador da AWS em Docker.

## Resumo em uma frase

O front é publicado num **bucket S3** com o **CloudFront** na frente, os dois descritos em **CloudFormation**. As fotos enviadas pelo app vão para outro bucket S3. Tudo isso roda no MiniStack, e a API e o banco continuam rodando localmente.

## Como as peças conversam

```
Navegador (Chrome)
   │  http://dvdq6anwhflrbf.cloudfront.localhost:4566
   ▼
CloudFront (MiniStack :4566) ── cache, cabeçalhos de segurança, volta para o index.html
   │  origem: o próprio MiniStack, caminho /viajajunto-front-000000000000
   ▼
S3: viajajunto-front-000000000000 ── index.html e assets/ do build

O app, já no navegador, chama:
   ├─► API do back  http://localhost:3000/api  (Node local) ──► PostgreSQL (Docker :5433)
   └─► fotos        http://localhost:4566/viajajunto-photos-.../  (S3 no MiniStack)
```

- **O CloudFront** é a porta de entrada do site. Ele busca os arquivos no S3 e entrega ao navegador.
- **O S3 do front** guarda só arquivos estáticos (o resultado do `npm run build`). Não existe servidor do front rodando.
- **A API e o banco** não mudaram de lugar: continuam no Node local e no Postgres em Docker.
- **As fotos** que alguém envia ao sugerir um lugar vão para o bucket de fotos, também no MiniStack. As fotos do seed vêm da Wikimédia, pela internet.

## O que foi alterado no back

**Nenhuma linha de código do back foi alterada, e nada foi commitado.** Usei só o que o back já tinha pronto (o MiniStack e o template do bucket de fotos) e mudei a configuração local:

| O quê                                    | Onde                                                                                | Para quê                                             |
| ---------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Subir o MiniStack                        | `npm run aws:up` (script do back, Docker Compose)                                   | Liga o emulador da AWS na porta 4566                 |
| Bucket das fotos                         | Stack `viajajunto-storage`, do template do back `infra/cloudformation/storage.yaml` | Cria o bucket `viajajunto-photos-000000000000`       |
| Bloco `S3_*` no `.env`                   | `.env` do back (fora do git)                                                        | Faz a API enviar as fotos para o bucket do MiniStack |
| Endereço do CloudFront no `CORS_ORIGINS` | `.env` do back                                                                      | Deixa o site do CloudFront chamar a API              |
| Reiniciar a API                          | `npm run start:dev`                                                                 | A API só lê o `.env` quando sobe                     |

O bloco que entrou no `.env` do back (as credenciais `test` são de mentira, porque o MiniStack não confere):

```
AWS_REGION=us-east-1
S3_BUCKET=viajajunto-photos-000000000000
S3_ENDPOINT=http://localhost:4566
S3_PUBLIC_URL=http://localhost:4566/viajajunto-photos-000000000000
S3_FORCE_PATH_STYLE=true
AWS_ACCESS_KEY_ID=test
AWS_SECRET_ACCESS_KEY=test
CORS_ORIGINS=http://localhost:5173,http://dvdq6anwhflrbf.cloudfront.localhost:4566
```

**Antes disso,** a API respondia `503` no envio de fotos. É o comportamento documentado do back quando o `S3_BUCKET` está vazio: a sugestão era salva, mas sem a foto.

**Também no back, só localmente:** o banco foi resetado e os seeds rodaram de novo, para a demonstração começar limpa. Neste computador, o Postgres do projeto está na porta 5433 (a 5432 está ocupada por outro projeto), então a API sobe com o `DATABASE_URL` apontando para a 5433.

## O que foi alterado no front

Tudo no PR #38 (`feat/deploy-ministack`):

| Arquivo                              | O que faz                                                                  |
| ------------------------------------ | -------------------------------------------------------------------------- |
| `infra/cloudformation/frontend.yaml` | A infraestrutura do front: bucket S3, CloudFront e cabeçalhos de segurança |
| `infra/deploy.sh`                    | Build, stack, envio dos arquivos e limpeza do cache                        |
| `infra/status.sh`                    | Mostra o bucket, a distribuição e o endereço                               |
| `infra/destroy.sh`                   | Esvazia o bucket e apaga a stack                                           |
| `infra/lib.sh`                       | Configuração comum dos scripts (alvo, credenciais, endereço)               |
| `package.json`                       | Os comandos `aws:deploy`, `aws:status` e `aws:destroy`                     |
| `README.md` e `docs/ARQUITETURA.md`  | O passo a passo e a menção ao deploy                                       |

**O que o template `frontend.yaml` cria:**

- **Bucket S3 privado** (`viajajunto-front-000000000000`). Ninguém lê direto dele; o navegador só fala com o CloudFront.
- **Distribuição do CloudFront**, com:
  - **volta para o `index.html`:** as rotas do app (`/viagens/123`) não existem como arquivo no bucket. O CloudFront troca o erro 403/404 pelo `index.html` com status 200, e o React Router mostra a tela certa. Sem isso, um F5 numa tela interna daria erro;
  - **cabeçalhos de segurança** (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), os mesmos do `vercel.json`;
  - **cache respeitando cada arquivo:** o script grava `assets/` com cache de 1 ano (o nome muda a cada build) e o `index.html` sem cache (a versão nova chega na hora).
- **Um parâmetro `Target`:**
  - `ministack`: o padrão.
  - `aws`: usa o mesmo template na AWS de verdade, com o bucket lido só pelo CloudFront (OAC) e o site só em HTTPS.

**O que o `npm run aws:deploy` faz, em ordem:**

1. **Confere** se o AWS CLI está instalado e se o MiniStack está no ar.
2. **Build:** `npm run build` com `VITE_API_URL` apontando para a API (padrão `http://localhost:3000/api`).
3. **Stack:** cria ou atualiza a stack `viajajunto-front` com o template.
4. **Envio:** manda o `dist/` para o bucket, com o cache certo de cada arquivo.
5. **Cache:** invalida o cache do CloudFront, para ninguém ver a versão antiga.
6. **Fim:** imprime o endereço do site e a linha de `CORS_ORIGINS` que o back precisa.

**Duas adaptações por ser emulado:**

- **Origem do CloudFront:** na AWS, a origem é o endereço do bucket (`<bucket>.s3.amazonaws.com`). Esse endereço não existe no emulador, então no MiniStack a origem é o próprio MiniStack, no caminho `/<bucket>`.
- **Endereço do site:** na AWS seria `https://<id>.cloudfront.net`. No MiniStack, a distribuição responde em `http://<id>.cloudfront.localhost:4566`, e o Chrome resolve qualquer `*.localhost` para o próprio computador, sem mexer no sistema.

## Como subir tudo do zero

Na ordem, com o Docker aberto:

```bash
# Back (pasta ViajaJunto-Back)
npm run db:up                      # Postgres em Docker
npm run aws:up                     # MiniStack
AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test AWS_DEFAULT_REGION=us-east-1 \
  aws --endpoint-url http://localhost:4566 cloudformation deploy \
  --stack-name viajajunto-storage --template-file infra/cloudformation/storage.yaml
npm run start:dev                  # API em http://localhost:3000/api
# Neste computador o Postgres está na 5433: suba a API com
#   DATABASE_URL="$(grep '^DATABASE_URL=' .env | cut -d= -f2- | tr -d '"' | sed 's/:5432/:5433/')" npm run start:dev

# Front (pasta ViajaJunto-Front)
npm run aws:deploy                 # publica no CloudFront e imprime o endereço
```

Se o endereço impresso for diferente do que está no `CORS_ORIGINS` do back, atualize o `.env` do back e reinicie a API.

Para desenvolver, o `npm run dev` continua funcionando como antes, em `http://localhost:5173`.

## Cuidados

- **Reinício do Docker:** o MiniStack perde tudo (stacks, buckets e fotos enviadas). Depois de reiniciar o Docker ou o computador, rode de novo o `aws:up`, a stack de fotos e o `aws:deploy`.
- **Endereço do site:** só muda se a stack for apagada (`npm run aws:destroy`) e criada de novo. Atualizar com `aws:deploy` mantém o mesmo endereço.
- **API do cluster:** para apontar o front para a API que roda no EKS do back (`./demo.sh api`, porta 8080), use `API_URL=http://localhost:8080/api npm run aws:deploy`.

## Como explicar na apresentação

1. **"O front é estático."** O build gera HTML, CSS e JavaScript. Não precisa de servidor, só de um lugar para guardar os arquivos (S3) e de uma porta de entrada rápida (CloudFront).
2. **"Infra como código."** Tudo está no `frontend.yaml`, em CloudFormation, como a infra do back. Rodar de novo não duplica nada: atualiza.
3. **"Um comando publica."** `npm run aws:deploy` faz build, infra, envio e limpeza de cache.
4. **"Funciona como site de verdade."** Dá F5 em qualquer tela (a volta para o `index.html`), tem os cabeçalhos de segurança e o cache certo.
5. **"Back e front separados, conversando por CORS."** O site do CloudFront chama a API, e o back só aceita endereços liberados no `CORS_ORIGINS`.
6. **"Pronto para a AWS real."** O mesmo template, com `TARGET=aws`, sobe na AWS com bucket privado e HTTPS.

**Para mostrar ao vivo:**

- `npm run aws:status`: o bucket, a distribuição e o endereço.
- O site aberto pelo endereço do CloudFront.
- Um F5 numa viagem: a tela continua lá.
- Sugerir um lugar com foto: ela sobe para o bucket de fotos.
