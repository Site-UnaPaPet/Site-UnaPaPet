// Envio de imagens (só admin) e endereço para exibi-las no site.
import { BASE_URL, request } from "./api";

export const TIPOS_DE_IMAGEM = ["image/png", "image/jpeg", "image/gif", "image/webp"];
export const TAMANHO_MAXIMO_MB = 5;

// Envia a imagem e devolve o caminho que a API guardou (ex.: "/uploads/ab12.webp"), pronto para ir em image_url.
export async function enviarImagem(arquivo: File): Promise<string> {
  const { url } = await request<{ url: string }>("POST", "/admin/uploads", { arquivo });
  return url;
}

// image_url pode ser um caminho da API ("/uploads/x.webp") ou um endereço completo. Devolve o endereço que o <img> usa.
export function urlDaImagem(url: string | null | undefined): string {
  if (!url) return "";
  return url.startsWith("/") ? `${BASE_URL}${url}` : url;
}
