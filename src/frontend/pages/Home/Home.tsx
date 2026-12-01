import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import cachorroGato from "@/assets/cachorro-gato.webp";
import chevron from "@/assets/icone-chevron.svg";
import calendario from "@/assets/icone-calendario.svg";
import formulario from "@/assets/icone-formulario.svg";
import seta from "@/assets/icone-seta.svg";
import sino from "@/assets/icone-sino.svg";
import formaBege from "@/assets/forma-bege.svg";
import formaHeroMobile from "@/assets/forma-hero-mobile.svg";
import formaMarrom from "@/assets/forma-marrom.svg";
import ondaSecaoPosts from "@/assets/onda-secao-posts.svg";
import patinha from "@/assets/patinha.webp";
import patinhaTextura from "@/assets/patinha-textura.webp";
import Icone from "@/components/Icone";
import { ApiError } from "@/services/api";
import { urlDaImagem } from "@/services/uploads";
import { listarPosts, type Post } from "@/services/posts";
import "@/styles/pages/home.css";

// Atalhos da Home. A ordem é a do computador; no celular o CSS troca "Formulários" e "Presença" de lugar.
const ATALHOS = [
  { id: "calendario", texto: ["Calendário", <br key="b" />, "de eventos"], rota: "/calendario", icone: calendario },
  { id: "formularios", texto: ["Formulários"], rota: "/formularios", icone: formulario },
  // Computador: "Lista de / Presença". Celular: "Lista / de Presença"
  {
    id: "presenca",
    texto: ["Lista ", <br key="c" className="so-celular" />, "de ", <br key="d" className="so-computador" />, "Presença"],
    rota: "/presenca",
    icone: patinha,
  },
  { id: "blog", texto: ["Blog"], rota: "/blog", icone: sino },
];

// Patinhas decorativas: cada uma tem posição própria no celular (m) e/ou no computador (d), definida no home.css
const PATINHAS = [
  { id: "m1", textura: true },
  { id: "m2", textura: true },
  { id: "m3", textura: true },
  { id: "m4", textura: false },
  { id: "m5", textura: false },
  { id: "m6", textura: true },
  { id: "m7", textura: true },
  { id: "d1", textura: true },
  { id: "d2", textura: true },
  { id: "d3", textura: true },
];

const MESES = ["Jan.", "Fev.", "Mar.", "Abr.", "Mai.", "Jun.", "Jul.", "Ago.", "Set.", "Out.", "Nov.", "Dez."];

// "2026-11-13T10:00:00" -> "13 de Nov. de 2026"
function formatarData(iso: string) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "";
  return `${data.getDate()} de ${MESES[data.getMonth()]} de ${data.getFullYear()}`;
}

function CartaoPost({ post }: { post: Post }) {
  return (
    <Link to="/blog" className="home-post">
      {post.image_url ? (
        <div className="home-post__imagem">
          <img src={urlDaImagem(post.image_url)} alt="" loading="lazy" />
        </div>
      ) : null}
      <div className="home-post__texto">
        <h3 className="home-post__titulo">{post.title}</h3>
        {post.summary ? <p className="home-post__resumo">{post.summary}</p> : null}
        <p className="home-post__data">
          <Icone src={calendario} className="home-post__data-icone" />
          <time dateTime={post.published_at}>{formatarData(post.published_at)}</time>
        </p>
      </div>
    </Link>
  );
}

export default function Home() {
  const [posts, setPosts] = useState<Post[] | null>(null); // null = carregando
  const [erro, setErro] = useState("");
  const [atual, setAtual] = useState(0); // card visível no carrossel do celular

  useEffect(() => {
    let ativo = true;
    listarPosts()
      .then((lista) => ativo && setPosts(lista.slice(0, 2)))
      .catch((e: unknown) => ativo && setErro(e instanceof ApiError ? e.message : "Erro inesperado."));
    return () => {
      ativo = false;
    };
  }, []);

  return (
    <div className="home">
      {/* Fundo: formas, onda dos posts e patinhas (só enfeite) */}
      <div aria-hidden className="home__fundo">
        <img src={formaBege} alt="" className="home-forma home-forma--bege" />
        <img src={formaMarrom} alt="" className="home-forma home-forma--marrom" />
        <img src={formaHeroMobile} alt="" className="home-forma home-forma--celular" />
        <img src={ondaSecaoPosts} alt="" className="home__onda-posts" />
        {PATINHAS.map((p) =>
          p.textura ? (
            <img key={p.id} src={patinhaTextura} alt="" className={`home-patinha home-patinha--${p.id}`} />
          ) : (
            <Icone key={p.id} src={patinha} className={`home-patinha home-patinha--lisa home-patinha--${p.id}`} />
          ),
        )}
      </div>

      {/* Só no computador. Ainda sem tela de ajuda: o botão só existe visualmente */}
      <button type="button" aria-label="Ajuda" className="home__ajuda">
        ?
      </button>

      <img src={cachorroGato} alt="Um cachorro golden retriever e um gato malhado deitados lado a lado" className="home__pets" />

      <section className="home-hero">
        <h1 className="home-hero__titulo">
          Cuidando hoje<span className="so-celular">,</span> <br className="so-celular" />
          por um <br className="so-computador" />
          amanhã <br className="so-celular" />
          melhor!
        </h1>
        <p className="home-hero__subtitulo">
          Juntos pelo bem-estar animal
          <br />e por uma comunidade mais consciente.
        </p>
        {/* TODO: ainda não existe uma página "sobre o projeto"; por enquanto leva ao Blog */}
        <Link to="/blog" className="home-hero__botao">
          Conheça nosso projeto
          <Icone src={seta} className="home-hero__seta so-computador" />
          <span aria-hidden className="so-celular">
            {" "}
            -&gt;
          </span>
        </Link>
      </section>

      <nav aria-label="Atalhos" className="home-atalhos">
        {ATALHOS.map((atalho) => (
          <Link key={atalho.id} to={atalho.rota} className={`home-atalho home-atalho--${atalho.id}`}>
            <Icone src={atalho.icone} className="home-atalho__icone" />
            <span className="home-atalho__texto">{atalho.texto}</span>
            <span aria-hidden className="home-atalho__seta">
              <Icone src={chevron} />
            </span>
          </Link>
        ))}
      </nav>

      <section aria-labelledby="titulo-posts" className="home-posts">
        <div className="home-posts__cabecalho">
          <span aria-hidden className="home-posts__linha" />
          <div className="home-posts__centro">
            <img src={patinhaTextura} alt="" aria-hidden className="home-posts__patinha" />
            <h2 id="titulo-posts" className="home-posts__titulo">
              Últimas postagens
            </h2>
          </div>
          <span aria-hidden className="home-posts__linha" />
        </div>

        <Link to="/blog" className="home-posts__todas">
          Ver todas -&gt;
        </Link>

        {posts && posts.length > 0 ? (
          <>
            <ul
              className="home-posts__lista"
              onScroll={(e) => setAtual(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            >
              {posts.map((post) => (
                <li key={post.id}>
                  <CartaoPost post={post} />
                </li>
              ))}
            </ul>
            {posts.length > 1 ? (
              <div aria-hidden className="home-posts__pontos">
                {posts.map((post, i) => (
                  <span key={post.id} className={`home-posts__ponto${i === atual ? " is-ativo" : ""}`} />
                ))}
              </div>
            ) : null}
          </>
        ) : (
          <p role={erro ? "alert" : "status"} className="home-posts__aviso">
            {erro || (posts === null ? "Carregando postagens..." : "Ainda não há postagens.")}
          </p>
        )}
      </section>
    </div>
  );
}
