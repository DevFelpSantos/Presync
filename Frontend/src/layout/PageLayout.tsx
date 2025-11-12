import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "../components/Sidebar";
import Waves from "../assets/wavesOpacity.svg";

export default function PageLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const toggleMenu = () => setIsMenuOpen((prev) => !prev);

  return (
    <div className="relative min-h-screen grid md:grid-cols-[auto_1fr] bg-gray-50">
      {/* Botão hamburguer - visível apenas no mobile */}
      <button
        onClick={toggleMenu}
        aria-label="Abrir menu"
        className={`md:hidden fixed top-4 left-4 z-9999 bg-turquoise text-white p-2 rounded-lg shadow-lg ${
          isMenuOpen ? "hidden" : ""
        }`}
      >
        ☰
      </button>

      {/* Sidebar (renderizado sem wrapper que ocupe espaço em mobile) */}
      <Sidebar isMobileOpen={isMenuOpen} toggleMobile={toggleMenu} />

      {/* Conteúdo principal */}
      <main className="relative flex flex-col justify-between overflow-auto">
        <div className="flex-1 overflow-y-auto pb-[180px]">
          {/* Outlet renderiza o conteúdo específico da rota */}
          <Outlet />
        </div>

        {/* Rodapé com ondas */}
        <div className="w-full fixed bottom-0 left-0 z-[-1]">
          <img
            className="w-full rotate-180 select-none pointer-events-none"
            src={Waves}
            alt="Waves"
          />
        </div>
      </main>
    </div>
  );
}
