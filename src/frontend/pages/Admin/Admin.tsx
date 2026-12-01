import { useCallback, useEffect, useState } from "react";

import { ApiError } from "@/services/api";
import { entrar, sair, souAdmin } from "@/services/auth";

import PainelComentarios from "./PainelComentarios";
import PainelEventos from "./PainelEventos";
import PainelPosts from "./PainelPosts";

import "@/styles/pages/admin.css";

// O backend identifica cada conta por um e-mail. Na tela o admin digita só o "usuário"; por trás ele vira usuario@unapapet.org,
// que é o ADMIN_EMAIL do .env (ex.: usuário "admin" = ADMIN_EMAIL=admin@unapapet.org). Não precisa ser um e-mail de verdade.
const DOMINIO_DO_USUARIO = "unapapet.org";
const paraLogin = (usuario: string) => {
  const limpo = usuario.trim().toLowerCase();
  return limpo.includes("@") ? limpo : `${limpo}@${DOMINIO_DO_USUARIO}`;
};

type Etapa = "verificando" | "senha" | "painel";
type Aba = "posts" | "eventos" | "comentarios";

// Tela de entrada: a senha é conferida pelo servidor (login de admin). Não existe senha escrita no código do site.
function TelaSenha({ aoEntrar, aviso }: { aoEntrar: () => void; aviso: string }) {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [entrando, setEntrando] = useState(false);
  const [erro, setErro] = useState(aviso);

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    setEntrando(true);
    setErro("");
    try {
      await entrar({ email: paraLogin(usuario), password: senha });
      if (await souAdmin()) aoEntrar();
      else setErro("Esta conta não tem permissão de administrador.");
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) setErro("Usuário ou senha incorretos.");
      else setErro(e instanceof Error ? e.message : "Algo deu errado. Tente de novo.");
    } finally {
      setEntrando(false);
    }
  }

  return (
    <form className="admin-cartao admin-entrada" onSubmit={enviar}>
      <h1 className="admin-entrada__titulo">Área administrativa</h1>
      <p className="admin-dica">Entre com seu usuário e senha para publicar postagens e eventos.</p>

      <label className="admin-campo">
        <span className="admin-campo__rotulo">Usuário</span>
        <input
          className="admin-input"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoFocus
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          required
        />
      </label>

      <label className="admin-campo">
        <span className="admin-campo__rotulo">Senha</span>
        <input
          className="admin-input"
          type="password"
          autoComplete="current-password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
        />
      </label>

      {erro ? (
        <p role="alert" className="admin-erro">
          {erro}
        </p>
      ) : null}

      <button type="submit" className="admin-botao" disabled={entrando}>
        {entrando ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}

export default function Admin() {
  const [etapa, setEtapa] = useState<Etapa>("verificando");
  const [aba, setAba] = useState<Aba>("posts");
  const [aviso, setAviso] = useState("");

  // Ao abrir, vê se já existe um login de admin válido (cookie). Se sim, nem pede a senha de novo.
  useEffect(() => {
    souAdmin()
      .then((ok) => setEtapa(ok ? "painel" : "senha"))
      .catch((e: unknown) => {
        setAviso(e instanceof Error ? e.message : "");
        setEtapa("senha");
      });
  }, []);

  const voltarParaSenha = useCallback(() => {
    setAviso("Sua sessão expirou. Digite a senha de novo.");
    setEtapa("senha");
  }, []);

  async function sairDaConta() {
    try {
      await sair();
    } finally {
      setAviso("");
      setEtapa("senha");
    }
  }

  if (etapa === "verificando") {
    return (
      <section className="admin">
        <p role="status" className="admin-dica">
          Carregando...
        </p>
      </section>
    );
  }

  if (etapa === "senha") {
    return (
      <section className="admin">
        <TelaSenha
          aviso={aviso}
          aoEntrar={() => {
            setAviso("");
            setEtapa("painel");
          }}
        />
      </section>
    );
  }

  return (
    <section className="admin">
      <div className="admin-topo">
        <h1 className="admin-topo__titulo">Área administrativa</h1>
        <button type="button" className="admin-botao admin-botao--claro" onClick={() => void sairDaConta()}>
          Sair
        </button>
      </div>

      <div role="tablist" aria-label="O que você quer gerenciar" className="admin-abas">
        <button
          type="button"
          role="tab"
          id="aba-posts"
          aria-selected={aba === "posts"}
          aria-controls="painel-posts"
          className={`admin-aba${aba === "posts" ? " is-ativa" : ""}`}
          onClick={() => setAba("posts")}
        >
          Postagens do blog
        </button>
        <button
          type="button"
          role="tab"
          id="aba-eventos"
          aria-selected={aba === "eventos"}
          aria-controls="painel-eventos"
          className={`admin-aba${aba === "eventos" ? " is-ativa" : ""}`}
          onClick={() => setAba("eventos")}
        >
          Eventos do calendário
        </button>
        <button
          type="button"
          role="tab"
          id="aba-comentarios"
          aria-selected={aba === "comentarios"}
          aria-controls="painel-comentarios"
          className={`admin-aba${aba === "comentarios" ? " is-ativa" : ""}`}
          onClick={() => setAba("comentarios")}
        >
          Comentários
        </button>
      </div>

      <div role="tabpanel" id={`painel-${aba}`} aria-labelledby={`aba-${aba}`}>
        {aba === "posts" ? <PainelPosts aoExpirar={voltarParaSenha} /> : null}
        {aba === "eventos" ? <PainelEventos aoExpirar={voltarParaSenha} /> : null}
        {aba === "comentarios" ? <PainelComentarios aoExpirar={voltarParaSenha} /> : null}
      </div>
    </section>
  );
}
