import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

export function useCheckin(token: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const { user, fetchWithAuth } = useAuth();

  type CheckinParams = {
    eventoId: string | number;
    idUser?: string | number; // opcional — normalmente o backend usa o token para identificar o user
    onSuccess?: () => void;
    frequenciaId?: number | string; // se o componente pai já souber a frequência, pode passá-la
  };

  // Função auxiliar para buscar o ID da frequência para um evento
  type Frequencia = {
    id_frequencia: number;
    id_user: number | string;
    id_evento: number | string;
    presente?: boolean;
    [key: string]: unknown;
  };

  const buscarFrequencia = async (eventoId: string | number): Promise<number> => {
    const metaEnv = import.meta as unknown as { env?: { VITE_API_BASE?: string } };
    const API_BASE = metaEnv.env?.VITE_API_BASE ?? "http://127.0.0.1:8000";
    
    // Busca todas as frequências para o evento e filtramos pelo usuário atual
    const url = `${API_BASE}/api/frequencias/?evento=${eventoId}`;
    console.log("🔍 Buscando frequências do evento (serão filtradas pelo usuário):", { eventoId, url });

    const requestOptions: RequestInit = {
      headers: {
        Accept: "application/json",
      },
    };

    // Use fetchWithAuth (que já lida com tokens/refresh) se disponível, senão fetch com token
    const response = await (fetchWithAuth
      ? fetchWithAuth(url, requestOptions)
      : fetch(url, { ...requestOptions, headers: { ...(requestOptions.headers || {}), Authorization: `Bearer ${token}` } }));

    const contentType = response.headers.get("content-type");
    console.log("📡 Resposta da API:", { 
      status: response.status, 
      contentType,
      ok: response.ok 
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Erro ao buscar frequência:", { 
        status: response.status, 
        body: errorText 
      });
      throw new Error(`Não foi possível encontrar a frequência para este evento (${response.status}): ${errorText}`);
    }

  const data = (await response.json()) as Frequencia[];
    console.log("📦 Dados recebidos:", data);

    // Assumindo que a API retorna um array de frequências
    if (!user) {
      console.error("Usuário não autenticado ao buscar frequência");
      throw new Error("Usuário não autenticado");
    }

    if (Array.isArray(data) && data.length > 0) {
  // Filtra pela frequência que pertence ao usuário atual
  const frequencia = data.find((f) => Number(f.id_user) === Number(user.id) && Number(f.id_evento) === Number(eventoId));
      if (frequencia && frequencia.id_frequencia) {
        console.log("✅ Frequência encontrada para o usuário e evento:", {
          eventoId,
          frequenciaId: frequencia.id_frequencia,
          userId: frequencia.id_user,
        });
        return frequencia.id_frequencia;
      }
      console.warn("⚠️ Nenhuma frequência pertencente a este usuário foi encontrada nos resultados:", { eventoId, userId: user.id, data });
    }

    console.warn("⚠️ Nenhuma frequência encontrada para mim neste evento:", { eventoId, data });
    throw new Error(`Você não tem uma frequência registrada para o evento ${eventoId}`);
  };

  async function fazerCheckin({ eventoId, idUser, onSuccess }: CheckinParams) {
    if (!navigator.geolocation) {
      setError("Seu navegador não suporta geolocalização.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    // getCurrentPosition espera callbacks do tipo (pos: Position) => void
    // não é seguro passar uma função `async` diretamente porque seu tipo
    // de retorno é `Promise<void>` — isso gera erro de tipagem no TypeScript.
    // Solução: use um callback síncrono que invoque uma função async interna.
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // função async interna para poder usar await
        (async () => {
          try {
            console.log("📍 Iniciando check-in para evento:", eventoId);
            
            // Primeiro busca o ID da frequência para o evento
              const frequenciaId = await buscarFrequencia(eventoId);
            if (!frequenciaId) {
              throw new Error("ID da frequência não pode ser undefined/null");
            }
            
            const { latitude, longitude } = pos.coords;

            // Monta a URL conforme o endpoint do Swagger:
            // PUT /frequencias/{id_frequencia}/registrar_presenca/?latitude=...&longitude=...
            const metaEnv = import.meta as unknown as { env?: { VITE_API_BASE?: string } };
            const API_BASE = metaEnv.env?.VITE_API_BASE ?? "http://127.0.0.1:8000";

            const url = `${API_BASE}/api/frequencias/${encodeURIComponent(
              String(frequenciaId)
            )}/registrar_presenca/?latitude=${encodeURIComponent(
              String(latitude)
            )}&longitude=${encodeURIComponent(String(longitude))}`;

            console.log("Check-in URL:", url);
            
            const body: Record<string, unknown> = { presente: true };
            if (eventoId !== undefined) body.id_evento = eventoId;
            if (idUser !== undefined) body.id_user = idUser;

            const res = await fetch(url, {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify(body),
            });

            const data = await res.json().catch(() => ({}));

            if (res.ok) {
              const successMsg = (data && (data.mensagem || data.message)) || "Presença confirmada!";
              console.log("✅ Check-in realizado com sucesso!", { data, msg: successMsg });
              setSuccess(successMsg);
              // chama callback opcional do chamador para atualizar lista/estado no componente pai
              try {
                if (typeof onSuccess === "function") onSuccess();
              } catch {
                /* ignore */
              }
            } else {
              // tenta extrair mensagem de erro do body do backend
              const errorMsg = (data && (data.erro || data.error || data.detail)) || "Não foi possível realizar o check-in.";
              console.error("❌ Erro na resposta do servidor:", { status: res.status, data, msg: errorMsg });
              setError(errorMsg);
            }
          } catch (error) {
            console.error("❌ Erro ao enviar dados para o servidor:", error);
            setError("Erro ao enviar dados para o servidor.");
          } finally {
            setLoading(false);
          }
        })();
      },
      (geoError) => {
        setLoading(false);
        setError("Erro ao obter localização: " + geoError.message);
      }
    );
  }

  return { fazerCheckin, loading, error, success };
}
