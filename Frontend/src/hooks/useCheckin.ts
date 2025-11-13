import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../service/api";
import { toast } from "react-toastify";
import type { AxiosError } from "axios";

type CheckinParams = {
  eventoId: number | string;
  idUser?: number | string;
  onSuccess?: () => void;
};

type CheckinErrorResponse = {
  error?: string;
  erro?: string;
  detail?: string;
  distancia?: string;
  raio_maximo?: string;
};

export function useCheckin() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // 🔹 Busca o ID da frequência do usuário logado para o evento
  const buscarFrequencia = async (
    eventoId: number | string
  ): Promise<number> => {
    const response = await api.get(`/api/frequencias/`, {
      params: { evento: eventoId },
    });

    const data = response.data as Array<{
      id_frequencia: number;
      id_user: number | string;
      id_evento: number | string;
    }>;

    if (!user) throw new Error("Usuário não autenticado.");

    const frequencia = data.find(
      (f) =>
        Number(f.id_user) === Number(user.id) &&
        Number(f.id_evento) === Number(eventoId)
    );

    if (!frequencia) {
      throw new Error("Nenhuma frequência encontrada para este evento.");
    }

    return frequencia.id_frequencia;
  };

  // 🔹 Função principal de check-in
  const fazerCheckin = ({
    eventoId,
    idUser,
    onSuccess,
  }: CheckinParams): Promise<void> => {
    return new Promise<void>((resolve, reject) => {
      if (!navigator.geolocation) {
        const msg = "Seu navegador não suporta geolocalização.";
        toast.error(msg);
        setError(msg);
        return reject(msg);
      }

      setLoading(true);
      setError(null);
      setSuccess(null);

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const frequenciaId = await buscarFrequencia(eventoId);
            const { latitude, longitude } = pos.coords;

            const response = await api.put(
              `/api/frequencias/${frequenciaId}/registrar_presenca/`,
              JSON.stringify({
                presente: true,
                id_evento: eventoId,
                id_user: idUser ?? user?.id,
                latitude,
                longitude,
              }),
              {
                headers: {
                  "Content-Type": "application/json",
                },
              }
            );
            const msg =
              response.data?.mensagem ||
              response.data?.message ||
              "Presença confirmada!";

            toast.success(msg);
            setSuccess(msg);

            onSuccess?.();
            resolve();
          } catch (err) {
            // 🔸 Tratamento detalhado de erro (incluindo distância formatada)
            const axiosErr = err as AxiosError<CheckinErrorResponse>;
            const data = axiosErr?.response?.data || {};
            const status = axiosErr?.response?.status;

            const errorMsg =
              data?.erro || data?.error || data?.detail || "Erro ao realizar check-in.";

            // Backend retorna distancia já formatada (ex: "4.81km")
            if (status === 400 && data?.distancia) {
              const distanciaMsg = `Você está a ${data.distancia} do local do evento.`;
              const fullMsg = `${errorMsg} ${distanciaMsg}`;
              toast.error(fullMsg);
              setError(fullMsg);
              reject(fullMsg);
            } else {
              toast.error(errorMsg);
              setError(errorMsg);
              reject(errorMsg);
            }

            console.error("❌ Erro no check-in:", {
              status,
              data,
              msg: errorMsg,
            });
          } finally {
            setLoading(false);
          }
        },
        (geoError) => {
          const msg = `Erro ao obter localização: ${geoError.message}`;
          toast.error(msg);
          setError(msg);
          setLoading(false);
          reject(msg);
        }
      );
    });
  };

  return { fazerCheckin, loading, error, success };
}
