import { useEffect, useState } from "react";
import PersonaStudent from "../../assets/PersonaStudent.svg";
import { Card } from "../../components/Cards";
import { useAuth } from "../../contexts/AuthContext";

type Evento = {
  id_evento: number;
  turma?: number;
  descricao: string;
  data_hora: string; // ISO datetime
};

export function PortalStudent() {
  const { access, fetchWithAuth } = useAuth();
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        // Vite exposes env via import.meta.env — usamos um cast mínimo para evitar erros de TS
        const metaEnv = import.meta as unknown as { env?: { VITE_API_BASE?: string } };
        const API_BASE = metaEnv.env?.VITE_API_BASE ?? "http://127.0.0.1:8000";
        const url = `${API_BASE}/api/eventos/hoje/`;
        // Se a lógica de eventos depende do token, não tente buscar sem ele
        if (!fetchWithAuth && !access) {
          throw new Error("Usuário não autenticado. Faça login para ver os eventos.");
        }

        let res: Response;
        if (fetchWithAuth) {
          // fetchWithAuth espera a URL completa ou relativa; passamos completa para garantir o backend
          res = await fetchWithAuth(url);
        } else {
          res = await fetch(url, {
            headers: {
              Authorization: access ? `Bearer ${access}` : "",
            },
          });
        }

        // Tratar respostas não-JSON (por exemplo, HTML de login redirecionado)
        if (res.status === 401) {
          throw new Error("Não autorizado (401). Faça login novamente.");
        }

        const contentType = res.headers.get("content-type") || "";
        if (!res.ok) {
          // tenta ler corpo como texto para dar debug melhor
          const text = await res.text().catch(() => "");
          const snippet = text ? (text.length > 200 ? text.slice(0, 200) + "..." : text) : `Status ${res.status}`;
          throw new Error(`Erro ao buscar eventos: ${snippet}`);
        }

        if (!contentType.includes("application/json")) {
          const text = await res.text().catch(() => "");
          throw new Error(
            `Resposta inesperada do servidor (esperado JSON). Exemplo do conteúdo: ${text ? (text.length > 200 ? text.slice(0, 200) + "..." : text) : "<sem conteúdo>"
            }`
          );
        }

        const data = await res.json();

        // Esperamos um array de eventos conforme o Swagger
        if (Array.isArray(data)) {
          setEventos(data as Evento[]);
        } else {
          setEventos([]);
        }
      } catch (err) {
        setError(String(err));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [access, fetchWithAuth]);

  // Nota: estamos assumindo que `id_evento` pode servir como `frequenciaId` se
  // a API não fornecer um id de frequência separado. Se no backend existir
  // uma entidade `frequencia` com id distinto, precisaremos buscar esse id
  // ou incluir no payload do endpoint de eventos.

  return (
    <section className="flex flex-col items-center gap-5">
      <div className="flex flex-row justify-end w-full">
        <img className="pt-2 pr-2" src={PersonaStudent} alt="Student" />
      </div>

      <div>
        <h1 className="h1D">Eventos</h1>
      </div>

      {loading && <div>Carregando eventos...</div>}
      {error && <div className="text-red-500">Erro ao carregar eventos: {error}</div>}

      <div className="flex md:flex-row flex-col  flex-wrap justify-center gap-5">
        {eventos.length === 0 && !loading && <div>Nenhum evento para hoje.</div>}

        {eventos.map((ev) => {
          const dt = new Date(ev.data_hora);
          const date = isNaN(dt.getTime()) ? "" : dt.toLocaleDateString();
          const time = isNaN(dt.getTime()) ? "" : dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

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
