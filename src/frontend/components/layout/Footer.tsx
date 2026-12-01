import { Link, useMatch } from "react-router-dom";

import logoEscuro from "@/assets/logo-unapapet-escuro.webp";
import ondaRodape from "@/assets/onda-rodape.svg";
import patinha from "@/assets/patinha.webp";
import Icone from "@/components/Icone";
import { cn } from "@/lib/utils";

// Rodapé de todas as páginas: onda marrom, logo, contato por e-mail e patinha.
// Os tamanhos e posições estão em styles/components.css (classes .rodape).
export default function Footer() {
  const naHome = useMatch({ path: "/", end: true }) !== null;

  return (
    <footer className={cn("rodape", naHome && "rodape--inicio")}>
      <img src={ondaRodape} alt="" aria-hidden className="rodape__onda" />

      <Link to="/" aria-label="UnaPáPet, ir para o início" className="rodape__logo">
        <img src={logoEscuro} alt="UnaPáPet" />
      </Link>

      <Icone src={patinha} className="rodape__patinha" />
    </footer>
  );
}
