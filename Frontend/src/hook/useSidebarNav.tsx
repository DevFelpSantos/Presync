import { useMemo, type JSX } from "react";
import { TicketCheck, Settings, CalendarPlus, Tickets } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

type Role = "ALUNO" | "PROFESSOR" | "ADMIN";

interface NavItem {
  label: string;
  icon: JSX.Element;
  path: string;
}

// 🔧 Configurações fixas dos menus por role
const NAV_CONFIG: Record<Role, NavItem[]> = {
  ALUNO: [
    { label: "Eventos", icon: <Tickets />, path: "/aluno/portal" },
    { label: "Configurações", icon: <Settings />, path: "/aluno/config" },
  ],
  PROFESSOR: [
    { label: "Meus Eventos", icon: <TicketCheck />, path: "/professor/portal" },
    { label: "Criar Evento", icon: <CalendarPlus />, path: "/professor/criar-evento" },
    { label: "Configurações", icon: <Settings />, path: "/professor/config" },
  ],
  ADMIN: [
    { label: "Configurações", icon: <Settings />, path: "/admin/config" }, // 👑 rota exclusiva do ADM
  ],
};

export function useSidebarNav() {
  const { user } = useAuth();
  const rawRole = user?.role ?? "";
  const role = rawRole.toUpperCase() as Role;

  const navItems = useMemo(() => {
    if (role === "ADMIN") {
      // Junta tudo (professor + aluno) e remove duplicados
      const merged = [...NAV_CONFIG.PROFESSOR, ...NAV_CONFIG.ALUNO];

      const unique = merged.filter(
        (item, index, self) =>
          index === self.findIndex((i) => i.label === item.label)
      );

      // Remove qualquer "Configurações" antiga para garantir que a do ADM prevaleça
      const filtered = unique.filter((item) => item.label !== "Configurações");

      // Adiciona a do ADM por último (ordem garantida)
      filtered.push(...NAV_CONFIG.ADMIN);

      return filtered;
    }

    return NAV_CONFIG[role] || [];
  }, [role]);

  return { navItems, role };
}
