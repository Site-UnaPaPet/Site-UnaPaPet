// Datas do Blog.
const MESES = ["Jan.", "Fev.", "Mar.", "Abr.", "Mai.", "Jun.", "Jul.", "Ago.", "Set.", "Out.", "Nov.", "Dez."];

// "2026-11-13T10:00:00" -> "13 de Nov. de 2026". Não usa new Date: a data da postagem não tem fuso.
export function dataDaPostagem(iso: string): string {
  const mes = Number(iso.slice(5, 7)) - 1;
  if (!MESES[mes]) return "";
  return `${Number(iso.slice(8, 10))} de ${MESES[mes]} de ${iso.slice(0, 4)}`;
}

// Hora do comentário (vem em UTC, com fuso): "agora", "há 5 min", "há 3 h", "há 2 d" e, depois de uma semana, a data.
export function tempoDoComentario(iso: string, agora: number = Date.now()): string {
  const momento = new Date(iso).getTime();
  if (Number.isNaN(momento)) return "";
  const minutos = Math.max(0, Math.floor((agora - momento) / 60000));
  if (minutos < 1) return "agora";
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  const dias = Math.floor(horas / 24);
  if (dias < 7) return `há ${dias} d`;
  const data = new Date(momento);
  return `${String(data.getDate()).padStart(2, "0")}/${String(data.getMonth() + 1).padStart(2, "0")}/${data.getFullYear()}`;
}
