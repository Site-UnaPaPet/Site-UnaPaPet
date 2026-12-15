import { useEffect, useState } from "react";

import calendario3d from "@/assets/calendario-3d.webp";
import iconeCalendario from "@/assets/icone-calendario.svg";
import iconeLocal from "@/assets/icone-local.svg";
import iconeRelogio from "@/assets/icone-relogio.svg";
import iconeSetaDireita from "@/assets/icone-seta-direita.svg";
import iconeSetaEsquerda from "@/assets/icone-seta-esquerda.svg";
import ondaBanner from "@/assets/onda-banner-calendario.svg";
import patinhaTextura from "@/assets/patinha-textura.webp";
import Icone from "@/components/Icone";
import { ApiError } from "@/services/api";
import { listarEventos, type Evento } from "@/services/eventos";
import { urlDaImagem } from "@/services/uploads";

import "@/styles/pages/calendario.css";

const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];
const DIAS_DA_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

// Patinhas do banner (só enfeite): posição no design de 1920px, opacidade e giro
const PATINHAS = [
  { id: "p1", x: 672, y: 157, opacidade: 1 },
  { id: "p2", x: 796, y: 230, opacidade: 1 },
  { id: "p3", x: 915, y: 161, opacidade: 0.54 },
  { id: "p4", x: 1035, y: 230, opacidade: 1 },
  { id: "p5", x: 1174, y: 168, opacidade: 1 },
  { id: "p6", x: 1306, y: 259, opacidade: 0.54 },
  { id: "p7", x: 1439, y: 184, opacidade: 1 },
  { id: "p8", x: 1571, y: 270, opacidade: 1 },
];

const MAXIMO_PROXIMOS = 3;

// Eventos fixos no código, mostrados junto com os que vêm da API (ids negativos para não bater com os do banco)
const EVENTOS_FIXOS: Evento[] = [
  {
    id: -1,
    title: "Mutirão de Castração",
    description: "Com VetMóvel. Cadastro pelo link ou WhatsApp (31) 98604-0603. Realização: SEPA - Prefeitura de Betim.",
    location: "CRAS Alto Boa Vista - Rua Recanto do Sossego, 509, Citrolândia, Betim/MG",
    starts_at: "2026-12-06T08:00:00",
    image_url: null,
  },
  {
    id: -2,
    title: "Mutirão de Castração",
    description: "Com VetMóvel. Cadastro pelo link ou WhatsApp (31) 98604-0603. Realização: SEPA - Prefeitura de Betim.",
    location: "CRAS Alto Boa Vista - Rua Recanto do Sossego, 509, Citrolândia, Betim/MG",
    starts_at: "2026-12-07T08:00:00",
    image_url: null,
  },
];

const doisDigitos = (n: number) => String(n).padStart(2, "0");

// "2026-12-01T10:00:00" -> "2026-12-01". As datas da API vêm sem fuso, então nada de new Date(texto).
const diaDoEvento = (evento: Evento) => evento.starts_at.slice(0, 10);

// "2026-12-01T10:00:00" -> "01/12 às 10:00"
function formatarQuando(iso: string) {
  const [data, hora = ""] = iso.split("T");
  const [, mes, dia] = data.split("-");
  return `${dia}/${mes} às ${hora.slice(0, 5)}`;
}

// "2026-12-01" -> "01/12"
const formatarDia = (dia: string) => `${dia.slice(8, 10)}/${dia.slice(5, 7)}`;

