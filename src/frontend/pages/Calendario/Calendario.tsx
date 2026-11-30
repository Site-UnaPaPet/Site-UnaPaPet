import { useEffect, useState } from "react";
import { CalendarDays, CalendarHeart, ChevronLeft, ChevronRight, Clock, MapPin, Megaphone, PawPrint } from "lucide-react";

import PageBanner from "@/components/layout/PageBanner";
import { ApiError } from "@/services/api";
import { listarEventos, type Evento } from "@/services/eventos";

import "@/styles/pages/calendario.css";

const DIAS_DA_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const formatoMes = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });
const formatoData = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "numeric", month: "short" });
const formatoHora = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

// Chave "AAAA-MM-DD" no horário local, para comparar dias sem se preocupar com as horas
function chaveDoDia(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${data.getFullYear()}-${mes}-${dia}`;
}

// "novembro de 2026" -> "Novembro de 2026"
function tituloDoMes(mes: Date): string {
  const texto = formatoMes.format(mes);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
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

// "Seg., 1 de dez. · 10:00"
function quandoAcontece(evento: Evento): string {
  const data = new Date(evento.starts_at);
  return `${formatoData.format(data)} · ${formatoHora.format(data)}`;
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

export default function Calendario() {
  // Sempre o dia 1 do mês exibido
  const [mesExibido, setMesExibido] = useState(() => {
    const hoje = new Date();
    return new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  });
  const [eventos, setEventos] = useState<Evento[] | null>(null); // null = carregando
  const [erro, setErro] = useState("");

  useEffect(() => {
    listarEventos()
      .then(setEventos)
      .catch((e: unknown) => setErro(e instanceof ApiError ? e.message : "Erro inesperado."));
  }, []);

  function mudarMes(quantidade: number) {
    setMesExibido((atual) => new Date(atual.getFullYear(), atual.getMonth() + quantidade, 1));
  }

  const agora = new Date();
  const hoje = chaveDoDia(agora);
  const casas = diasDoMes(mesExibido);

  // Dias que têm evento, com os títulos (para o leitor de tela e a dica ao passar o mouse)
  const eventosPorDia = new Map<string, string[]>();
  for (const evento of eventos ?? []) {
    const chave = chaveDoDia(new Date(evento.starts_at));
    eventosPorDia.set(chave, [...(eventosPorDia.get(chave) ?? []), evento.title]);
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
              {tituloDoMes(mesExibido)}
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
              const titulos = eventosPorDia.get(chave);
              const classes = ["calendario-dia"];
              if (chave === hoje) classes.push("calendario-dia-hoje");
              if (titulos) classes.push("calendario-dia-com-evento");

              return (
                <span
                  key={chave}
                  className={classes.join(" ")}
                  title={titulos?.join(", ")}
                  aria-current={chave === hoje ? "date" : undefined}
                >
                  {data.getDate()}
                  {titulos ? <span className="sr-only"> (evento: {titulos.join(", ")})</span> : null}
                </span>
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
    </>
  );
}
