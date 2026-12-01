# Frontend — UnaPáPet

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![npm](https://img.shields.io/badge/npm-CB3837?style=for-the-badge&logo=npm&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?style=for-the-badge&logo=shadcnui&logoColor=white)

Frontend do site do UnaPáPet, feito em **React + TypeScript** (com Vite). Todo o código fica em `src/frontend/`.

O design de referência está em `docs/template.zip` (6 telas mobile e a paleta de cores).

## Estrutura de pastas

```
Site-UnaPaPet/
├── .env.example              ← na raiz do projeto, antes de src/
├── docs/
└── src/
    └── frontend/
        ├── index.html
        ├── package.json, tsconfig.json, vite.config.ts
        ├── main.tsx
        ├── App.tsx
        ├── routes/
        │   └── AppRoutes.tsx
        ├── services/
        │   ├── api.ts            ← cliente HTTP genérico (request, ApiError, criarCrud)
        │   ├── auth.ts           ← cadastro, login, refresh, logout
        │   ├── eventos.ts, posts.ts, formularios.ts
        │   ├── uploads.ts        ← enviar imagem (admin) e montar o endereço dela
        │   ├── presenca.ts       ← consulta pública por RA
        │   └── comissoes.ts, alunos.ts, reunioes.ts, presencas.ts, usuarios.ts   ← só admin
        ├── pages/
        │   ├── Home/Home.tsx
        │   ├── Calendario/Calendario.tsx
        │   ├── Admin/            ← Admin.tsx (senha + abas), PainelPosts.tsx, PainelEventos.tsx, PainelComentarios.tsx, CampoImagem.tsx
        │   ├── Formularios/Formularios.tsx
        │   ├── Presenca/Presenca.tsx
        │   ├── Presenca/ConsultaRA.tsx
        │   └── Blog/             ← Blog.tsx (feed), Comentarios.tsx (comentar e responder), tempo.ts (datas)
        ├── components/
        │   └── layout/
        │       ├── Layout.tsx
        │       ├── Header.tsx
        │       ├── Footer.tsx
        │       └── PageBanner.tsx
        ├── styles/
        │   ├── variables.css
        │   ├── global.css
        │   ├── components.css
        │   └── pages/
        │       ├── home.css
        │       ├── calendario.css
        │       ├── formularios.css
        │       ├── presenca.css
        │       └── blog.css
        └── assets/
```

## Como as peças se conectam

```
index.html → main.tsx → App.tsx → Layout (Header + conteúdo + Footer)
                                      └── AppRoutes → pages/* → services/* → backend
```

1. O navegador abre o `index.html`, que carrega o `main.tsx`.
2. O `main.tsx` monta o `App` e importa os CSS globais.
3. O `App` coloca as rotas dentro do `Layout`.
4. O `AppRoutes` escolhe a página pela URL.
5. A página busca dados no backend **somente** através do `services/`.

## O que cada arquivo deve ter

### Na raiz do projeto

| Arquivo | O que deve ter | Para que serve |
|---|---|---|
| `.env.example` | Uma linha por variável de ambiente, com valor de exemplo e um comentário. Hoje: `VITE_API_URL` (URL do backend). Nunca coloque segredos reais. | Modelo para o time. Cada pessoa copia para `.env` (que não vai para o git) e ajusta os valores. Toda variável lida pelo frontend precisa começar com `VITE_`. |

> O `.env` fica na raiz do projeto, e não em `src/frontend/`. Por isso o `vite.config.ts` precisa apontar para lá (`envDir`). Isso será configurado no setup do Vite.

### `src/frontend/` (arquivos soltos)

| Arquivo | O que deve ter | Para que serve |
|---|---|---|
| `index.html` | A `<div id="root">`, o `<script type="module" src="/main.tsx">`, o `<title>`, as meta tags (`lang="pt-BR"`, viewport, descrição), o favicon e o carregamento das fontes. **Nenhum conteúdo de página.** | É a única página HTML real do site. O React desenha tudo dentro da `#root`. |
| `main.tsx` | A chamada `createRoot(...).render(...)`, o `BrowserRouter` envolvendo o `<App />` e os imports dos CSS globais (`variables.css`, `global.css`, `components.css`), nessa ordem. | Ponto de entrada. Liga o React ao HTML e carrega os estilos que valem para o site todo. Não tem lógica de negócio. |
| `App.tsx` | O `<Layout>` envolvendo o `<AppRoutes />`. | Componente raiz. Junta a estrutura da tela com as rotas. Deve ficar pequeno. |

### `routes/`

| Arquivo | O que deve ter | Para que serve |
|---|---|---|
| `AppRoutes.tsx` | Um `<Routes>` com uma `<Route>` por página: `/` (Home), `/calendario`, `/formularios`, `/presenca`, `/presenca/consulta` e `/blog`. Opcionalmente uma rota `*` para página não encontrada. | É o mapa de URLs do site. Toda página nova precisa de uma rota aqui, senão não abre. |

### `services/`

É o **único** lugar que conversa com o backend. Cada arquivo tem os tipos TypeScript das respostas e as funções de um assunto. Os nomes dos campos são os mesmos da API (`starts_at`, `image_url`...). A referência completa das rotas está em `docs/backend.md`.

| Arquivo | O que tem |
|---|---|
| `api.ts` | `request<T>(método, caminho, opções)`: a função genérica. Lê `VITE_API_URL`, manda `credentials: "include"` em toda chamada, converte a resposta em JSON (e o `204` em `undefined`) e levanta `ApiError` quando o status é >= 400. Também `criarCrud(base)`, que gera as 5 rotas de admin de um recurso. |
| `auth.ts` | `registrar`, `entrar`, `renovar`, `sair`, `buscarAdmin` e `souAdmin` (devolve `true`/`false`; serve para decidir se mostra o painel). |
| `eventos.ts` | `listarEventos`, `buscarEvento` (públicas) e `eventosAdmin`. |
| `posts.ts` | `listarPosts`, `buscarPost` (públicas) e `postsAdmin`. |
| `comentarios.ts` | `listarComentarios(postId)` e `comentar(postId, {author_name, content, parent_id?})` (públicas, sem login) e `comentariosAdmin` (listar e apagar, para a moderação). |
| `uploads.ts` | `enviarImagem(arquivo)` (admin; devolve o caminho para pôr em `image_url`) e `urlDaImagem(url)`, que monta o endereço que o `<img>` usa (caminhos `/uploads/...` ganham a URL da API). Use `urlDaImagem` em todo `<img>` que mostra `image_url`. |
| `formularios.ts` | `listarFormularios` (pública, só os ativos) e `formulariosAdmin`. |
| `presenca.ts` | `consultarPresenca(ra)`: consulta pública por RA. |
| `comissoes.ts`, `alunos.ts`, `reunioes.ts`, `presencas.ts`, `usuarios.ts` | Só admin: `comissoesAdmin`, `alunosAdmin` (+ `listarAlunos` com filtros), `reunioesAdmin`, `presencasAdmin` (+ `listarPresencas` com filtros) e `usuariosAdmin`. |

Os `...Admin` têm as funções `listar(query?)`, `buscar(id)`, `criar(dados)`, `atualizar(id, dados)` e `apagar(id)`.

**Como usar numa página:**

```tsx
import { useEffect, useState } from "react";
import { listarEventos, type Evento } from "../../services/eventos";
import { ApiError } from "../../services/api";

const [eventos, setEventos] = useState<Evento[] | null>(null);   // null = carregando
const [erro, setErro] = useState("");

useEffect(() => {
  listarEventos()
    .then(setEventos)
    .catch((e: unknown) => setErro(e instanceof ApiError ? e.message : "Erro inesperado."));
}, []);
```

**Login:** o backend guarda o token em cookies `httpOnly`, então **não existe token no JavaScript** (nada de `localStorage`). Depois de `entrar(...)`, todas as chamadas já vão autenticadas. Se o login vencer (15 minutos), o `request` renova sozinho (`/auth/refresh`) e repete a chamada, uma vez. Várias chamadas ao mesmo tempo compartilham a mesma renovação.

**Erros:** toda falha vira `ApiError`, com `status` (`0` = sem conexão), `detail` (texto técnico do backend) e `message` (texto em português, pronto para mostrar na tela, como "E-mail ou senha incorretos." ou "Este e-mail já está cadastrado.").

**Para funcionar no navegador:** a variável `ORIGIN` do backend precisa ter a URL do site (`http://localhost:5173`). Com `ORIGIN=*` o navegador não envia os cookies e o login não funciona.

O que cada página usa:

| Página | Função |
|---|---|
| Home e Blog | `listarPosts()` |
| Calendário | `listarEventos()` |
| Formulários | `listarFormularios()` |
| Consulta por RA | `consultarPresenca(ra)` |

### `pages/`

Cada pasta é uma página. A página monta a tela, busca os dados (via `services/`) e importa o CSS correspondente de `styles/pages/`. Cada página usa o `PageBanner` no topo, exceto a Home.

| Arquivo | Tela | O que deve ter |
|---|---|---|
| `Home/Home.tsx` | Início | Hero com a frase "Cuidando hoje, por um amanhã melhor!", imagem e botão "Conheça nosso projeto". Quatro cards de atalho (Calendário, Lista de presença, Formulários, Blog), cada um levando à sua rota. Seção "Últimas postagens" com 2 cards de post e o link "Ver todas". |
| `Admin/Admin.tsx` | Área administrativa (`/admin`) | Abre pelo ícone do cachorro no canto do cabeçalho da Home. Pede a senha (conferida pelo servidor, com o login de admin) e mostra três abas: **Postagens do blog**, **Eventos do calendário** e **Comentários**. Nas duas primeiras há o formulário (com anexo de imagem), a lista do que já existe e os botões Editar e Apagar (na postagem, o campo "Texto da postagem" é o texto que aparece no Blog). A aba Comentários lista o que os visitantes escreveram, com a postagem de cada um, e o botão Apagar (que leva as respostas junto). O que for salvo aparece direto na Home, no Calendário e no Blog. |
| `Calendario/Calendario.tsx` | Calendário | Banner. Calendário mensal com setas para mudar o mês e o nome do mês/ano. Seção "Próximos Eventos" com cartões (miniatura, título, local e horário). Clicar num dia do calendário filtra "Próximos Eventos" só para os eventos daquele dia (clicar de novo, ou no botão "ver todos", volta ao normal). O estado do mês e do dia escolhido fica aqui. |
| `Formularios/Formularios.tsx` | Formulários | Banner. Imagem de destaque. Lista de formulários, cada linha com o nome e o botão "Acessar" que abre o link. |
| `Presenca/Presenca.tsx` | Presença | Banner. Título "Subcomissões" e um botão por subcomissão: Triagem Clínica, Manejo sanitário, Clínica e cirurgia, Acolhimento e adoção, Banco de dados, Comunicação, Conforto e bem-estar animal. |
| `Presenca/ConsultaRA.tsx` | Consulta por RA | Banner. Campo de busca, botão "Buscar", e a área do resultado com estados de carregando, vazio e erro. O RA digitado fica no estado da página. |
| `Blog/Blog.tsx` | Blog (`/blog`) | Banner (sino e papel). Feed com as postagens do admin, do mais novo ao mais antigo, 10 por vez ("Ver mais postagens"); cada uma mostra data, título, texto e imagem. Debaixo de cada postagem (`Comentarios.tsx`) os visitantes comentam informando só nome e mensagem, sem login, e podem **responder** a qualquer comentário, como numa rede social. O nome digitado fica guardado no navegador para não precisar repetir. |

### `components/layout/`

Peças que se repetem em todas as páginas. Só entram aqui componentes de estrutura compartilhada.

| Arquivo | O que deve ter | Para que serve |
|---|---|---|
| `Layout.tsx` | `<Header />`, a área do conteúdo (`children`) e `<Footer />`. | Moldura única de todas as telas, para não repetir cabeçalho e rodapé em cada página. |
| `Header.tsx` | Logo (que leva à Home) e o menu: Início, Calendário, Formulários, Presença, Blog. Usa `NavLink` para marcar o item da página ativa. | Navegação do site. O item ativo aparece na pílula rosada, como no design. |
| `Footer.tsx` | Logo e a patinha decorativa. | Rodapé presente em todas as páginas. |
| `PageBanner.tsx` | Props `titulo`, `subtitulo` e `icone` (tipadas). Renderiza a faixa bege ondulada com as patinhas. | Cabeçalho visual das páginas internas, no mesmo padrão em todas. |

### `styles/`

| Arquivo | O que deve ter | Para que serve |
|---|---|---|
| `variables.css` | Só o bloco `:root` com variáveis: cores da paleta, famílias de fonte, tamanhos, espaçamentos e raios de borda. | Fonte única das cores e medidas. Trocar uma cor aqui muda o site todo. Não tem regras de seletor. |
| `global.css` | Reset básico (`box-sizing`, margens), estilos do `body` (fundo, cor do texto, fonte), tipografia base, links e imagens. | Estilo base que vale para o site inteiro. Usa as variáveis de `variables.css`. |
| `components.css` | Estilos de `Header`, `Footer`, `PageBanner` e dos elementos compartilhados (botões, cards). | Estilo de tudo que aparece em mais de uma página. |
| `pages/*.css` | Um arquivo por página, só com as regras daquela tela. Use classes com prefixo da página (ex.: `.home-hero`, `.calendario-grid`). | Evita que o estilo de uma página afete as outras. |

### `assets/`

Imagens (fotos, logo), ícones e fontes usados no site. Importe os arquivos nos componentes, em vez de usar caminhos soltos. Use nomes em minúsculo e sem espaços (`logo-unapapet.svg`), e prefira SVG para ícones e `.webp` para fotos, para o site carregar rápido.

## Tailwind CSS e shadcn/ui

O estilo agora é feito com **Tailwind CSS v4** (classes direto no JSX) e componentes do **shadcn/ui** (botão, card, gaveta do menu).

- **Cores e fontes** continuam em `styles/variables.css`. O `styles/global.css` liga essas variáveis aos nomes que o Tailwind e o shadcn usam (`bg-primary`, `bg-card`, `text-muted-foreground`, `font-heading`...). **Use esses nomes**, e não cores soltas como `bg-[#4a2400]`.
- **Componentes do shadcn** ficam em `components/ui/` (gerados pela CLI, o código é nosso e pode ser editado). Para adicionar um novo: `cd src/frontend && npx shadcn@latest add <nome>` (ex.: `input`, `dialog`).
- **Atalho de import:** `@/` aponta para `src/frontend/`. Exemplo: `import { Button } from "@/components/ui/button"`.
- **Mobile primeiro:** escreva a classe base para celular e acrescente `sm:`, `md:` para telas maiores.
- Os arquivos `styles/pages/*.css` não são mais necessários: o estilo de cada página fica nas classes do próprio componente.
- Fontes: **Bubblebody Neue** (títulos) e **Cloud Soft** (textos) via `@font-face` no `global.css`. Coloque os arquivos `BubblebodyNeue.woff2` e `CloudSoft.woff2` em `src/frontend/assets/fonts/`. Enquanto eles não estiverem lá, valem as fontes reserva (Young Serif e Open Sans, carregadas no `index.html`).

## Paleta de cores

Valores aproximados tirados do template, que devem ser confirmados com o time de design e ficar em `variables.css`.

| Cor | Valor |
|---|---|
| Marrom escuro | `#552E2E` |
| Vermelho | `#A80000` |
| Preto | `#1E1E1E` |
| Off-white (fundo) | `#F5F3EF` |
| Creme | `#EFE2D3` |
| Bege | `#DEBA9B` |

## Regras

### Estrutura
- **Não crie pastas nem arquivos fora desta estrutura sem combinar com o time.** A ideia é manter o projeto pequeno e fácil de achar as coisas.
- **Nova página:** crie `pages/Nome/Nome.tsx`, o CSS em `styles/pages/nome.css` e a rota em `AppRoutes.tsx`. Se for um item do menu, adicione também no `Header.tsx`.
- **Novo componente:** se for usado em mais de uma página, crie em `components/`. Se for de uma página só, deixe dentro do arquivo da própria página.
- **Cada página mexe só nos seus arquivos.** Evite editar a página de outra pessoa; se precisar mudar algo compartilhado (`Layout`, `Header`, `components.css`), avise o time.

### Código
- **Nomes:** componentes e páginas em `PascalCase.tsx`, serviços em `camelCase.ts`, CSS em `minusculo.css`. Uma página/componente por arquivo, e o nome do arquivo igual ao nome do componente.
- **Componentes de função** com `export default`, sem classes.
- **TypeScript:** tipe as props dos componentes e as respostas da API. Não use `any`. Um tipo usado em vários arquivos fica junto do serviço que o devolve.
- **Sem lógica pesada no JSX:** se uma conta ou transformação ficar grande, extraia para uma função acima do `return`.
- **Textos em português** e sem texto "solto" repetido em vários arquivos.

### Backend
- **Nunca chame `fetch` (ou axios) direto numa página ou componente.** Sempre use uma função de `services/`.
- **A URL do backend não pode estar escrita no código.** Use `VITE_API_URL`, vinda do `.env`.
- **Toda chamada precisa tratar os 3 estados:** carregando, erro e sem dados. A tela nunca pode ficar em branco ou quebrar.
- **Dados de alunos (como a presença por RA) são sensíveis.** Não coloque esses dados em `console.log`, nem em URLs, nem no código.

### Estilo
- **Cores, fontes e medidas vêm sempre de `variables.css`.** Não escreva `#552E2E` direto em outro arquivo.
- **Mobile primeiro:** o design é mobile; escreva o CSS base para celular e use `@media (min-width: ...)` para telas maiores.
- **CSS de página fica no arquivo da página**, com classes prefixadas pelo nome da página, para não vazar para as outras.

### Git
- Trabalhe em branch própria (ex.: `feature/pagina-calendario`) e abra PR para `main`.
- Commits pequenos e com mensagem clara (`feat:`, `fix:`, `style:`).
- **Nunca commite o `.env`**, só o `.env.example`.

## Como rodar

Em qualquer uma das formas, o primeiro passo é o mesmo: na **raiz do projeto**, copie o `.env.example` para `.env` e ajuste o `VITE_API_URL` para o endereço do backend.

```bash
cp .env.example .env
```

Depois, o site abre em **http://localhost:5173**.

### Forma 1: npm puro (sem Docker)

Precisa ter o Node.js instalado (versão 22 ou mais nova).

```bash
cd src/frontend
npm install        # só na primeira vez, ou quando mudar o package.json
npm run dev        # servidor de desenvolvimento, atualiza ao salvar
```

Outros comandos úteis:

```bash
npm run build      # confere os tipos e gera a versão de produção (pasta dist/)
npm run preview    # abre a versão gerada pelo build
```

Para parar, `Ctrl + C`.

### Forma 2: só com o Dockerfile (`Dockerfile.interface`)

Precisa ter o Docker instalado. Rode tudo **na raiz do projeto**, e não dentro de `src/frontend`.

```bash
# 1. Construir a imagem (refaça quando mudar o código ou o package.json)
docker build -f Dockerfile.interface -t unapapet-frontend .

# 2. Subir o container
docker run --rm -p 5173:5173 -e VITE_API_URL=http://localhost:3000 unapapet-frontend
```

- O `.env` não entra na imagem, então a URL do backend vai pelo `-e VITE_API_URL=...`.
- Se a porta 5173 já estiver em uso, troque o lado esquerdo, por exemplo `-p 5199:5173`, e abra `http://localhost:5199`.
- Esta forma não atualiza ao salvar: depois de mudar o código, é preciso refazer o build e subir de novo.
- Para parar, `Ctrl + C`.

### Forma 3: Docker Compose (`compose.yml`)

Precisa ter o Docker com o Compose. É a forma mais prática, porque já lê o `.env` da raiz sozinha e vai servir também para subir o backend junto no futuro.

```bash
docker compose up --build      # constrói e sobe (veja os logs no terminal)
docker compose up -d           # sobe em segundo plano
docker compose logs -f         # acompanha os logs
docker compose down            # para e remove o container
```

- O serviço do frontend se chama `interface` e recebe o `VITE_API_URL` do `.env`.
- Depois de mudar o `.env`, recrie o container: `docker compose up -d --force-recreate`.
- Depois de mudar o código ou o `package.json`, use `docker compose up --build`.
- Para o site abrir no navegador, o serviço precisa publicar a porta: o `compose.yml` deve ter `ports: - "5173:5173"` no serviço `interface`.

### Produção (Railway)

O `Dockerfile.front` compila o site (`npm run build`) e o serve com nginx (com o `nginx.conf.template`, que manda qualquer endereço para o `index.html` para `/blog` abrir ao recarregar). O `VITE_API_URL` entra na compilação. Passo a passo em [`docs/railway.md`](railway.md). O `Dockerfile.interface` é só para desenvolver.

### Qual usar?

| Forma | Quando usar |
|---|---|
| npm puro | No dia a dia do frontend: é a mais rápida e atualiza ao salvar. |
| Dockerfile | Para testar se a imagem do frontend funciona isolada. |
| Compose | Para subir o projeto completo do mesmo jeito em qualquer máquina. |

### Problemas comuns

- **`address already in use` / porta ocupada:** já tem algo na porta 5173 (talvez um `npm run dev` aberto). Feche o outro ou troque a porta.
- **`VITE_API_URL` vazio ou `undefined`:** o `.env` não existe na raiz, ou a variável não começa com `VITE_`.
- **O navegador não consegue chamar o backend:** o `VITE_API_URL` roda no navegador, então precisa ser um endereço que ele alcança (`http://localhost:3000`), e não o nome de um serviço do Compose.
- **Tela em branco:** é o esperado enquanto as páginas ainda são esqueletos sem conteúdo.

## Estado atual

- O projeto já roda (`npm run dev` abre uma página em branco). O setup está pronto: `package.json`, `tsconfig.json`, `vite.config.ts` (com `envDir` apontando para a raiz) e o `.gitignore` na raiz.
- `index.html` e `main.tsx` já têm o mínimo para iniciar o app.
- Os `services/` estão prontos (funções, tipos e tratamento de erro) e conferidos com `tsc --noEmit` e contra a API de verdade. Falta ligar as páginas a eles.
- **Pronta:** a **Home** (`pages/Home/Home.tsx` + `styles/pages/home.css`), fiel aos designs de computador (1920px) e de celular (1080px). Ela usa medidas em `u` (1u = 1px do design, escala pela largura da tela; ver `--u` em `variables.css`), então a composição é a mesma em qualquer tela. Nela o `Header` e o `Footer` trocam de visual (faixa marrom ondulada, logo claro, menu sempre em linha) quando a rota é `/`. Os posts vêm de `listarPosts()` (os 2 mais novos), com os 3 estados (carregando, erro, vazio). No celular os 2 cards ficam num carrossel (um por vez, deslizando para o lado, com bolinhas indicando qual está aparecendo); a partir de 700px de largura os 2 cards ficam lado a lado, sem deslizar; no computador também. Padrão de fonte da Home: títulos (chamada principal, "Últimas postagens" e título dos cards) em **Bubblebody Neue**; todo o resto em **Cloud Soft**. Os tamanhos usam `max(Nu, Npx)` para nunca ficarem menores que o mínimo legível em telas pequenas. Os botões "Conheça nosso projeto" e os cards dos posts levam ao `/blog` por enquanto. Os botões de configurações e de ajuda ainda não têm destino.
- **Pronta:** a página **Calendário** (`pages/Calendario/Calendario.tsx` + `styles/pages/calendario.css`, rota `/calendario`), fiel ao design de computador (1920px) e com versão de celular empilhada. Os eventos vêm de `listarEventos()` (3 estados: carregando, erro e vazio). O calendário mensal tem setas para ir e voltar por todos os meses (e anos); o dia que tem evento ganha uma bolinha em cima do número. Clicar num dia filtra "Próximos Eventos" para aquele dia (de novo no mesmo dia, ou "ver todos", limpa; trocar de mês também limpa). "Próximos Eventos" mostra os 3 próximos a partir de agora, com o nome do evento em cima do marcador de local e o horário embaixo; só aparece o que existe na API (sem cartões de exemplo). Nas páginas internas o `Header` agora usa o logo em imagem e a pílula rosada no item da página aberta (classes `.cabecalho*` em `components.css`).
- **Pronta:** a página **Presença** (`pages/Presenca/Presenca.tsx`), com `Layout`, `Header` (menu em gaveta no celular) e `PageBanner`. Enquanto as outras páginas não existem, as demais rotas (`/calendario`, `/blog`...) mostram "Página em construção" (em `routes/AppRoutes.tsx`).
- **Pronta:** a **Área administrativa** (`pages/Admin/`, rota `/admin`), aberta pelo ícone do cachorro no cabeçalho da Home. A tela pede **usuário e senha**, conferidos pelo **backend** (login de admin). O usuário é a parte antes do `@` do `ADMIN_EMAIL` (com domínio `unapapet.org`; ex.: `ADMIN_EMAIL=admin@unapapet.org` = usuário `admin`) e a senha é o `ADMIN_PASSWORD`. Não existe senha escrita no código do site. As imagens vão pela rota `POST /admin/uploads`.
- **Pronta:** a página **Blog** (`pages/Blog/` + `styles/pages/blog.css`, rota `/blog`), com o banner do design, feed de postagens e comentários/respostas públicos (`services/comentarios.ts`; rotas `/posts/{id}/comments` no backend). Os comentários são de dois níveis: comentário e respostas; responder a uma resposta fica na mesma conversa com `@Nome` pré-preenchido. Para o celular os textos têm piso de 15-16px (os campos têm 16px para o iPhone não dar zoom). A moderação é a aba Comentários do `/admin`.
- Os demais `.tsx` (Consulta por RA) ainda são esqueletos.