// Mesmo formato da API, no horário do navegador, para comparar com starts_at
function agoraEmTexto() {
  const d = new Date();
  return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}T${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}:00`;
}

export default function Calendario() {
  const hoje = new Date();
  const [ano, setAno] = useState(hoje.getFullYear());
  const [mes, setMes] = useState(hoje.getMonth()); // 0 = janeiro
  const [eventos, setEventos] = useState<Evento[] | null>(null); // null = carregando
  const [erro, setErro] = useState("");
  const [diaEscolhido, setDiaEscolhido] = useState<string | null>(null); // "AAAA-MM-DD" do dia clicado

  useEffect(() => {
    let ativo = true;
    listarEventos()
      .then((lista) => ativo && setEventos(lista))
      .catch((e: unknown) => ativo && setErro(e instanceof ApiError ? e.message : "Erro inesperado."));
    return () => {
      ativo = false;
    };
  }, []);

  function mudarMes(passo: number) {
    const novo = new Date(ano, mes + passo, 1);
    setAno(novo.getFullYear());
    setMes(novo.getMonth());
    setDiaEscolhido(null);
  }

  // Fixos + os da API (enquanto carrega ou se a API falhar, os fixos já aparecem)
  const todosEventos = [...EVENTOS_FIXOS, ...(eventos ?? [])];

  // Quantos eventos há em cada dia (chave "AAAA-MM-DD")
  const nomesPorDia = new Map<string, string[]>();
  for (const evento of todosEventos) {
    const dia = diaDoEvento(evento);
    nomesPorDia.set(dia, [...(nomesPorDia.get(dia) ?? []), evento.title]);
  }

  // Células do mês: espaços vazios até o primeiro dia da semana, depois os dias
  const diasNoMes = new Date(ano, mes + 1, 0).getDate();
  const espacos = new Date(ano, mes, 1).getDay();
  const semanas = Math.ceil((espacos + diasNoMes) / 7);
  const celulas: (number | null)[] = [
    ...Array.from({ length: espacos }, () => null),
    ...Array.from({ length: diasNoMes }, (_, i) => i + 1),
  ];

  const agora = agoraEmTexto();
  // Sem dia escolhido: os próximos eventos. Com dia escolhido: só os eventos daquele dia.
  const ordenados = [...todosEventos].sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const exibidos = diaEscolhido
    ? ordenados.filter((evento) => diaDoEvento(evento) === diaEscolhido)
    : ordenados.filter((evento) => evento.starts_at >= agora).slice(0, MAXIMO_PROXIMOS);

  return (
    <div className="calendario">
      <section className="calendario-banner">
        <img src={ondaBanner} alt="" aria-hidden className="calendario-banner__onda" />
        {PATINHAS.map((p, i) => (
          <img
            key={p.id}
            src={patinhaTextura}
            alt=""
            aria-hidden
            className={`calendario-patinha calendario-patinha--${i + 1}`}
            style={{ opacity: p.opacidade }}
          />
        ))}
        <Icone src={iconeCalendario} className="calendario-banner__icone" />
        <img src={calendario3d} alt="" aria-hidden className="calendario-banner__ilustracao" />
        <div className="calendario-banner__texto">
          <h1 className="calendario-banner__titulo">Calendário de Eventos</h1>
          <p className="calendario-banner__subtitulo">Fique por dentro de todas as atividades do UnaPáPet</p>
        </div>
      </section>

      <div className="calendario-conteudo">
        <section aria-labelledby="titulo-mes" className="calendario-cartao calendario-mensal">
          <button type="button" className="calendario-mensal__seta calendario-mensal__seta--esquerda" onClick={() => mudarMes(-1)} aria-label="Mês anterior">
            <Icone src={iconeSetaEsquerda} />
          </button>
          <h2 id="titulo-mes" aria-live="polite" className="calendario-mensal__titulo">
            {MESES[mes]} de {ano}
          </h2>
          <button type="button" className="calendario-mensal__seta calendario-mensal__seta--direita" onClick={() => mudarMes(1)} aria-label="Próximo mês">
            <Icone src={iconeSetaDireita} />
          </button>

          <ul className="calendario-semana">
            {DIAS_DA_SEMANA.map((dia) => (
              <li key={dia}>{dia}</li>
            ))}
          </ul>

          <ol className="calendario-grade" style={{ ["--semanas" as string]: semanas }}>
            {celulas.map((dia, i) => {
              if (dia === null) return <li key={`vazio-${i}`} aria-hidden />;
              const chave = `${ano}-${doisDigitos(mes + 1)}-${doisDigitos(dia)}`;
              const nomes = nomesPorDia.get(chave);
              return (
                <li key={chave}>
                  <button
                    type="button"
                    className={`calendario-dia${chave === diaEscolhido ? " is-escolhido" : ""}`}
                    aria-pressed={chave === diaEscolhido}
                    aria-label={`${dia} de ${MESES[mes]}${nomes ? `, ${nomes.length === 1 ? "1 evento" : `${nomes.length} eventos`}` : ""}`}
                    title={nomes?.join(", ")}
                    onClick={() => setDiaEscolhido(chave === diaEscolhido ? null : chave)}
                  >
                    {nomes ? <span aria-hidden className="calendario-dia__ponto" /> : null}
                    {dia}
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        <section aria-labelledby="titulo-proximos" className="calendario-cartao calendario-proximos">
          <h2 id="titulo-proximos" className="calendario-proximos__titulo">
            Próximos Eventos
          </h2>
          {diaEscolhido ? (
            <button type="button" className="calendario-proximos__limpar" onClick={() => setDiaEscolhido(null)}>
              Dia {formatarDia(diaEscolhido)} · ver todos
            </button>
          ) : null}

          {exibidos.length > 0 ? (
            <ul className="calendario-proximos__lista">
              {exibidos.map((evento) => (
                <li key={evento.id} className="calendario-evento">
                  <div className="calendario-evento__imagem">
                    {evento.image_url ? <img src={urlDaImagem(evento.image_url)} alt="" loading="lazy" /> : null}
                  </div>
                  <div className="calendario-evento__dados">
                    <h3 className="calendario-evento__nome">{evento.title}</h3>
                    {evento.location ? (
                      <p className="calendario-evento__linha">
                        <Icone src={iconeLocal} className="calendario-evento__icone calendario-evento__icone--local" />
                        {evento.location}
                      </p>
                    ) : null}
                    <p className="calendario-evento__linha">
                      <Icone src={iconeRelogio} className="calendario-evento__icone calendario-evento__icone--relogio" />
                      <time dateTime={evento.starts_at}>{formatarQuando(evento.starts_at)}</time>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p role={erro ? "alert" : "status"} className="calendario-proximos__aviso">
              {erro || (eventos === null ? "Carregando eventos..." : diaEscolhido ? "Nenhum evento neste dia." : "Nenhum evento próximo.")}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
