import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../service/api";

// Tipos explícitos
interface Aluno {
  id: number;
  email: string;
  matricula: string;
  role: "ALUNO";
}

interface Evento {
  id_evento: number;
  descricao: string;
  data_hora: string;
}

export interface Frequencia {
  id_frequencia: number;
  aluno: Aluno;
  evento: Evento;
  presente: boolean;
}

export function useEventFrequencies() {
  const { access: token } = useAuth();
  const [frequencies, setFrequencies] = useState<Frequencia[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFrequencies = async (eventId: number): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      if (!token) throw new Error("Token não encontrado no contexto de autenticação");

      const response = await api.get<Frequencia[]>("/api/frequencias/por_evento/", {
        headers: {
          "X-Evento-ID": String(eventId),
        },
      });

      setFrequencies(response.data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
        console.error("Erro ao buscar frequências:", err.message);
      } else {
        setError("Erro desconhecido");
        console.error("Erro ao buscar frequências:", err);
      }
    } finally {
      setLoading(false);
    }
  };

  return { frequencies, loading, error, fetchFrequencies };
}
