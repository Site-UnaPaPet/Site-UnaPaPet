import { useCallback, useEffect, useState } from "react";

import { postsAdmin, type Post } from "@/services/posts";
import { enviarImagem, urlDaImagem } from "@/services/uploads";

import CampoImagem from "./CampoImagem";
import { agoraParaInput, daApiParaInput, formatarDataHora, mensagemDoErro, paraApi } from "./dados";

// Aba "Postagens do blog": criar, editar e apagar. O que for salvo aparece no site (Home e Blog).
export default function PainelPosts({ aoExpirar }: { aoExpirar: () => void }) {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [editando, setEditando] = useState<Post | null>(null);

  const [titulo, setTitulo] = useState("");
  const [publicadoEm, setPublicadoEm] = useState(agoraParaInput);
  const [resumo, setResumo] = useState("");
  const [imagemAtual, setImagemAtual] = useState<string | null>(null);
  const [arquivo, setArquivo] = useState<File | null>(null);

  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const carregar = useCallback(async () => {
    try {
      setPosts(await postsAdmin.listar());
    } catch (e) {
      setPosts([]);
      setErro(mensagemDoErro(e, aoExpirar));
    }
  }, [aoExpirar]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  function limpar() {
    setEditando(null);
    setTitulo("");
    setPublicadoEm(agoraParaInput());
    setResumo("");
    setImagemAtual(null);
    setArquivo(null);
  }

  function editar(post: Post) {
    setEditando(post);
    setTitulo(post.title);
    setPublicadoEm(daApiParaInput(post.published_at));
    setResumo(post.summary ?? "");
    setImagemAtual(post.image_url);
    setArquivo(null);
    setErro("");
    setAviso("");
  }

  async function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    setSalvando(true);
    setErro("");
    setAviso("");
    try {
      // A imagem só é enviada agora, junto com o salvar (assim não sobram imagens soltas se a pessoa desistir)
      const image_url = arquivo ? await enviarImagem(arquivo) : imagemAtual;
      const dados = {
        title: titulo.trim(),
        published_at: paraApi(publicadoEm),
        summary: resumo.trim() || null,
        image_url,
      };
      if (editando) await postsAdmin.atualizar(editando.id, dados);
      else await postsAdmin.criar(dados);
      setAviso(editando ? "Postagem atualizada. Já está no site." : "Postagem publicada. Já está no site.");
      limpar();
      await carregar();
    } catch (e) {
      setErro(mensagemDoErro(e, aoExpirar));
    } finally {
      setSalvando(false);
    }
  }

  async function apagar(post: Post) {
    if (!window.confirm(`Apagar a postagem "${post.title}"? Ela some do site.`)) return;
    setErro("");
    setAviso("");
    try {
      await postsAdmin.apagar(post.id);
      if (editando?.id === post.id) limpar();
      setAviso("Postagem apagada.");
      await carregar();
    } catch (e) {
      setErro(mensagemDoErro(e, aoExpirar));
    }
  }

  return (
    <div className="admin-painel">
      <form className="admin-cartao" onSubmit={salvar}>
        <h2 className="admin-cartao__titulo">{editando ? "Editar postagem" : "Nova postagem"}</h2>

        <label className="admin-campo">
          <span className="admin-campo__rotulo">Título *</span>
          <input
            className="admin-input"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            maxLength={150}
            required
          />
        </label>

        <label className="admin-campo">
          <span className="admin-campo__rotulo">Data de publicação *</span>
          <input
            className="admin-input"
            type="datetime-local"
            value={publicadoEm}
            onChange={(e) => setPublicadoEm(e.target.value)}
            required
          />
        </label>

        <label className="admin-campo">
          <span className="admin-campo__rotulo">Texto da postagem</span>
          <textarea className="admin-input" rows={4} value={resumo} onChange={(e) => setResumo(e.target.value)} />
        </label>

        <CampoImagem
          rotulo="Imagem"
          urlAtual={imagemAtual}
          arquivo={arquivo}
          onChange={(novoArquivo, novaUrl) => {
            setArquivo(novoArquivo);
            setImagemAtual(novaUrl);
          }}
        />

        {erro ? (
          <p role="alert" className="admin-erro">
            {erro}
          </p>
        ) : null}
        {aviso ? (
          <p role="status" className="admin-sucesso">
            {aviso}
          </p>
        ) : null}

        <div className="admin-linha">
          <button type="submit" className="admin-botao" disabled={salvando}>
            {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Publicar postagem"}
          </button>
          {editando ? (
            <button type="button" className="admin-botao admin-botao--claro" onClick={limpar}>
              Cancelar edição
            </button>
          ) : null}
        </div>
      </form>

      <section className="admin-cartao" aria-label="Postagens publicadas">
        <h2 className="admin-cartao__titulo">Postagens publicadas</h2>
        {posts === null ? <p className="admin-dica">Carregando...</p> : null}
        {posts?.length === 0 ? <p className="admin-dica">Nenhuma postagem ainda.</p> : null}
        <ul className="admin-lista">
          {posts?.map((post) => (
            <li key={post.id} className="admin-item">
              <div className="admin-item__miniatura">
                {post.image_url ? <img src={urlDaImagem(post.image_url)} alt="" loading="lazy" /> : null}
              </div>
              <div className="admin-item__dados">
                <strong>{post.title}</strong>
                <span>{formatarDataHora(post.published_at)}</span>
              </div>
              <div className="admin-item__acoes">
                <button type="button" className="admin-botao admin-botao--claro" onClick={() => editar(post)}>
                  Editar
                </button>
                <button type="button" className="admin-botao admin-botao--texto" onClick={() => void apagar(post)}>
                  Apagar
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
