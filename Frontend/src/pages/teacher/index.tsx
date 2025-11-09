import { Outlet, Route, Routes } from "react-router-dom";

import { Sidebar } from "../../components/Sidebar";
import Waves from "../../assets/wavesOpacity.svg"
import { PortalTeacher } from "./Portal";
import { NewEvent } from "./NewEvent";

const TeacherLayout=() => {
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

export function TeacherRouter() {
    return (
        <Routes>
            <Route element={<TeacherLayout />}>
                <Route path="portal" element={<PortalTeacher />} />
                <Route path="criar-evento" element={<NewEvent />} />
            </Route>
        </Routes>
    )
}
