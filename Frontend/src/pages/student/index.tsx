// src/pages/student/index.tsx
import { Outlet, Route, Routes } from "react-router-dom";
import { PortalTeste } from "./PortalTeste";
import Sidebar from "../../components/SIdebar";

// Crie um layout para a área do estudante, com o Outlet dentro
function StudentLayout() {
    return (
        <div className="grid grid-cols-[auto_1fr] h-screen">
            <Sidebar />
            <Outlet /> 
        </div>
    );
}

export function StudentRouter() {
    return (
        <Routes>
           {/* A rota principal do estudante renderiza o layout que contém o Outlet */}
           <Route element={<StudentLayout />}>
              {/* As rotas filhas dentro do elemento pai. O caminho é relativo. */}
              <Route path="portal" element={<PortalTeste />} />
           </Route>
        </Routes>
    )
}
