import { useEffect } from "react";

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } };
  }
}

const SRC = "https://www.instagram.com/embed.js";

export default function InstagramEmbed({ url }: { url: string }) {
  useEffect(() => {
    const processar = () => window.instgrm?.Embeds.process();

    // Script já carregado: só reprocessa os embeds da página
    if (window.instgrm) {
      processar();
      return;
    }

    // Script já está sendo carregado por outro embed
    const existente = document.querySelector(`script[src="${SRC}"]`);
    if (existente) {
      existente.addEventListener("load", processar);
      return () => existente.removeEventListener("load", processar);
    }

    // Primeira vez: carrega o script
    const script = document.createElement("script");
    script.src = SRC;
    script.async = true;
    script.onload = processar;
    document.body.appendChild(script);
  }, [url]);

  return (
    <blockquote
      className="instagram-media"
      data-instgrm-permalink={url}
      data-instgrm-version="14"
      style={{ maxWidth: 540, width: "100%", margin: "0 auto" }}
    >
      <a href={url} target="_blank" rel="noreferrer">
        Ver no Instagram
      </a>
    </blockquote>
  );
}