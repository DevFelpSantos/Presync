import { useState } from "react";
import { useAuth } from "../contexts/AuthContext"; // ajusta o caminho se precisar

// Tipos explícitos para melhor segurança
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
  const { access: token } = useAuth(); // 🔹 pegando direto do contexto
  const [loading, setLoading] = useState(false);
  const [frequencies, setFrequencies] = useState<Frequencia[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchFrequencies = async (eventId: number) => {
    setLoading(true);
    setError(null);

    try {
      if (!token) throw new Error("Token não encontrado no contexto de autenticação");

      const response = await fetch("http://127.0.0.1:8000/api/frequencias/por_evento/", {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
          "X-Evento-ID": String(eventId),
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erro ao buscar frequências: ${errorText}`);
      }

      const data: Frequencia[] = await response.json();
      setFrequencies(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro desconhecido";
      setError(message);
      console.error(message);
    } finally {
      setLoading(false);
    }
  };

  return { frequencies, loading, error, fetchFrequencies };
}
