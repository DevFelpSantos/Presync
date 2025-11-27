import { useState } from "react";
import { Button } from "./Button";
import { Calendar, Clock, MonitorCog } from "lucide-react";
import { useCheckin } from "../hooks/useCheckin";
import { toast } from "react-toastify";
import { api } from "../service/api";
import type { AxiosError } from "axios";

type CardProps = {
    eventoId: string | number;
    title?: string;
    teacher?: string;
    date?: string;
    time?: string;
};

export function Card({ eventoId, title, teacher, date, time }: CardProps) {
    const { fazerCheckin, loading, success } = useCheckin();

    // 🔹 Controle do modal de 2FA
    const [showModal, setShowModal] = useState(false);
    const [code, setCode] = useState("");
    const [sendingCode, setSendingCode] = useState(false);
    const [verifying, setVerifying] = useState(false);

    // 🚀 1) Envia o código 2FA e abre o modal
    const iniciar2FA = async () => {
        setSendingCode(true);

        try {
            await api.post("/api/auth/send-2fa/");
            toast.success("Código enviado para seu email!");
            setShowModal(true);
        } catch (error) {
            const err = error as AxiosError<{ detail?: string }>;

            const message =
                err.response?.data?.detail ||
                "Erro ao enviar código 2FA.";

            toast.error(message);
        }
        finally {
            setSendingCode(false);
        }
    };

    // 🚀 2) Verifica o código e só então faz o check-in
    const confirmar2FA = async () => {
        if (!code.trim()) {
            toast.error("Digite o código.");
            return;
        }

        setVerifying(true);

        try {
            await api.post("/api/auth/verify-2fa/", { code });

            toast.success("Código confirmado!");
            setShowModal(false);

            // Agora sim, faz o check-in
            await fazerCheckin({
                eventoId,
                onSuccess: () => console.log("Check-in após verificação 2FA"),
            });

        } catch (error) {
            const err = error as AxiosError<{ detail?: string }>;

            const message =
                err.response?.data?.detail ||
                "Código inválido ou expirado.";

            toast.error(message);
        }
        finally {
            setVerifying(false);
        }
    };

    // 🚀 3) Função chamada pelo botão do Card
    const onCheckin = async () => {
        const toastId = toast.loading("Iniciando verificação...");

        try {
            await iniciar2FA(); // 🔸 AGORA COMEÇA POR ENVIAR O 2FA
        } finally {
            toast.dismiss(toastId);
        }
    };

    return (
        <>
            {/* CARD ORIGINAL */}
            <div className="flex flex-col items-center justify-between shadow-2xl rounded-3xl overflow-hidden w-full sm:w-md md:max-w-lg h-52 md:h-64 p-4 sm:p-6 bg-wh">

                <div className="flex flex-row items-start justify-start gap-3 w-full">
                    <div className="bg-turquoise p-2 sm:p-3  rounded-lg text-white">
                        <MonitorCog aria-hidden="true" size={34} />
                    </div>
                    <div>
                        <h3 className="h3D">{title ?? ""}</h3>
                        <p className="h5D">{teacher ? `Prof: ${teacher}` : ""}</p>
                        <div className="flex gap-5 md:gap-10 pt-5 h5D">
                            <span className="flex gap-2"><Calendar aria-hidden="true" /> {date ?? ""}</span>
                            <span className="flex gap-2"><Clock aria-hidden="true" /> {time ?? ""}</span>
                        </div>
                    </div>
                </div>

                <div>
                    <Button
                        onClick={onCheckin}
                        disabled={loading || sendingCode || !!success}
                    >
                        {success ? "Presença registrada" : "Fazer Check-in"}
                    </Button>
                </div>
            </div>

            {/* 🔹 MODAL SIMPLES DE 2FA */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-2xl shadow-xl w-80 flex flex-col gap-4">

                        <h2 className="text-xl font-bold text-center">Verificação 2FA</h2>
                        <p className="text-sm text-gray-600 text-center">
                            Digite o código enviado ao seu email.
                        </p>

                        <input
                            type="text"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            className="border p-2 rounded-lg w-full text-center"
                            placeholder="Código"
                        />

                        <Button onClick={confirmar2FA} disabled={verifying}>
                            {verifying ? "Verificando..." : "Confirmar Código"}
                        </Button>

                        <button
                            className="text-red-600 text-center mt-2"
                            onClick={() => setShowModal(false)}
                        >
                            Cancelar
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
