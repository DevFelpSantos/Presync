import { useState, useMemo } from "react";
import debounce from "lodash.debounce";
import { api } from "../service/api";

export interface Turma {
  id_turma: number;
  descricao: string;
  semestre: string;
  turno: string;
}

export function useBuscarTurmas() {
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [loading, setLoading] = useState(false);

  // Função real de busca
  const fetchTurmas = async (query: string) => {
    if (!query.trim()) {
      setTurmas([]);
      return;
    }

    try {
      setLoading(true);
      const response = await api.get<Turma[]>("/api/turmas/");
      const data = response.data;

      // Normaliza texto (remove acentos, põe em minúsculo)
      const normalize = (str: string) =>
        str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

      const normalizedQuery = normalize(query);

      // Filtra por vários campos
      const filtradas = data.filter((t) => {
        return (
          normalize(t.descricao).includes(normalizedQuery) ||
          normalize(t.semestre).includes(normalizedQuery) ||
          normalize(t.turno).includes(normalizedQuery)
        );
      });

      setTurmas(filtradas);
    } catch (err) {
      console.error("Erro ao buscar turmas:", err);
    } finally {
      setLoading(false);
    }
  };

  // Debounce para evitar várias requisições rápidas
  const buscar = useMemo(() => debounce(fetchTurmas, 400), []);

  return { turmas, buscar, loading };
}
