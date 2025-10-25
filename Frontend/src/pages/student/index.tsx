// src/pages/student/index.tsx
import { Outlet, Route, Routes } from "react-router-dom";
import { PortalStudent } from "./Portal";

import { Sidebar }from "../../components/Sidebar";
import Waves from "../../assets/wavesOpacity.svg"

// Crie um layout para a área do estudante, com o Outlet dentro
function StudentLayout() {
    return (
        <div className="grid grid-cols-[auto_1fr] h-screen">
            <Sidebar />
            <Outlet />
            <img className="absolute bottom-0 w-full rotate-180 z-[-1]" src={Waves} alt="Waves" />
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
