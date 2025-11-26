import { useEffect, useState } from "react";
import PersonaStudent from "../../assets/PersonaStudent.svg";
import { Card } from "../../components/Cards";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../service/api";
import { toast } from "react-toastify";
import type { AxiosError } from "axios";

type Evento = {
  id_evento: number;
  turma?: number;
  descricao: string;
  data_hora: string; // ISO datetime
};

type ApiErrorResponse = {
  detail?: string;
  message?: string;
  error?: string;
};

export function PortalStudent() {
  const { isAuthenticated, user } = useAuth();
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadEventos = async () => {
      if (!isAuthenticated) {
        toast.error("Usuário não autenticado. Faça login para ver os eventos.");
        return;
      }

      setLoading(true);

      try {
        const { data } = await api.get<Evento[]>("/api/eventos/hoje/");
        if (Array.isArray(data)) {
          setEventos(data);

          if (data.length === 0) {
            toast("Nenhum evento encontrado.", { icon: <span>📅</span> });

          } else {
            toast.success("Eventos carregados com sucesso!");
          }
        } else {
          setEventos([]);
          toast("Nenhum evento encontrado.", { icon: <span>📅</span> });
        }
      } catch (err) {
        const axiosErr = err as AxiosError<ApiErrorResponse>;

        const message =
          axiosErr.response?.data?.detail ||
          axiosErr.response?.data?.message ||
          axiosErr.response?.data?.error ||
          axiosErr.message ||
          "Erro desconhecido ao buscar eventos.";

        toast.error(`Erro ao carregar eventos: ${message}`);
      } finally {
        setLoading(false);
      }
    };

    void loadEventos();
  }, [isAuthenticated]);

  return (
    <section className="flex flex-col items-center gap-5">
      <div className="flex flex-col items-end w-full pr-2">
        <img className="pt-2 pr-2" src={PersonaStudent} alt="Student" />
        <p className="h5D text-center pt-1 pr-1">
          {user?.matricula}
        </p>
        <p className="text-center pt-1 pr-1">
          {user?.name}
        </p>
      </div>

      <div>
        <h1 className="h1D">Eventos</h1>
      </div>

      <div className="flex md:flex-row flex-col flex-wrap justify-center gap-5">
        {loading && <div>Carregando eventos...</div>}

        {!loading &&
          eventos.map((ev) => {
            const dt = new Date(ev.data_hora);
            const date = isNaN(dt.getTime()) ? "" : dt.toLocaleDateString();
            const time = isNaN(dt.getTime())
              ? ""
              : dt.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              });

            return (
              <Card
                key={ev.id_evento}
                eventoId={ev.id_evento}
                title={ev.descricao}
                date={date}
                time={time}
              />
            );
          })}
      </div>
    </section>
  );
}
