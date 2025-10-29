import { useState, type JSX } from "react";
import { TicketCheck, Settings, LogOut, PanelRight } from "lucide-react";
import Logo from "../assets/LogoUnion.svg";
import { useAuth } from "../contexts/AuthContext";

export function Sidebar() {
    const [open, setOpen] = useState(true);
    const { logout } = useAuth();

    return (
        <div className={`  flex flex-col justify-between bg-turquoise text-white h-screen transition-all duration-300 
      ${open ? "w-56" : "w-20"} rounded-r-2xl shadow-lg`}>

            {/* Topo - Logo + botão */}
            <div className="flex items-center justify-between p-4 border-b border-white">
                <div className="flex items-center gap-2">
                    <img
                        src={Logo}
                        alt="Presync Logo"
                        className={`transition-all duration-300 ${open ? "w-10" : "hidden"}`}
                    />
                </div>
                <button onClick={() => setOpen(!open)}>
                    <SidebarItem icon={<PanelRight />} open={open} />
                </button>
            </div>

            {/* Itens de navegação */}
            {/* Os intens de navegação podem ser refatorados para componentes para la criar a regra de usuarios */}
            <nav className="flex flex-col gap-4 mt-4 px-4 ">
                <SidebarItem icon={<TicketCheck />} label="Meus Eventos" open={open} />
                <SidebarItem icon={<Settings />} label="Configurações" open={open} />
            </nav>

            {/* Rodapé */}
            <div className="p-4 border-t border-white">
                <button type="button" onClick={logout} className="w-full">
                    <SidebarItem icon={<LogOut />} label="Finalizar Sessão" open={open} />
                </button>
            </div>
        </div>
    );
}

// a função poder ser criada um hook para ser usada em outros componentes
function SidebarItem({ icon, label, open }: { icon: JSX.Element; label?: string; open: boolean }) {
    return (
        <div
            className={`flex items-center gap-3 cursor-pointer hover:bg-cyan rounded-lg p-2 transition-all 
      ${open ? "justify-start" : "justify-center"}`}
        >
            {icon}
            {open && <span className="h5D">{label}</span>}
        </div>
    );
}


