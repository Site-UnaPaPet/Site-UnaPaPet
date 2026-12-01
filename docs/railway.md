# Publicar no Railway

O site precisa de **3 serviços** no mesmo projeto do Railway: **Postgres** (banco), **backend** (API) e **frontend** (o site).
Cada serviço ganha um endereço próprio `https://....up.railway.app`.

## Antes de começar: dois pontos que quebram se forem esquecidos

1. **Os dois endereços `.up.railway.app` são "sites diferentes" para o navegador.** Por isso o backend precisa de
   `COOKIE_SAMESITE=none` junto com `COOKIE_SECURE=true`. Sem isso, o login do `/admin` parece funcionar, mas o navegador não guarda o cookie e a
   tela volta para a senha. (Com domínio próprio, por exemplo `unapapet.org` + `api.unapapet.org`, dá para deixar o padrão `lax`.)
2. **As imagens do admin ficam em disco** (`/app/data/uploads`). Sem um **Volume** do Railway nessa pasta elas somem a cada novo deploy.

## Passo a passo

### 1. Banco (Postgres)
No projeto: **New → Database → Add PostgreSQL**. O Railway cria a variável `DATABASE_URL` nesse serviço.

### 2. Backend
**New → GitHub Repo** (o repositório do site) e, nas configurações do serviço:

- **Settings → Build → Dockerfile Path:** `Dockerfile.back`
- **Variables** (as obrigatórias estão em `.env.example`):

| Variável | Valor |
|---|---|
| `JWT_SECRET` | um segredo longo e aleatório (`python -c "import secrets; print(secrets.token_urlsafe(48))"`) |
| `URL_DB` | `${{Postgres.DATABASE_URL}}` (o nome entre chaves é o do serviço do banco) |
| `ORIGIN` | o endereço do frontend, **sem barra no final** (ex.: `https://unapapet.up.railway.app`) |
| `COOKIE_SECURE` | `true` |
| `COOKIE_SAMESITE` | `none` |
| `RATE_LIMIT` | `60` |
| `GLOBAL_RATE_LIMIT` | `1000` |
| `ADMIN_EMAIL` | `admin@unapapet.org` (o usuário que se digita no `/admin` é a parte antes do `@`) |
| `ADMIN_PASSWORD` | uma senha forte (é a do `/admin`) |

- **Volume:** no serviço, **Settings → Volumes → New Volume**, com **Mount Path** `/app/data`.
- **Settings → Networking → Generate Domain** para ter o endereço público da API (porta 8000).

Ao subir, o container cria as tabelas e o admin sozinho (o `CMD` do `Dockerfile.back`). Teste abrindo `https://<api>/health`: deve responder `{"status": "ok"}`.

### 3. Frontend
**New → GitHub Repo** (o mesmo repositório) e:

- **Settings → Build → Dockerfile Path:** `Dockerfile.front`
- **Variables:** `VITE_API_URL` = o endereço do backend, **sem barra no final** (ex.: `https://unapapet-api.up.railway.app`).
  Essa variável entra no site **na hora da compilação**: se você trocar, precisa fazer um novo deploy do frontend.
- **Settings → Networking → Generate Domain** (o Railway informa a porta; o nginx usa a variável `PORT` dele).

### 4. Fechar o círculo
Com o endereço do frontend gerado, volte ao **backend** e coloque-o em `ORIGIN`. Se `ORIGIN` ficar diferente do endereço exato do site,
o navegador bloqueia as chamadas (erro de CORS no console).

## Conferindo
- Abrir o site e recarregar numa página interna (`/blog`): não pode dar 404.
- `/admin`: entrar com o usuário e a senha do `ADMIN_EMAIL`/`ADMIN_PASSWORD`, criar uma postagem com imagem.
- Fazer um novo deploy do backend: a postagem e a imagem têm que continuar lá (confirma o banco e o volume).

## Problemas comuns
| Sintoma | Causa provável |
|---|---|
| Entra no `/admin` e volta para a senha | falta `COOKIE_SAMESITE=none` + `COOKIE_SECURE=true` no backend |
| Erro de CORS no console / nada carrega | `ORIGIN` diferente do endereço do site (com barra no final, `http` em vez de `https`...) |
| O site carrega mas sem postagens e com erro de rede | `VITE_API_URL` errada ou vazia na hora do build; corrija e refaça o deploy do frontend |
| As imagens somem depois de um deploy | falta o Volume em `/app/data` no backend |
| O backend não sobe e o log fala de `COOKIE_SAMESITE` | `none` precisa de `COOKIE_SECURE=true` |

## Observações
- Com `SameSite=none` o navegador manda o cookie em qualquer site que chame a API. A proteção contra outros sites é o CORS: mantenha `ORIGIN` só com o endereço do site, nunca `*`.
- O `Dockerfile.interface` e o `compose.yml` continuam sendo só para desenvolver no computador.
- Não foi possível testar o build do `Dockerfile.front` e o deploy no Railway de verdade (sem Docker disponível); o `npm run build` e o cookie `SameSite=none` foram testados.
