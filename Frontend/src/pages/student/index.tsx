// src/pages/student/index.tsx
import { Outlet, Route, Routes } from "react-router-dom";
import { PortalStudent } from "./Portal";

import { Sidebar } from "../../components/Sidebar";
import Waves from "../../assets/wavesOpacity.svg"

// Crie um layout para a área do estudante, com o Outlet dentro
function StudentLayout() {
    return (
         <div className="grid grid-cols-[auto_1fr] h-screen">
      {/* Sidebar sempre visível e fixo visualmente */}
      <div className="sticky top-0 left-0 h-screen">
        <Sidebar />
      </div>

      {/* Conteúdo principal */}
      <main className="relative flex flex-col justify-between overflow-auto">
        {/* Outlet onde o conteúdo do portal é renderizado */}
        <div className="flex-1 overflow-y-auto pb-[180px]">
          {/* padding-bottom deixa espaço para as ondas */}
          <Outlet />
        </div>

        {/* Rodapé visual - as ondas */}
        <div className="w-full fixed bottom-0 left-0 z-[-1]">
          <img
            className="w-full rotate-180  "
            src={Waves}
            alt="Waves"
          />
        </div>
      </main>
    </div>
    );
}

export function StudentRouter() {
    return (
        <Routes>
            {/* A rota principal do estudante renderiza o layout que contém o Outlet */}
            <Route element={<StudentLayout />}>
                {/* As rotas filhas dentro do elemento pai. O caminho é relativo. */}
                <Route path="portal" element={<PortalStudent />} />
            </Route>
        </Routes>
    )
}
