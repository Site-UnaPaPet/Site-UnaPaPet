import { useCallback, useEffect, useState } from "react";

import { comentariosAdmin, type Comentario } from "@/services/comentarios";
import { listarPosts, type Post } from "@/services/posts";

import { mensagemDoErro } from "./dados";

// Aba "Comentários": moderação. Os visitantes comentam direto no Blog; aqui o admin apaga o que for inadequado.
// Apagar um comentário apaga também as respostas dele.
export default function PainelComentarios({ aoExpirar }: { aoExpirar: () => void }) {
  const [comentarios, setComentarios] = useState<Comentario[] | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const carregar = useCallback(async () => {
    try {
      const [lista, todosPosts] = await Promise.all([comentariosAdmin.listar(), listarPosts()]);
      setComentarios(lista);
      setPosts(todosPosts);
    } catch (e) {
      setComentarios([]);
      setErro(mensagemDoErro(e, aoExpirar));
    }
  }, [aoExpirar]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const tituloDoPost = (id: number) => posts.find((p) => p.id === id)?.title ?? "Postagem apagada";

  async function apagar(item: Comentario) {
    const aviso = item.parent_id === null ? "Apagar este comentário e todas as respostas dele?" : "Apagar esta resposta?";
    if (!window.confirm(`${aviso} Isso some do site.`)) return;
    setErro("");
    setAviso("");
    try {
      await comentariosAdmin.apagar(item.id);
      setAviso("Comentário apagado.");
      await carregar();
    } catch (e) {
      setErro(mensagemDoErro(e, aoExpirar));
    }
  }

  return (
    <section className="admin-cartao" aria-label="Comentários do blog">
      <h2 className="admin-cartao__titulo">Comentários do blog</h2>
      <p className="admin-dica">Os visitantes comentam direto nas postagens. Aqui você pode apagar o que for inadequado.</p>

      {erro ? (
        <p role="alert" className="admin-erro">
          {erro}
        </p>
      ) : null}
      {aviso ? (
        <p role="status" className="admin-dica">
          {aviso}
        </p>
      ) : null}

      {comentarios === null ? <p className="admin-dica">Carregando...</p> : null}
      {comentarios?.length === 0 ? <p className="admin-dica">Nenhum comentário ainda.</p> : null}

      <ul className="admin-lista">
        {comentarios?.map((item) => (
          <li key={item.id} className="admin-item admin-item--comentario">
            <div className="admin-item__dados">
              <strong>
                {item.author_name}
                {item.parent_id !== null ? " (resposta)" : ""}
              </strong>
              <span>Em: {tituloDoPost(item.post_id)}</span>
              <p className="admin-item__texto">{item.content}</p>
            </div>
            <div className="admin-item__acoes">
              <button type="button" className="admin-botao admin-botao--texto" onClick={() => void apagar(item)}>
                Apagar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
