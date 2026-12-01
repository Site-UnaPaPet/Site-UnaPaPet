import { useEffect, useId, useMemo, useState } from "react";

import { ApiError } from "@/services/api";
import {
  comentar,
  listarComentarios,
  NOME_MAXIMO,
  TEXTO_MAXIMO,
  type Comentario,
} from "@/services/comentarios";

import { tempoDoComentario } from "./tempo";

const CHAVE_NOME = "unapapet:nome"; // lembra o nome da pessoa neste navegador, para ela não digitar de novo

function lerNomeSalvo(): string {
  try {
    return localStorage.getItem(CHAVE_NOME) ?? "";
  } catch {
    return "";
  }
}

function salvarNome(nome: string) {
  try {
    localStorage.setItem(CHAVE_NOME, nome);
  } catch {
    /* sem armazenamento: tudo bem, só não lembra */
  }
}

// Inicial do nome dentro do círculo, com uma de 4 cores (sempre a mesma para o mesmo nome)
const CORES = ["blog-avatar--a", "blog-avatar--b", "blog-avatar--c", "blog-avatar--d"];
function Avatar({ nome, pequeno = false }: { nome: string; pequeno?: boolean }) {
  let soma = 0;
  for (const letra of nome) soma += letra.charCodeAt(0);
  return (
    <span aria-hidden className={`blog-avatar ${CORES[soma % CORES.length]}${pequeno ? " blog-avatar--pequeno" : ""}`}>
      {nome.trim().charAt(0).toUpperCase()}
    </span>
  );
}

interface FormularioProps {
  postId: number;
  parentId: number | null;
  textoInicial?: string;
  rotuloEnviar: string;
  aoEnviar: (comentario: Comentario) => void;
  aoCancelar?: () => void;
  autoFocar?: boolean;
}

