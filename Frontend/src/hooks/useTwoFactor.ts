import { useState } from "react";
import { api } from "../service/api";
import { toast } from "react-toastify";

export function useTwoFactor() {
  const [loading, setLoading] = useState(false);
  
  const enviarCodigo = async () => {
    try {
      setLoading(true);
      await api.post("/api/auth/send-2fa/");
      toast.success("Código enviado para seu e-mail.");
      return true;
    } catch {
      toast.error("Erro ao enviar código.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const verificarCodigo = async (code: string) => {
    try {
      setLoading(true);
      const { data } = await api.post("/api/auth/verify-2fa/", { code });
      toast.success(data?.detail || "Código verificado com sucesso.");
      return true;
    } catch {
      toast.error("Código inválido ou expirado.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { enviarCodigo, verificarCodigo, loading };
}
