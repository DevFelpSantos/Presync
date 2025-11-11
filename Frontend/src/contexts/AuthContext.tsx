import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User, Role, AuthData } from "../types/auth";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";


type AuthContextType = {
  user: User | null;
  access: string | null;
  refresh: string | null;
  isAuthenticated: boolean;
  login: (credentials: { matricula: string | number; senha: string }) => Promise<void>;
  logout: () => void;
  hasRole: (roles: Role[] | Role) => boolean;
  fetchWithAuth?: (url: string, options?: RequestInit) => Promise<Response>;
};

const STORAGE_KEY = "presync:auth";
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();

  // Inicializa o estado a partir do localStorage de forma síncrona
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

  useEffect(() => {
    if (auth) localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
    else localStorage.removeItem(STORAGE_KEY);
  }, [auth]);

  // Função de login 
  const login = async (credentials: { matricula: string | number; senha: string }) => {
    const payloads = [
      // backend espera { matricula, password } conforme Swagger
      { matricula: credentials.matricula, password: credentials.senha },
      // variação em PTBR (caso o backend use 'senha')
      { matricula: credentials.matricula, senha: credentials.senha },
      // fallback: username/password
      { username: credentials.matricula, password: credentials.senha },
    ];

    let data: Record<string, unknown> | null = null;
    let access: string | null = null;
    let refresh: string | null = null;
    let lastError: string | null = null;

    for (const payload of payloads) {
      const response = await fetch("http://127.0.0.1:8000/api/auth/token/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        data = await response.json();
        const parsed = data as Record<string, unknown>;
        if (typeof parsed.access === "string") access = parsed.access;
        if (typeof parsed.refresh === "string") refresh = parsed.refresh;
        break;
      } else {
        try {
          const errBody = await response.json();
          lastError = JSON.stringify(errBody);
        } catch {
          lastError = `Status ${response.status}`;
        }
      }
    }

    if (!access || !refresh) {
      throw new Error(lastError ? `Erro ao autenticar: ${lastError}` : "Matrícula ou senha inválidos");
    }

    // Dados do usuário logado usando o endpoint confirmado
    const userEndpoint = "http://127.0.0.1:8000/api/auth/profile/";

    type UserResponseShape = {
      last_name: string;
      first_name: string;
      email: string | undefined;
      id?: string | number;
      name?: string;
      matricula?: string | number;
      role?: string;
    };

    let userData: UserResponseShape | null = null;
    let lastUserError: string | null = null;

    try {
      const userResponse = await fetch(userEndpoint, {
        headers: {
          Authorization: `Bearer ${access}`,
          "Accept": "application/json",
        },
      });

      if (userResponse.ok) {
        userData = await userResponse.json();
      } else {
        try {
          const err = await userResponse.json();
          lastUserError = JSON.stringify(err);
        } catch {
          lastUserError = `Status ${userResponse.status}`;
        }
      }
    } catch (err) {
      lastUserError = String(err);
    }

    if (!userData) {
      throw new Error(lastUserError ?? "Não foi possível obter os dados do usuário");
    }

    // Ajusta o formato conforme a resposta da tua API
    const fullName = `${userData.first_name ?? ""} ${userData.last_name ?? ""}`.trim();

    const user: User = {
      id: String(userData.id ?? "0"),
      name: fullName || userData.name || userData.email || "Usuário",
      matricula: String(userData.matricula ?? ""),
      role: (typeof userData.role === "string" ? userData.role.toUpperCase() : "ALUNO") as Role,
    };


    const authData: AuthData = { user, access, refresh };
    setAuth(authData);

    // 🔔 Notificação de boas-vindas
    toast.success(`Seja Bem-vindo(a), ${user.name}!`, {
      autoClose: 8000,
    });

    // Redireciona todos para a página inicial autenticada
    navigate("/welcome");

  };

  // LOGOUT
  const logout = () => {
    setAuth(null);
    navigate("/");
  };

  // Verifica se o usuário tem a role exigida
  const hasRole = (roles: Role[] | Role) => {
    if (!auth?.user) return false;

    // ADMIN tem acesso a tudo
    if (auth.user.role === "ADMIN") return true;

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
        fetchWithAuth,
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