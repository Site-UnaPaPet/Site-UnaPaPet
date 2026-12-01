import { useEffect, useId, useMemo, useState } from "react";

import { TAMANHO_MAXIMO_MB, TIPOS_DE_IMAGEM, urlDaImagem } from "@/services/uploads";

interface CampoImagemProps {
  rotulo: string;
  // Imagem que já está salva (ao editar). null = sem imagem.
  urlAtual: string | null;
  // Imagem nova escolhida, ainda não enviada. O envio acontece quando a pessoa salva.
  arquivo: File | null;
  onChange: (arquivo: File | null, urlAtual: string | null) => void;
}

// Escolher/trocar/remover a imagem de uma postagem ou evento, com pré-visualização
export default function CampoImagem({ rotulo, urlAtual, arquivo, onChange }: CampoImagemProps) {
  const id = useId();
  const [erro, setErro] = useState("");

  const previa = useMemo(() => (arquivo ? URL.createObjectURL(arquivo) : urlDaImagem(urlAtual)), [arquivo, urlAtual]);
  useEffect(() => () => {
    if (arquivo) URL.revokeObjectURL(previa);
  }, [arquivo, previa]);

  function escolher(evento: React.ChangeEvent<HTMLInputElement>) {
    const escolhido = evento.target.files?.[0];
    evento.target.value = ""; // permite escolher o mesmo arquivo de novo depois de remover
    if (!escolhido) return;
    if (!TIPOS_DE_IMAGEM.includes(escolhido.type)) {
      setErro("Use uma imagem PNG, JPG, GIF ou WebP.");
      return;
    }
    if (escolhido.size > TAMANHO_MAXIMO_MB * 1024 * 1024) {
      setErro(`A imagem tem mais de ${TAMANHO_MAXIMO_MB} MB. Escolha uma menor.`);
      return;
    }
    setErro("");
    onChange(escolhido, urlAtual);
  }

  return (
    <div className="admin-campo">
      <span className="admin-campo__rotulo" id={`${id}-rotulo`}>
        {rotulo}
      </span>
      <div className="admin-imagem">
        <div className="admin-imagem__previa">
          {previa ? <img src={previa} alt="Pré-visualização da imagem" /> : <span>Sem imagem</span>}
        </div>
        <div className="admin-imagem__acoes">
          <label className="admin-botao admin-botao--claro" htmlFor={id}>
            {previa ? "Trocar imagem" : "Anexar imagem"}
          </label>
          <input
            id={id}
            type="file"
            accept={TIPOS_DE_IMAGEM.join(",")}
            className="admin-imagem__input"
            onChange={escolher}
            aria-labelledby={`${id}-rotulo`}
          />
          {previa ? (
            <button type="button" className="admin-botao admin-botao--texto" onClick={() => onChange(null, null)}>
              Remover
            </button>
          ) : null}
          <p className="admin-dica">PNG, JPG, GIF ou WebP, até {TAMANHO_MAXIMO_MB} MB.</p>
          {erro ? (
            <p role="alert" className="admin-erro">
              {erro}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
