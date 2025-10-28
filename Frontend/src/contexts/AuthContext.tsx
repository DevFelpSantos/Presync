import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User, Role, AuthData } from "../types/auth";
import { useNavigate } from "react-router-dom";

type AuthContextType = {
  user: User | null;
  access: string | null;
  refresh: string | null;
  isAuthenticated: boolean;
  // aceitar string ou number para maior compatibilidade com callers
  login: (credentials: { matricula: string | number; senha: string }) => Promise<void>;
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

  // Função de login 
  const login = async (credentials: { matricula: string | number; senha: string }) => {
    const response = await fetch("http://127.0.0.1:8000/api/auth/token/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        matricula: credentials.matricula,
        senha: credentials.senha,
      }),
    });

    if (!response.ok) {
      throw new Error("Matrícula ou senha inválidos");
    }

    const data = await response.json();
    const { access, refresh } = data;

    // 👤 Buscar dados do usuário logado
    let user: User;
    const userResponse = await fetchWithAuth("http://127.0.0.1:8000/api/auth/users/me/");

    if (userResponse.ok) {
      const userData = await userResponse.json();

      // 👇 Ajusta o formato conforme a resposta da tua API
      user = {
        id: String(userData.id),
        name: userData.name || "Usuário",
        matricula: String(userData.matricula),
        role: userData.role?.toUpperCase() as Role, // garante que vem em MAIÚSCULO
      };
    } else {
      throw new Error("Não foi possível obter os dados do usuário");
    }

    const authData: AuthData = { user, access, refresh };
    setAuth(authData);

    // Redireciona com base na role
    switch (user.role) {
      case "ALUNO":
        navigate("/aluno/portal");
        break;
      case "PROFESSOR":
        navigate("/professor/portal");
        break;
      case "ADMIN":
        navigate("/admin");
        break;
      default:
        navigate("/");
    }
  };

  // LOGOUT
  const logout = () => {
    setAuth(null);
    navigate("/");
  };

  // Verifica se o usuário tem a role exigida
  const hasRole = (roles: Role[] | Role) => {
    if (!auth?.user) return false;
    const list = Array.isArray(roles) ? roles : [roles];
    return list.includes(auth.user.role);
  };

  // Função para renovar o access token usando refresh token
  const refreshToken = async (): Promise<boolean> => {
    if (!auth?.refresh) return false;

    try {
      const response = await fetch("http://127.0.0.1:8000/api/auth/token/refresh/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh: auth.refresh }),
      });

      if (!response.ok) {
        throw new Error("Não foi possível renovar o token");
      }

      const data = await response.json();
      // Atualiza apenas o access token, mantendo o resto do auth
      setAuth(prev => prev ? { ...prev, access: data.access } : null);
      return true;
    } catch (error) {
      console.error("Erro ao renovar token:", error);
      return false;
    }
  };

  // Função que faz requisições autenticadas com retry em caso de token expirado
  const fetchWithAuth = async (url: string, options: RequestInit = {}): Promise<Response> => {
    if (!auth?.access) {
      throw new Error("Usuário não está autenticado");
    }

    // Adiciona o token de acesso no header
    const authOptions = {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${auth.access}`,
      },
    };

    let response = await fetch(url, authOptions);

    // Se receber 401 (Unauthorized), tenta renovar o token e refaz a requisição
    if (response.status === 401) {
      const tokenRenovado = await refreshToken();
      
      if (tokenRenovado && auth?.access) {
        // Atualiza o header com o novo token e tenta novamente
        authOptions.headers = {
          ...authOptions.headers,
          Authorization: `Bearer ${auth.access}`,
        };
        response = await fetch(url, authOptions);
      }
    }

    return response;
  };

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

// Hook customizado — usado no login e em componentes protegidos
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
};