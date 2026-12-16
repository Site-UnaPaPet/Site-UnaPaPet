import { useEffect, useState } from "react";

import Icone from "@/components/Icone";
import { listarPosts, type Post } from "@/services/posts";
import { urlDaImagem } from "@/services/uploads";

import iconeSino from "@/assets/icone-sino.svg";
import ilustracaoPapel from "@/assets/ilustracao-papel.svg";
import ondaBanner from "@/assets/onda-banner-blog.svg";
import patinhaTextura from "@/assets/patinha-textura.webp";

import Comentarios from "./Comentarios";
import { dataDaPostagem } from "./tempo";

import InstagramEmbed from "./InstagramEmbed";

import "@/styles/pages/blog.css";

// Patinhas do banner (as mesmas do design do Calendário): posição (x, y) no design de 1920px e opacidade
const PATINHAS = [
  { id: "p1", opacidade: 1 },
  { id: "p2", opacidade: 1 },
  { id: "p3", opacidade: 0.54 },
  { id: "p4", opacidade: 1 },
  { id: "p5", opacidade: 1 },
  { id: "p6", opacidade: 0.54 },
  { id: "p7", opacidade: 1 },
  { id: "p8", opacidade: 1 },
];

const POSTS_POR_VEZ = 10; // evita carregar os comentários de todas as postagens de uma vez

// Links dos posts do Instagram que aparecem na página
const POSTS_INSTAGRAM = [
  "https://www.instagram.com/reel/DgYe2G8JXHS/?utm_source=ig_web_button_share_sheet",
  "https://www.instagram.com/reel/Dd48ypAN3xy/?utm_source=ig_web_button_share_sheet",
];

function CartaoPost({ post }: { post: Post }) {
  return (
    <article className="blog-post" aria-labelledby={`post-${post.id}`}>
      <header className="blog-post__topo">
        <span aria-hidden className="blog-post__avatar">
          <img src={patinhaTextura} alt="" />
        </span>
        <div>
          <p className="blog-post__autor">UnaPáPet</p>
          <time className="blog-post__data" dateTime={post.published_at}>
            {dataDaPostagem(post.published_at)}
          </time>
        </div>
      </header>

      <h2 id={`post-${post.id}`} className="blog-post__titulo">
        {post.title}
      </h2>
      {post.summary ? <p className="blog-post__texto">{post.summary}</p> : null}
      {post.image_url ? <img src={urlDaImagem(post.image_url)} alt="" loading="lazy" className="blog-post__imagem" /> : null}

      <Comentarios postId={post.id} />
    </article>
  );
}

export default function Blog() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [erro, setErro] = useState("");
  const [visiveis, setVisiveis] = useState(POSTS_POR_VEZ);

  useEffect(() => {
    let ativo = true;
    listarPosts()
      .then((lista) => ativo && setPosts(lista))
      .catch((e: unknown) => {
        if (!ativo) return;
        setPosts([]);
        setErro(e instanceof Error ? e.message : "Não foi possível carregar as postagens.");
      });
    return () => {
      ativo = false;
    };
  }, []);

  return (
    <div className="blog">
      <section className="blog-banner">
        <img src={ondaBanner} alt="" aria-hidden className="blog-banner__onda" />
        {PATINHAS.map((p, i) => (
          <img
            key={p.id}
            src={patinhaTextura}
            alt=""
            aria-hidden
            className={`blog-patinha blog-patinha--${i + 1}`}
            style={{ opacity: p.opacidade }}
          />
        ))}
        <Icone src={iconeSino} className="blog-banner__icone" />
        {/* A faixa recorta o papel, como no design (a ponta de cima fica escondida atrás da onda) */}
        <div
          className="blog-banner__recorte"
          style={{ maskImage: `url(${ondaBanner})`, WebkitMaskImage: `url(${ondaBanner})` }}
        >
          <img src={ilustracaoPapel} alt="" aria-hidden className="blog-banner__ilustracao" />
        </div>
        <div className="blog-banner__texto">
          <h1 className="blog-banner__titulo">Blog</h1>
          <p className="blog-banner__subtitulo">acompanhar as postagens e o que está sendo feito</p>
        </div>
      </section>

      <div className="blog-conteudo">
        <div className="blog-quadro">
          <section className="blog-instagram" aria-labelledby="blog-instagram-titulo">
            <h2 id="blog-instagram-titulo" className="blog-instagram__titulo">
              Do Instagram
            </h2>
            <div className="blog-instagram__lista">
              {POSTS_INSTAGRAM.map((url) => (
                <InstagramEmbed key={url} url={url} />
              ))}
            </div>
          </section>
          {posts === null ? (
            <p role="status" className="blog-aviso blog-aviso--grande">
              Carregando postagens...
            </p>
          ) : null}
          {posts && posts.length === 0 ? (
            <p role={erro ? "alert" : "status"} className="blog-aviso blog-aviso--grande">
              {erro || "Nenhuma postagem ainda."}
            </p>
          ) : null}

          {posts && posts.length > 0 ? (
            <>
              <ul className="blog-feed">
                {posts.slice(0, visiveis).map((post) => (
                  <li key={post.id}>
                    <CartaoPost post={post} />
                  </li>
                ))}
              </ul>
              {posts.length > visiveis ? (
                <button type="button" className="blog-botao blog-botao--mais" onClick={() => setVisiveis((v) => v + POSTS_POR_VEZ)}>
                  Ver mais postagens
                </button>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
