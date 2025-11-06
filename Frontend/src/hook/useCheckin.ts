import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "react-toastify";

export function useCheckin(token: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const { user, fetchWithAuth } = useAuth();

  type CheckinParams = {
    eventoId: string | number;
    idUser?: string | number; // opcional — normalmente o backend usa o token para identificar o user
    onSuccess?: () => void;
  };

  // Função auxiliar para buscar o ID da frequência para um evento
  type Frequencia = {
    id_frequencia: number;
    id_user: number | string;
    id_evento: number | string;
    presente?: boolean;
    [key: string]: unknown;
  };

  const buscarFrequencia = async (
    eventoId: string | number
  ): Promise<number> => {
    const metaEnv = import.meta as unknown as {
      env?: { VITE_API_BASE?: string };
    };
    const API_BASE = metaEnv.env?.VITE_API_BASE ?? "http://127.0.0.1:8000";

    // Busca todas as frequências para o evento e filtramos pelo usuário atual
    const url = `${API_BASE}/api/frequencias/?evento=${eventoId}`;
    console.log(
      "🔍 Buscando frequências do evento (serão filtradas pelo usuário):",
      { eventoId, url }
    );

    const requestOptions: RequestInit = {
      headers: {
        Accept: "application/json",
      },
    };

    // Use fetchWithAuth (que já lida com tokens/refresh) se disponível, senão fetch com token
    const response = await (fetchWithAuth
      ? fetchWithAuth(url, requestOptions)
      : fetch(url, {
          ...requestOptions,
          headers: {
            ...(requestOptions.headers || {}),
            Authorization: `Bearer ${token}`,
          },
        }));

    const contentType = response.headers.get("content-type");
    console.log("📡 Resposta da API:", {
      status: response.status,
      contentType,
      ok: response.ok,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Erro ao buscar frequência:", {
        status: response.status,
        body: errorText,
      });
      throw new Error(
        `Não foi possível encontrar a frequência para este evento (${response.status}): ${errorText}`
      );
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
      const frequencia = data.find(
        (f) =>
          Number(f.id_user) === Number(user.id) &&
          Number(f.id_evento) === Number(eventoId)
      );
      if (frequencia && frequencia.id_frequencia) {
        console.log("✅ Frequência encontrada para o usuário e evento:", {
          eventoId,
          frequenciaId: frequencia.id_frequencia,
          userId: frequencia.id_user,
        });
        return frequencia.id_frequencia;
      }
      console.warn(
        "⚠️ Nenhuma frequência pertencente a este usuário foi encontrada nos resultados:",
        { eventoId, userId: user.id, data }
      );
    }

    console.warn("⚠️ Nenhuma frequência encontrada para mim neste evento:", {
      eventoId,
      data,
    });
    throw new Error(
      `Você não tem uma frequência registrada para o evento ${eventoId}`
    );
  };

  function fazerCheckin({ eventoId, idUser, onSuccess }: CheckinParams): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    if (!navigator.geolocation) {
      const msg = "Seu navegador não suporta geolocalização.";
      toast.error(msg);
      setError(msg);
      reject(msg);
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        (async () => {
          try {
            console.log("📍 Iniciando check-in para evento:", eventoId);

            const frequenciaId = await buscarFrequencia(eventoId);
            if (!frequenciaId) throw new Error("ID da frequência não pode ser undefined/null");

            const { latitude, longitude } = pos.coords;

            const metaEnv = import.meta as unknown as {
              env?: { VITE_API_BASE?: string };
            };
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
              const successMsg =
                data?.mensagem || data?.message || "Presença confirmada!";
              console.log("✅ Check-in realizado com sucesso!", { data, msg: successMsg });
              toast.success(successMsg);
              setSuccess(successMsg);

              if (typeof onSuccess === "function") onSuccess();

              resolve(); // ✅ Finaliza a Promise com sucesso
            } else {
              const errorMsg =
                data?.erro || data?.error || data?.detail || "Não foi possível realizar o check-in.";
              
              // Verifica se há informação de distância na resposta
              if (data?.distancia) {
                const distanciaMsg = `Você está a ${data.distancia} metros do local do evento.`;
                toast.error(`${errorMsg} ${distanciaMsg}`);
              } else {
                toast.error(errorMsg);
              }
              
              console.error("❌ Erro na resposta do servidor:", {
                status: res.status,
                data,
                msg: errorMsg,
              });
              setError(errorMsg);
              reject(errorMsg); // ❌ Rejeita a Promise
            }
          } catch (error) {
            console.error("❌ Erro ao enviar dados para o servidor:", error);
            const msg = "Erro ao enviar dados para o servidor.";
            toast.error(msg);
            setError(msg);
            reject(msg);
          } finally {
            setLoading(false);
          }
        })();
      },
      (geoError) => {
        setLoading(false);
        const msg = "Erro ao obter localização: " + geoError.message;
        toast.error(msg);
        setError(msg);
        reject(msg);
      }
    );
  });
}


  return { fazerCheckin, loading, error, success };
}
