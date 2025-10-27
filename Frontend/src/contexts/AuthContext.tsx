import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User, Role, AuthData } from "../types/auth";
import { useNavigate } from "react-router-dom";

type AuthContextType = {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (credentials: { matricula: number; senha: string }) => Promise<void>;
    logout: () => void;
    hasRole: (roles: Role[] | Role) => boolean;
};

const STORAGE_KEY = "presync:auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [auth, setAuth] = useState<AuthData | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            try {
                const parsed = JSON.parse(raw) as AuthData;
                setAuth(parsed);
            } catch {
                localStorage.removeItem(STORAGE_KEY);
            }
        }
    }, [])

    useEffect(() => {
        if (auth) localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
        else localStorage.removeItem(STORAGE_KEY);
    }, [auth]);

    // Função de login mock (simulação)
  const login = async (credentials: { matricula: number; senha: string }) => {
    const { matricula, senha } = credentials;

    await new Promise((r) => setTimeout(r, 600)); // delay simulado

    if (senha !== "senha123") {
      throw new Error("Credenciais inválidas (mock). Use senha 'senha123'");
    }

    // Role mockada só pra testar — depois o backend devolverá isso.
    let role: Role = "aluno";
    if (matricula === 1001) role = "admin";
    else if (matricula === 2001) role = "professor";

    const user: User = {
      id: String(matricula),
      name: `Usuário ${matricula}`,
      matricula,
      role,
    };

    const authData: AuthData = { user, token: "mock-token" };
    setAuth(authData);
    navigate("/student/portal");
  };

  const logout = () => {
    setAuth(null);
    navigate("/login");
  };

  const hasRole = (roles: Role[] | Role) => {
    if (!auth?.user) return false;
    const list = Array.isArray(roles) ? roles : [roles];
    return list.includes(auth.user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user: auth?.user ?? null,
        token: auth?.token ?? null,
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

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
};