// Nome + mensagem. Serve para comentar na postagem e para responder a um comentário.
function Formulario({ postId, parentId, textoInicial = "", rotuloEnviar, aoEnviar, aoCancelar, autoFocar }: FormularioProps) {
  const id = useId();
  const [nome, setNome] = useState(lerNomeSalvo);
  const [texto, setTexto] = useState(textoInicial);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    const nomeLimpo = nome.trim();
    const textoLimpo = texto.trim();
    if (!nomeLimpo || !textoLimpo) {
      setErro("Escreva seu nome e a mensagem.");
      return;
    }
    setEnviando(true);
    setErro("");
    try {
      const criado = await comentar(postId, { author_name: nomeLimpo, content: textoLimpo, parent_id: parentId });
      salvarNome(nomeLimpo);
      setTexto("");
      aoEnviar(criado);
    } catch (e) {
      setErro(e instanceof ApiError && e.status === 422 ? "Confira o nome e a mensagem." : e instanceof Error ? e.message : "Não foi possível enviar.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="blog-form" onSubmit={enviar}>
      <label className="blog-form__campo" htmlFor={`${id}-nome`}>
        <span className="blog-form__rotulo">Seu nome</span>
        <input
          id={`${id}-nome`}
          className="blog-form__input"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          maxLength={NOME_MAXIMO}
          autoComplete="name"
          required
        />
      </label>
      <label className="blog-form__campo" htmlFor={`${id}-texto`}>
        <span className="blog-form__rotulo">Mensagem</span>
        <textarea
          id={`${id}-texto`}
          className="blog-form__input blog-form__input--texto"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          maxLength={TEXTO_MAXIMO}
          rows={3}
          autoFocus={autoFocar}
          onFocus={(e) => {
            // ao responder, o texto já vem com "@Nome ": o cursor fica no fim para a pessoa só continuar a escrever
            if (autoFocar) e.currentTarget.setSelectionRange(e.currentTarget.value.length, e.currentTarget.value.length);
          }}
          required
        />
      </label>
      {erro ? (
        <p role="alert" className="blog-form__erro">
          {erro}
        </p>
      ) : null}
      <div className="blog-form__acoes">
        <button type="submit" className="blog-botao" disabled={enviando}>
          {enviando ? "Enviando..." : rotuloEnviar}
        </button>
        {aoCancelar ? (
          <button type="button" className="blog-botao blog-botao--claro" onClick={aoCancelar}>
            Cancelar
          </button>
        ) : null}
      </div>
    </form>
  );
}

interface Linha {
  comentario: Comentario;
  respostas: Comentario[];
}

// Separa os comentários da postagem (no topo) das respostas. Resposta a resposta fica junto do comentário de origem.
function montarConversas(comentarios: Comentario[]): Linha[] {
  const porId = new Map(comentarios.map((c) => [c.id, c]));
  const raizDe = (c: Comentario): number => {
    let atual = c;
    while (atual.parent_id !== null && porId.has(atual.parent_id)) atual = porId.get(atual.parent_id)!;
    return atual.id;
  };
  const conversas = new Map<number, Linha>();
  for (const c of comentarios) {
    if (c.parent_id === null || !porId.has(c.parent_id)) conversas.set(c.id, { comentario: c, respostas: [] });
  }
  for (const c of comentarios) {
    if (conversas.has(c.id)) continue;
    conversas.get(raizDe(c))?.respostas.push(c);
  }
  return [...conversas.values()];
}

interface ItemProps {
  comentario: Comentario;
  resposta?: boolean;
  respondendo: boolean;
  aoResponder: () => void;
}

function Item({ comentario, resposta = false, respondendo, aoResponder }: ItemProps) {
  return (
    <div className={`blog-comentario${resposta ? " blog-comentario--resposta" : ""}`}>
      <Avatar nome={comentario.author_name} pequeno={resposta} />
      <div className="blog-comentario__corpo">
        <div className="blog-comentario__balao">
          <p className="blog-comentario__cabecalho">
            <strong className="blog-comentario__autor">{comentario.author_name}</strong>
            <time className="blog-comentario__tempo" dateTime={comentario.created_at}>
              {tempoDoComentario(comentario.created_at)}
            </time>
          </p>
          <p className="blog-comentario__texto">{comentario.content}</p>
        </div>
        <button type="button" className="blog-comentario__responder" aria-expanded={respondendo} onClick={aoResponder}>
          Responder
        </button>
      </div>
    </div>
  );
}

// Tudo que fica embaixo de uma postagem: lista de comentários (com respostas) e o campo para comentar.
export default function Comentarios({ postId }: { postId: number }) {
  const [comentarios, setComentarios] = useState<Comentario[] | null>(null);
  const [erro, setErro] = useState("");
  // Qual comentário está com o campo de resposta aberto (só um por vez)
  const [respondendoA, setRespondendoA] = useState<Comentario | null>(null);

  useEffect(() => {
    let ativo = true;
    listarComentarios(postId)
      .then((lista) => ativo && setComentarios(lista))
      .catch((e: unknown) => {
        if (!ativo) return;
        setComentarios([]);
        setErro(e instanceof Error ? e.message : "Não foi possível carregar os comentários.");
      });
    return () => {
      ativo = false;
    };
  }, [postId]);

  const conversas = useMemo(() => montarConversas(comentarios ?? []), [comentarios]);
  const total = comentarios?.length ?? 0;

  function adicionar(novo: Comentario) {
    setComentarios((atuais) => [...(atuais ?? []), novo]);
    setRespondendoA(null);
  }

  function formularioDeResposta(alvo: Comentario, ehResposta: boolean) {
    return respondendoA?.id === alvo.id ? (
      <div className={`blog-resposta-form${ehResposta ? " blog-resposta-form--resposta" : ""}`}>
        <Formulario
          postId={postId}
          parentId={alvo.id}
          textoInicial={ehResposta ? `@${alvo.author_name} ` : ""}
          rotuloEnviar="Enviar resposta"
          aoEnviar={adicionar}
          aoCancelar={() => setRespondendoA(null)}
          autoFocar
        />
      </div>
    ) : null;
  }

  return (
    <section className="blog-comentarios" aria-label="Comentários">
      <h3 className="blog-comentarios__titulo">Comentários{comentarios ? ` (${total})` : ""}</h3>

      {comentarios === null ? <p className="blog-aviso">Carregando comentários...</p> : null}
      {erro ? (
        <p role="alert" className="blog-aviso blog-aviso--erro">
          {erro}
        </p>
      ) : null}
      {comentarios && !erro && total === 0 ? <p className="blog-aviso">Seja o primeiro a comentar.</p> : null}

      <ul className="blog-conversas">
        {conversas.map(({ comentario, respostas }) => (
          <li key={comentario.id} className="blog-conversa">
            <Item
              comentario={comentario}
              respondendo={respondendoA?.id === comentario.id}
              aoResponder={() => setRespondendoA(respondendoA?.id === comentario.id ? null : comentario)}
            />
            {formularioDeResposta(comentario, false)}

            {respostas.length > 0 ? (
              <ul className="blog-respostas">
                {respostas.map((resposta) => (
                  <li key={resposta.id}>
                    <Item
                      comentario={resposta}
                      resposta
                      respondendo={respondendoA?.id === resposta.id}
                      aoResponder={() => setRespondendoA(respondendoA?.id === resposta.id ? null : resposta)}
                    />
                    {formularioDeResposta(resposta, true)}
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>

      <div className="blog-novo">
        <h4 className="blog-novo__titulo">Deixe seu comentário</h4>
        <Formulario postId={postId} parentId={null} rotuloEnviar="Comentar" aoEnviar={adicionar} />
      </div>
    </section>
  );
}
