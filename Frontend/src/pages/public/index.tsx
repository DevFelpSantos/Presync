// src/pages/student/index.tsx

import { Sidebar } from "../../components/Sidebar";
import Waves from "../../assets/wavesOpacity.svg"


// Crie um layout para a área do estudante, com o Outlet dentro
export function Welcome() {
    return (
        <div className="grid grid-cols-[auto_1fr] h-screen">
            {/* Sidebar sempre visível e fixo visualmente */}
            <div className="sticky top-0 left-0 h-screen">
                <Sidebar />
            </div>
            {/* Conteúdo principal */}
            <main className="relative flex flex-col justify-between overflow-auto">
                {/* Outlet onde o conteúdo do portal é renderizado */}
                <div className="flex-1 overflow-y-auto">
                    <div className="flex flex-col items-center justify-center h-screen">
                        <h1 className="text-6xl font-bold">Bem-vindo(a) ao Presync</h1>
                        <p className="text-xl text-center">Aqui você pode acessar seus eventos ou fazer check-in.</p>
                    </div>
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

