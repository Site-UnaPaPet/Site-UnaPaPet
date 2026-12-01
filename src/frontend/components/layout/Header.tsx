import { useState } from "react";
import { Link, NavLink, useMatch } from "react-router-dom";
import { MenuIcon } from "lucide-react";

import cachorro from "@/assets/icone-cachorro.svg";
import logoEscuro from "@/assets/logo-unapapet-escuro.webp";
import logoUnapapet from "@/assets/logo-unapapet.webp";
import ondaTopo from "@/assets/onda-topo.svg";
import ondaTopoMobile from "@/assets/onda-topo-mobile.svg";
import Icone from "@/components/Icone";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

// Itens do menu, na ordem do design
const MENU = [
  { texto: "Início", rota: "/" },
  { texto: "Calendário", rota: "/calendario" },
  { texto: "Formulários", rota: "/formularios" },
  { texto: "Presença", rota: "/presenca" },
  { texto: "Blog", rota: "/blog" },
];

// Logo do cabeçalho claro das páginas internas
function Logo() {
  return (
    <Link to="/" aria-label="UnaPáPet, ir para o início" className="cabecalho__logo">
      <img src={logoEscuro} alt="UnaPáPet" />
    </Link>
  );
}

// Estilo de cada link: o da página aberta fica numa pílula rosada (tamanhos em styles/components.css)
function classeDoLink({ isActive }: { isActive: boolean }) {
  return cn("cabecalho__link", isActive && "is-ativo");
}

// Cabeçalho da Home: faixa marrom ondulada com logo claro. O menu fica sempre em linha, como no design.
// Os tamanhos e posições estão em styles/components.css (classes .cabecalho-inicio).
function CabecalhoInicio() {
  return (
    <header className="cabecalho-inicio">
      <img src={ondaTopo} alt="" aria-hidden className="cabecalho-inicio__onda cabecalho-inicio__onda--desktop" />
      <img src={ondaTopoMobile} alt="" aria-hidden className="cabecalho-inicio__onda cabecalho-inicio__onda--mobile" />

      <Link to="/" aria-label="UnaPáPet, ir para o início" className="cabecalho-inicio__logo">
        <img src={logoUnapapet} alt="UnaPáPet" />
      </Link>

      <nav aria-label="Principal" className="cabecalho-inicio__menu">
        {MENU.map((item) => (
          <NavLink
            key={item.rota}
            to={item.rota}
            end={item.rota === "/"}
            className={({ isActive }) => cn("cabecalho-inicio__link", isActive && "is-ativo")}
          >
            {item.texto}
          </NavLink>
        ))}
      </nav>

      {/* Área administrativa (pede senha): postagens do blog e eventos do calendário */}
      <Link to="/admin" aria-label="Área administrativa" className="cabecalho-inicio__config">
        <Icone src={cachorro} />
      </Link>
    </header>
  );
}

export default function Header() {
  const [aberto, setAberto] = useState(false);
  const naHome = useMatch({ path: "/", end: true }) !== null;

  if (naHome) return <CabecalhoInicio />;

  return (
    <header className="cabecalho">
      <div className="cabecalho__faixa">
        <Logo />

        {/* Telas médias e grandes: menu em linha */}
        <nav aria-label="Principal" className="cabecalho__menu">
          {MENU.map((item) => (
            <NavLink key={item.rota} to={item.rota} end={item.rota === "/"} className={classeDoLink}>
              {item.texto}
            </NavLink>
          ))}
        </nav>

        {/* Celular: botão que abre o menu numa gaveta lateral */}
        <Sheet open={aberto} onOpenChange={setAberto}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="cabecalho__gaveta" aria-label="Abrir menu">
              <MenuIcon />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="bg-background">
            <SheetHeader>
              <SheetTitle className="font-heading text-primary">Menu</SheetTitle>
              <SheetDescription className="sr-only">Links para as páginas do site</SheetDescription>
            </SheetHeader>
            <nav aria-label="Principal (celular)" className="flex flex-col gap-1 px-4">
              {MENU.map((item) => (
                <NavLink
                  key={item.rota}
                  to={item.rota}
                  end={item.rota === "/"}
                  onClick={() => setAberto(false)}
                  className={(estado) => cn("cabecalho__link-gaveta", estado.isActive && "is-ativo")}
                >
                  {item.texto}
                </NavLink>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
