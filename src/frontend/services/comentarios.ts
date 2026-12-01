// Comentários das postagens do Blog. Leitura e envio são públicos (qualquer visitante); só apagar exige admin.
import { criarCrud, request } from "./api";

export interface Comentario {
  id: number;
  post_id: number;
  parent_id: number | null; // preenchido = é resposta a outro comentário
  author_name: string;
  content: string;
  created_at: string; // "2026-12-01T13:20:46+00:00" (UTC, com fuso)
}

export interface NovoComentario {
  author_name: string; // de 1 a 60 caracteres
  content: string; // de 1 a 1000 caracteres
  parent_id?: number | null; // id do comentário respondido; vazio = comentário novo
}

export const NOME_MAXIMO = 60;
export const TEXTO_MAXIMO = 1000;

// Públicas (sem login). Vêm do mais antigo ao mais novo.
export const listarComentarios = (postId: number) => request<Comentario[]>("GET", `/posts/${postId}/comments`);
export const comentar = (postId: number, dados: NovoComentario) =>
  request<Comentario>("POST", `/posts/${postId}/comments`, { corpo: dados });

// Admin (moderação): comentariosAdmin.listar() traz todos, do mais novo ao mais antigo; .apagar(id) apaga o comentário e as respostas dele.
export const comentariosAdmin = criarCrud<Comentario, NovoComentario, Partial<NovoComentario>>("/admin/comments");
