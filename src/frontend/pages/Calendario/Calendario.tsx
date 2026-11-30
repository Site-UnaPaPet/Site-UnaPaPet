import { useEffect, useState, type FormEvent } from "react";
import { Dialog } from "radix-ui";
import {
  CalendarDays,
  CalendarHeart,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Megaphone,
  PawPrint,
  Plus,
  X,
} from "lucide-react";

import PageBanner from "@/components/layout/PageBanner";
import { ApiError } from "@/services/api";
import { entrar, souAdmin } from "@/services/auth";
import { eventosAdmin, listarEventos, type Evento } from "@/services/eventos";

import "@/styles/pages/calendario.css";

const DIAS_DA_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const formatoMes = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });
const formatoData = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "numeric", month: "short" });
const formatoDiaCompleto = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const formatoHora = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

function mensagemDeErro(erro: unknown): string {
  return erro instanceof ApiError ? erro.message : "Erro inesperado.";
}

function primeiraMaiuscula(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Chave "AAAA-MM-DD" no horário local, para comparar dias sem se preocupar com as horas
function chaveDoDia(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${data.getFullYear()}-${mes}-${dia}`;
}

// Casas do mês: começa com espaços vazios até o dia da semana do dia 1 (null = casa vazia)
function diasDoMes(mes: Date): (Date | null)[] {
  const ano = mes.getFullYear();
  const indiceMes = mes.getMonth();
  const vazios = new Date(ano, indiceMes, 1).getDay();
  const totalDeDias = new Date(ano, indiceMes + 1, 0).getDate();

  const casas: (Date | null)[] = Array.from({ length: vazios }, () => null);
  for (let dia = 1; dia <= totalDeDias; dia++) casas.push(new Date(ano, indiceMes, dia));
  return casas;
}

function horaDoEvento(evento: Evento): string {
  return formatoHora.format(new Date(evento.starts_at));
}

// "Seg., 1 de dez. · 10:00"
function quandoAcontece(evento: Evento): string {
  return `${formatoData.format(new Date(evento.starts_at))} · ${horaDoEvento(evento)}`;
}

// Campo de texto do formulário: vazio vira null, para o backend gravar "sem valor"
function textoOuNulo(dados: FormData, campo: string): string | null {
  const valor = String(dados.get(campo) ?? "").trim();
  return valor === "" ? null : valor;
}

// O balão sai do lado de dentro nas colunas das pontas, para não vazar da tela
function classeDoBalao(data: Date): string {
  const coluna = data.getDay();
  if (coluna <= 1) return "calendario-balao calendario-balao-esquerda";
  if (coluna >= 5) return "calendario-balao calendario-balao-direita";
  return "calendario-balao";
}

interface CartaoEventoProps {
  evento: Evento;
}

function CartaoEvento({ evento }: CartaoEventoProps) {
  return (
    <li className="calendario-evento">
      {evento.image_url ? (
        <img src={evento.image_url} alt="" className="calendario-evento-miniatura" loading="lazy" />
      ) : (
        <div aria-hidden className="calendario-evento-miniatura calendario-evento-miniatura-vazia">
          <PawPrint />
        </div>
      )}

      <div className="calendario-evento-info">
        <h3 className="calendario-evento-titulo">{evento.title}</h3>
        <p className="calendario-evento-detalhe">
          <MapPin aria-hidden />
          <span className="sr-only">Local: </span>
          {evento.location ?? "Local a definir"}
        </p>
        <p className="calendario-evento-detalhe">
          <Clock aria-hidden />
          <span className="sr-only">Quando: </span>
          <time dateTime={evento.starts_at}>{quandoAcontece(evento)}</time>
        </p>
      </div>
    </li>
  );
}

interface FormularioLoginProps {
  aoEntrar: () => void;
}

// Login de admin dentro do painel do dia (o site ainda não tem uma página de login)
function FormularioLogin({ aoEntrar }: FormularioLoginProps) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    setEnviando(true);
    setErro("");
    try {
      await entrar({ email: String(dados.get("email")), password: String(dados.get("senha")) });
      if (await souAdmin()) aoEntrar();
      else setErro("Esta conta não é de administrador.");
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="calendario-form" onSubmit={enviar}>
      <p className="calendario-form-dica">Só administradores podem adicionar eventos. Entre com sua conta de admin:</p>
      <label className="calendario-campo">
        E-mail
        <input name="email" type="email" required autoComplete="username" />
      </label>
      <label className="calendario-campo">
        Senha
        <input name="senha" type="password" required autoComplete="current-password" />
      </label>
      {erro ? <p className="calendario-aviso-erro" role="alert">{erro}</p> : null}
      <button type="submit" className="calendario-botao" disabled={enviando}>
        {enviando ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}

interface FormularioEventoProps {
  dia: string; // "AAAA-MM-DD"
  aoCriar: (evento: Evento) => void;
}

function FormularioEvento({ dia, aoCriar }: FormularioEventoProps) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formulario = e.currentTarget;
    const dados = new FormData(formulario);
    setEnviando(true);
    setErro("");
    setSucesso("");
    try {
      const novo = await eventosAdmin.criar({
        title: String(dados.get("titulo")).trim(),
        starts_at: `${dia}T${String(dados.get("hora"))}:00`,
        location: textoOuNulo(dados, "local"),
        description: textoOuNulo(dados, "descricao"),
        image_url: textoOuNulo(dados, "imagem"),
      });
      aoCriar(novo);
      formulario.reset();
      setSucesso(`"${novo.title}" adicionado!`);
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="calendario-form" onSubmit={enviar}>
      <h3 className="calendario-form-titulo">
        <Plus aria-hidden /> Adicionar evento
      </h3>
      <label className="calendario-campo">
        Título *
        <input name="titulo" required maxLength={150} placeholder="Ex.: Feira de Adoção" />
      </label>
      <label className="calendario-campo">
        Horário *
        <input name="hora" type="time" required defaultValue="09:00" />
      </label>
      <label className="calendario-campo">
        Local
        <input name="local" maxLength={150} placeholder="Ex.: Praça da Liberdade" />
      </label>
      <label className="calendario-campo">
        Descrição
        <textarea name="descricao" rows={2} />
      </label>
      <label className="calendario-campo">
        Link da imagem
        <input name="imagem" type="url" maxLength={500} placeholder="https://..." />
      </label>
      {erro ? <p className="calendario-aviso-erro" role="alert">{erro}</p> : null}
      {sucesso ? <p className="calendario-form-sucesso" role="status">{sucesso}</p> : null}
      <button type="submit" className="calendario-botao" disabled={enviando}>
        {enviando ? "Salvando..." : "Salvar evento"}
      </button>
    </form>
  );
}

interface PainelDoDiaProps {
  dia: Date | null; // null = painel fechado
  eventosDoDia: Evento[];
  admin: boolean | null; // null = ainda verificando
  aoFechar: () => void;
  aoCriar: (evento: Evento) => void;
  aoEntrar: () => void;
}

// Janela que abre ao clicar numa data: eventos daquele dia e, para admin, o formulário de novo evento
function PainelDoDia({ dia, eventosDoDia, admin, aoFechar, aoCriar, aoEntrar }: PainelDoDiaProps) {
  return (
    <Dialog.Root open={dia !== null} onOpenChange={(aberto) => !aberto && aoFechar()}>
      <Dialog.Portal>
        <Dialog.Overlay className="calendario-painel-fundo" />
        <Dialog.Content className="calendario-painel">
          {dia ? (
            <>
              <header className="calendario-painel-cabecalho">
                <Dialog.Title className="calendario-painel-titulo">
                  {primeiraMaiuscula(formatoDiaCompleto.format(dia))}
                </Dialog.Title>
                <Dialog.Close className="calendario-seta" aria-label="Fechar">
                  <X aria-hidden />
                </Dialog.Close>
              </header>

              <Dialog.Description className="sr-only">Eventos deste dia e opção de adicionar um novo.</Dialog.Description>

              {eventosDoDia.length === 0 ? (
                <p className="calendario-aviso">Nenhum evento neste dia.</p>
              ) : (
                <ul className="calendario-lista">
                  {eventosDoDia.map((evento) => (
                    <CartaoEvento key={evento.id} evento={evento} />
                  ))}
                </ul>
              )}

              <hr className="calendario-divisor" />

              {admin === null ? (
                <p className="calendario-aviso">Verificando acesso...</p>
              ) : admin ? (
                <FormularioEvento dia={chaveDoDia(dia)} aoCriar={aoCriar} />
              ) : (
                <FormularioLogin aoEntrar={aoEntrar} />
              )}
            </>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function Calendario() {
  // Sempre o dia 1 do mês exibido
  const [mesExibido, setMesExibido] = useState(() => {
    const hoje = new Date();
    return new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  });
  const [eventos, setEventos] = useState<Evento[] | null>(null); // null = carregando
  const [erro, setErro] = useState("");
  const [diaAberto, setDiaAberto] = useState<Date | null>(null);
  const [admin, setAdmin] = useState<boolean | null>(null); // null = verificando

  useEffect(() => {
    listarEventos()
      .then(setEventos)
      .catch((e: unknown) => setErro(mensagemDeErro(e)));

    // Sem conexão também conta como "não é admin": o painel mostra o login
    souAdmin()
      .then(setAdmin)
      .catch(() => setAdmin(false));
  }, []);

  function mudarMes(quantidade: number) {
    setMesExibido((atual) => new Date(atual.getFullYear(), atual.getMonth() + quantidade, 1));
  }

  // Coloca o evento novo na lista, mantendo a ordem por data (como a API devolve)
  function adicionarEvento(novo: Evento) {
    setEventos((atuais) => [...(atuais ?? []), novo].sort((a, b) => a.starts_at.localeCompare(b.starts_at)));
  }

  const agora = new Date();
  const hoje = chaveDoDia(agora);
  const casas = diasDoMes(mesExibido);

  const eventosPorDia = new Map<string, Evento[]>();
  for (const evento of eventos ?? []) {
    const chave = chaveDoDia(new Date(evento.starts_at));
    eventosPorDia.set(chave, [...(eventosPorDia.get(chave) ?? []), evento]);
  }

  // A API já devolve do mais próximo ao mais distante; aqui ficam só os que ainda não passaram
  const proximosEventos = (eventos ?? []).filter((evento) => new Date(evento.starts_at) >= agora);

  return (
    <>
      <PageBanner
        titulo="Calendário de Eventos"
        subtitulo="Fique por dentro de todas as atividades do UnaPáPet"
        icone={<CalendarDays />}
        ilustracao={<CalendarHeart />}
      />

      <div className="calendario-pagina">
        <section className="calendario-card" aria-labelledby="calendario-mes">
          <header className="calendario-cabecalho">
            <button type="button" className="calendario-seta" onClick={() => mudarMes(-1)} aria-label="Mês anterior">
              <ChevronLeft aria-hidden />
            </button>
            <h2 id="calendario-mes" className="calendario-mes" aria-live="polite">
              {primeiraMaiuscula(formatoMes.format(mesExibido))}
            </h2>
            <button type="button" className="calendario-seta" onClick={() => mudarMes(1)} aria-label="Próximo mês">
              <ChevronRight aria-hidden />
            </button>
          </header>

          <div className="calendario-grid">
            {DIAS_DA_SEMANA.map((dia) => (
              <span key={dia} className="calendario-dia-semana" aria-hidden>
                {dia}
              </span>
            ))}

            {casas.map((data, indice) => {
              if (!data) return <span key={`vazio-${indice}`} aria-hidden />;

              const chave = chaveDoDia(data);
              const doDia = eventosPorDia.get(chave);
              const classes = ["calendario-dia"];
              if (chave === hoje) classes.push("calendario-dia-hoje");
              if (doDia) classes.push("calendario-dia-com-evento");

              return (
                <button
                  key={chave}
                  type="button"
                  className={classes.join(" ")}
                  onClick={() => setDiaAberto(data)}
                  aria-current={chave === hoje ? "date" : undefined}
                  aria-label={`${formatoDiaCompleto.format(data)}${doDia ? `, ${doDia.length} evento(s)` : ""}`}
                >
                  {data.getDate()}
                  {doDia ? (
                    <span aria-hidden className={classeDoBalao(data)}>
                      {doDia.map((evento) => (
                        <span key={evento.id} className="calendario-balao-linha">
                          <strong>{horaDoEvento(evento)}</strong> {evento.title}
                        </span>
                      ))}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </section>

        <section className="calendario-card calendario-eventos" aria-labelledby="calendario-proximos" aria-live="polite">
          <h2 id="calendario-proximos" className="calendario-eventos-titulo">
            <Megaphone aria-hidden />
            Próximos Eventos
          </h2>

          {erro ? (
            <p className="calendario-aviso calendario-aviso-erro">{erro}</p>
          ) : eventos === null ? (
            <p className="calendario-aviso">Carregando eventos...</p>
          ) : proximosEventos.length === 0 ? (
            <p className="calendario-aviso">Nenhum evento agendado por enquanto.</p>
          ) : (
            <ul className="calendario-lista">
              {proximosEventos.map((evento) => (
                <CartaoEvento key={evento.id} evento={evento} />
              ))}
            </ul>
          )}
        </section>
      </div>

      <PainelDoDia
        dia={diaAberto}
        eventosDoDia={diaAberto ? (eventosPorDia.get(chaveDoDia(diaAberto)) ?? []) : []}
        admin={admin}
        aoFechar={() => setDiaAberto(null)}
        aoCriar={adicionarEvento}
        aoEntrar={() => setAdmin(true)}
      />
    </>
  );
}
