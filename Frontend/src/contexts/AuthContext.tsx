import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { api } from "../service/api";
import type { User, Role, AuthData } from "../types/auth";
import axios, { AxiosError } from "axios";

type AuthContextType = {
  user: User | null;
  access: string | null;
  refresh: string | null;
  isAuthenticated: boolean;
  login: (credentials: { matricula: string | number; senha: string }) => Promise<void>;
  logout: () => void;
  hasRole: (roles: Role[] | Role) => boolean;
};

const STORAGE_KEY = "presync:auth";
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();

  const [auth, setAuth] = useState<AuthData | null>(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthData;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  });

  /**
 * AUTO LOGIN — valida token ao abrir o site
 */
  useEffect(() => {
    const tryRestoreSession = async () => {
      if (!auth?.access) return;

      try {
        await api.get("/api/auth/profile/", {
          headers: { Authorization: `Bearer ${auth.access}` },
        });

        // Se funcionar → sessão válida

      } catch (error) {
        const err = error as AxiosError;

        if (err.response?.status === 401 && auth.refresh) {
          const renewed = await refreshToken();
          if (!renewed) logout();
        } else {
          logout();
        }
      }
    };

    tryRestoreSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // // 2) AUTO REDIRECT — se auth existe, manda pra rota certa
  // useEffect(() => {
  //   if (!auth?.user) return;

  //   switch (auth.user.role) {
  //     case "PROFESSOR":
  //       navigate("/professor/portal/", { replace: true });
  //       break;

  //     case "ALUNO":
  //       navigate("/aluno/portal/", { replace: true });
  //       break;

  //     case "ADMIN":
  //       navigate("/welcome/", { replace: true });
  //       break;

  //     default:
  //       navigate("/", { replace: true });
  //       break;
  //   }
  // }, [auth, navigate]);

  useEffect(() => {
    if (auth) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
      localStorage.setItem("access_token", auth.access);
    } else {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("access_token");
    }
  }, [auth]);

  // === LOGIN ===
  const login = async (credentials: { matricula: string | number; senha: string }) => {
    try {
      const payload = {
        matricula: credentials.matricula,
        password: credentials.senha,   // 🔥 Nome oficial correto
      };

      const { data } = await api.post("/api/auth/token/", payload);

      const { access, refresh } = data;

      if (!access || !refresh) {
        throw new Error("Tokens ausentes na resposta");
      }

      // Busca o perfil
      const { data: userData } = await api.get("/api/auth/profile/", {
        headers: { Authorization: `Bearer ${access}` },
      });

      const user: User = {
        id: String(userData.id ?? "0"),
        name: `${userData.first_name ?? ""} ${userData.last_name ?? ""}`.trim() || userData.email,
        matricula: String(userData.matricula),
        role: (userData.role?.toUpperCase?.() || "ALUNO") as Role,
      };

      setAuth({ user, access, refresh });

      toast.success(`Seja bem-vindo(a), ${user.name}!`, { autoClose: 5000 });

      // Redirecionamento por role
      switch (user.role) {
        case "PROFESSOR":
          navigate("/professor/portal/");
          break;
        case "ALUNO":
          navigate("/aluno/portal/");
          break;
        case "ADMIN":
          navigate("/welcome/");
          break;
        default:
          navigate("/");
          break;
      }

    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        throw new Error(err.response?.data?.detail || "Falha na autenticação");
      }

      throw new Error("Erro desconhecido");
    }

  };

  // === LOGOUT ===
  const logout = useCallback(() => {
    setAuth(null);
    navigate("/");
  }, [navigate]);

  // === VERIFICA ROLE ===
  const hasRole = (roles: Role[] | Role) => {
    if (!auth?.user) return false;
    if (auth.user.role === "ADMIN") return true;
    const list = Array.isArray(roles) ? roles : [roles];
    return list.includes(auth.user.role);
  };

  // === REFRESH TOKEN ===
  const refreshToken = useCallback(async (): Promise<boolean> => {
    if (!auth?.refresh) return false;
    try {
      const { data } = await api.post("/api/auth/token/refresh/", {
        refresh: auth.refresh,
      });

      if (!data.access) return false;

      setAuth((prev) => (prev ? { ...prev, access: data.access } : null));
      localStorage.setItem("access_token", data.access);
      return true;
    } catch (err) {
      console.error("Erro ao renovar token:", err);
      logout();
      return false;
    }
  }, [auth?.refresh, logout]);

  // === INTERCEPTOR AXIOS PARA RENOVAÇÃO AUTOMÁTICA ===
  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401 && auth?.refresh) {
          const sucesso = await refreshToken();
          if (sucesso) {
            // Tenta novamente a requisição original com o novo token
            const original = error.config;
            original.headers.Authorization = `Bearer ${localStorage.getItem("access_token")}`;
            return api(original);
          }
        }
        return Promise.reject(error);
      }
    );

    return () => api.interceptors.response.eject(interceptor);
  }, [auth?.refresh, refreshToken]);

  return (
    <AuthContext.Provider
      value={{
        user: auth?.user ?? null,
        access: auth?.access ?? null,
        refresh: auth?.refresh ?? null,
        isAuthenticated: !!auth,
        login,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// === Hook de acesso ao contexto ===
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
};
