// Funções pequenas usadas pelas telas de administração.
import { ApiError } from "@/services/api";

const doisDigitos = (n: number) => String(n).padStart(2, "0");

// Data e hora de agora no formato do <input type="datetime-local">: "2026-12-01T10:00" (hora local, sem fuso)
export function agoraParaInput(): string {
  const d = new Date();
  return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}T${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}`;
}

// "2026-12-01T10:00" -> "2026-12-01T10:00:00", que é o formato que a API espera (sem fuso)
export const paraApi = (valor: string) => (valor.length === 16 ? `${valor}:00` : valor);

// "2026-12-01T10:00:00" -> "2026-12-01T10:00" (para preencher o campo ao editar)
export const daApiParaInput = (iso: string) => iso.slice(0, 16);

// "2026-12-01T10:00:00" -> "01/12/2026 às 10:00". Não usa new Date: a data da API não tem fuso.
export const formatarDataHora = (iso: string) =>
  `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)} às ${iso.slice(11, 16)}`;

// Texto de erro para mostrar à pessoa. Se o login venceu (401), avisa a tela para pedir a senha de novo.
export function mensagemDoErro(erro: unknown, aoExpirar: () => void): string {
  if (erro instanceof ApiError) {
    if (erro.status === 401) aoExpirar();
    return erro.message;
  }
  return "Algo deu errado. Tente de novo.";
}
