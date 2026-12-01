import { useCallback, useEffect, useState } from "react";

import { eventosAdmin, type Evento } from "@/services/eventos";
import { enviarImagem, urlDaImagem } from "@/services/uploads";

import CampoImagem from "./CampoImagem";
import { agoraParaInput, daApiParaInput, formatarDataHora, mensagemDoErro, paraApi } from "./dados";

// Aba "Eventos do calendário": criar, editar e apagar. O que for salvo aparece no site (página Calendário).
export default function PainelEventos({ aoExpirar }: { aoExpirar: () => void }) {
  const [eventos, setEventos] = useState<Evento[] | null>(null);
  const [editando, setEditando] = useState<Evento | null>(null);

  const [titulo, setTitulo] = useState("");
  const [comecaEm, setComecaEm] = useState(agoraParaInput);
  const [local, setLocal] = useState("");
  const [descricao, setDescricao] = useState("");
  const [imagemAtual, setImagemAtual] = useState<string | null>(null);
  const [arquivo, setArquivo] = useState<File | null>(null);

  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const carregar = useCallback(async () => {
    try {
      setEventos(await eventosAdmin.listar());
    } catch (e) {
      setEventos([]);
      setErro(mensagemDoErro(e, aoExpirar));
    }
  }, [aoExpirar]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  function limpar() {
    setEditando(null);
    setTitulo("");
    setComecaEm(agoraParaInput());
    setLocal("");
    setDescricao("");
    setImagemAtual(null);
    setArquivo(null);
  }

  function editar(evento: Evento) {
    setEditando(evento);
    setTitulo(evento.title);
    setComecaEm(daApiParaInput(evento.starts_at));
    setLocal(evento.location ?? "");
    setDescricao(evento.description ?? "");
    setImagemAtual(evento.image_url);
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
        starts_at: paraApi(comecaEm),
        location: local.trim() || null,
        description: descricao.trim() || null,
        image_url,
      };
      if (editando) await eventosAdmin.atualizar(editando.id, dados);
      else await eventosAdmin.criar(dados);
      setAviso(editando ? "Evento atualizado. Já está no site." : "Evento criado. Já está no site.");
      limpar();
      await carregar();
    } catch (e) {
      setErro(mensagemDoErro(e, aoExpirar));
    } finally {
      setSalvando(false);
    }
  }

  async function apagar(evento: Evento) {
    if (!window.confirm(`Apagar o evento "${evento.title}"? Ele some do site.`)) return;
    setErro("");
    setAviso("");
    try {
      await eventosAdmin.apagar(evento.id);
      if (editando?.id === evento.id) limpar();
      setAviso("Evento apagado.");
      await carregar();
    } catch (e) {
      setErro(mensagemDoErro(e, aoExpirar));
    }
  }

  return (
    <div className="admin-painel">
      <form className="admin-cartao" onSubmit={salvar}>
        <h2 className="admin-cartao__titulo">{editando ? "Editar evento" : "Novo evento"}</h2>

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
          <span className="admin-campo__rotulo">Data e hora *</span>
          <input
            className="admin-input"
            type="datetime-local"
            value={comecaEm}
            onChange={(e) => setComecaEm(e.target.value)}
            required
          />
        </label>

        <label className="admin-campo">
          <span className="admin-campo__rotulo">Local</span>
          <input className="admin-input" value={local} onChange={(e) => setLocal(e.target.value)} maxLength={150} />
        </label>

        <label className="admin-campo">
          <span className="admin-campo__rotulo">Descrição</span>
          <textarea className="admin-input" rows={4} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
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
            {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Criar evento"}
          </button>
          {editando ? (
            <button type="button" className="admin-botao admin-botao--claro" onClick={limpar}>
              Cancelar edição
            </button>
          ) : null}
        </div>
      </form>

      <section className="admin-cartao" aria-label="Eventos cadastrados">
        <h2 className="admin-cartao__titulo">Eventos cadastrados</h2>
        {eventos === null ? <p className="admin-dica">Carregando...</p> : null}
        {eventos?.length === 0 ? <p className="admin-dica">Nenhum evento ainda.</p> : null}
        <ul className="admin-lista">
          {eventos?.map((item) => (
            <li key={item.id} className="admin-item">
              <div className="admin-item__miniatura">
                {item.image_url ? <img src={urlDaImagem(item.image_url)} alt="" loading="lazy" /> : null}
              </div>
              <div className="admin-item__dados">
                <strong>{item.title}</strong>
                <span>{formatarDataHora(item.starts_at)}</span>
              </div>
              <div className="admin-item__acoes">
                <button type="button" className="admin-botao admin-botao--claro" onClick={() => editar(item)}>
                  Editar
                </button>
                <button type="button" className="admin-botao admin-botao--texto" onClick={() => void apagar(item)}>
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
