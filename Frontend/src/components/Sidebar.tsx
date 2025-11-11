import { useState, type JSX } from "react";
import { LogOut, PanelRight } from "lucide-react";
import Logo from "../assets/LogoUnion.svg";
import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";
import { useSidebarNav } from "../hooks/useSidebarNav";

export function Sidebar({
  isMobileOpen,
  toggleMobile,
}: {
  isMobileOpen?: boolean;
  toggleMobile?: () => void;
}) {
  const [open, setOpen] = useState(true);
  const { logout } = useAuth();
  const { navItems } = useSidebarNav();

  return (
    <>
      {/* Sidebar Desktop */}
      <aside
        className={`hidden md:flex sticky top-0 left-0 flex-col justify-between bg-turquoise text-white h-screen transition-all duration-300 
        ${open ? "w-56" : "w-20"} rounded-r-2xl shadow-lg`}
      >
        {/* Topo */}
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

        {/* Navegação */}
        <nav className="flex flex-col gap-4 mt-4 px-4">
          {navItems.map((item) => (
            <Link key={item.label} to={item.path}>
              <SidebarItem icon={item.icon} label={item.label} open={open} />
            </Link>
          ))}
        </nav>

        {/* Rodapé */}
        <div className="p-4 border-t border-white">
          <button type="button" onClick={logout} className="w-full">
            <SidebarItem icon={<LogOut />} label="Finalizar Sessão" open={open} />
          </button>
        </div>
      </aside>

      {/* Sidebar Mobile */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-turquoise text-white transform transition-transform duration-300 md:hidden ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ zIndex: 9998 }}
      >
        <div className="flex flex-col h-full p-6 relative">
          <button
            onClick={toggleMobile}
            className="absolute top-4 right-4 text-white text-2xl"
          >
            ✕
          </button>

          <div className="flex items-center gap-2 mb-6 mt-6">
            <img src={Logo} alt="Presync Logo" className="w-10" />
            <h2 className="text-xl font-semibold">Presync</h2>
          </div>

          <nav className="flex flex-col gap-6">
            {navItems.map((item) => (
              <Link key={item.label} to={item.path} onClick={toggleMobile}>
                <SidebarItem icon={item.icon} label={item.label} open />
              </Link>
            ))}
          </nav>

          <div className="mt-auto border-t border-white pt-4">
            <button type="button" onClick={logout} className="w-full text-left">
              <SidebarItem icon={<LogOut />} label="Finalizar Sessão" open />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

function SidebarItem({
  icon,
  label,
  open,
}: {
  icon: JSX.Element;
  label?: string;
  open: boolean;
}) {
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
