import { useState, useCallback } from "react";
import { Input } from "../../components/Input";
import { Button } from "../../components/Button";
import { TurmaAutocomplete } from "../../components/TurmaAutocomplete";
import { api } from "../../service/api";
import { type Turma } from "../../hooks/useBuscarTurmas";
import { toast } from "react-toastify";
import type { AxiosError } from "axios";

import PersonaTeacher from "../../assets/PersonaTeacher.svg";
import { useAuth } from "../../contexts/AuthContext";

interface EventoPayload {
    turma: number;
    descricao: string;
    data_hora: string;
    criado_por: number;
}

export function NewEvent() {
    const { user, access } = useAuth();
    const [descricao, setDescricao] = useState("");
    const [data, setData] = useState("");
    const [hora, setHora] = useState("");
    const [turmaSelecionada, setTurmaSelecionada] = useState<Turma | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // 🔹 Função de submit com useCallback
    const handleSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();

        // Validação inline dentro do callback
        if (!descricao.trim()) {
            toast.warning("Descrição do evento é obrigatória.");
            return;
        }
        if (!data) {
            toast.warning("Data do evento é obrigatória.");
            return;
        }
        if (!hora) {
            toast.warning("Hora do evento é obrigatória.");
            return;
        }
        if (!turmaSelecionada) {
            toast.warning("Selecione uma turma antes de criar o evento!");
            return;
        }

        if (!user?.id) {
            toast.error("Usuário não autenticado. Faça login novamente.");
            return;
        }

        setIsSubmitting(true);
        const loadingToastId = toast.loading("Criando evento...");

        try {
            const dataHora = `${data}T${hora}:00`;

            const payload: EventoPayload = {
                turma: turmaSelecionada.id_turma,
                descricao,
                data_hora: dataHora,
                criado_por: Number(user.id),
            };

            const res = await api.post("/api/eventos/", payload, {
                headers: {
                    Authorization: `Bearer ${access}`,
                    "Content-Type": "application/json",
                },
            });

            if (res.status === 201 || res.status === 200) {
                toast.dismiss(loadingToastId);
                toast.success("✅ Evento criado com sucesso!");

                // Limpa o formulário
                setDescricao("");
                setData("");
                setHora("");
                setTurmaSelecionada(null);
            }
        } catch (err) {
            const axiosErr = err as AxiosError<{ detail?: string; message?: string }>;
            const errorMsg =
                axiosErr.response?.data?.detail ||
                axiosErr.response?.data?.message ||
                axiosErr.message ||
                "Erro ao criar evento. Verifique os dados e tente novamente.";

            toast.dismiss(loadingToastId);
            toast.error(`❌ ${errorMsg}`);

            console.error("Erro ao criar evento:", err);
        } finally {
            setIsSubmitting(false);
        }
    }, [data, hora, descricao, turmaSelecionada, user?.id, access]);


    return (

        <section className="flex flex-col items-center gap-5">
            <div className="flex flex-col items-end w-full pr-2">
                <img className="pt-2 pr-2" src={PersonaTeacher} alt="Student" />
                <p className="h5D text-center pt-1 pr-1">
                    {user?.matricula}
                </p>
                <p className="text-center pt-1 pr-1">
                    {user?.name}
                </p>
            </div>

            <div>
                <h1 className="h1D">Criar Evento</h1>
            </div>
            <div className="rounded-lg p-12 shadow-xl shadow-cyan mt-10">

                <form onSubmit={handleSubmit} className="flex flex-col gap-8 items-center w-full max-w-2xl">
                    <h2 className="h3D text-center">Digite as Informações do Evento</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 w-full">
                        <Input
                            label="Descrição"
                            value={descricao}
                            onChange={(e) => setDescricao(e.target.value)}
                        />
                        <TurmaAutocomplete onSelect={(turma) => setTurmaSelecionada(turma)} />
                        <Input
                            type="date"
                            value={data}
                            onChange={(e) => setData(e.target.value)}
                        />
                        <Input
                            type="time"
                            value={hora}
                            onChange={(e) => setHora(e.target.value)}
                        />
                    </div>

                    <div className="flex justify-center w-full mt-4">
                        <Button className="cursor-auto" type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Criando..." : "Criar Evento"}
                        </Button>
                    </div>
                </form>
            </div>
        </section>
    );
}
