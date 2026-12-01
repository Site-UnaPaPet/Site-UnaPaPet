import { cn } from "@/lib/utils";

interface IconeProps {
  // Arquivo do ícone (SVG ou PNG importado de assets/)
  src: string;
  className?: string;
}

// Mostra uma imagem como "carimbo": ela ganha a cor do texto ao redor (currentColor).
// Assim um mesmo SVG serve para versão clara, escura, etc., sem duplicar arquivo.
export default function Icone({ src, className }: IconeProps) {
  const mascara = `url("${src}")`;
  return (
    <span
      aria-hidden
      className={cn("icone", className)}
      style={{ WebkitMaskImage: mascara, maskImage: mascara }}
    />
  );
}
