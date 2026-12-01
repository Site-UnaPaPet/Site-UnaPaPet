import { Link, Route, Routes } from "react-router-dom";

import { Button } from "@/components/ui/button";
import Admin from "@/pages/Admin/Admin";
import Blog from "@/pages/Blog/Blog";
import Calendario from "@/pages/Calendario/Calendario";
import Formularios from "@/pages/Formularios/Formularios";
import Home from "@/pages/Home/Home";
import Presenca from "@/pages/Presenca/Presenca";

// Provisório: as outras páginas ainda não existem, então elas mostram este aviso em vez de uma tela em branco.
// Quando uma página ficar pronta, troque o aviso pela página na rota dela.
function EmConstrucao() {
  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-20 text-center">
      <h1 className="font-heading text-3xl text-primary">Página em construção</h1>
      <p className="text-muted-foreground">Esta página ainda não foi criada.</p>
      <Button asChild>
        <Link to="/">Voltar ao início</Link>
      </Button>
    </section>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/calendario" element={<Calendario />} />
      <Route path="/presenca" element={<Presenca />} />
      <Route path="/formularios" element={<Formularios />} />
      <Route path="*" element={<EmConstrucao />} />
    </Routes>
  );
}
