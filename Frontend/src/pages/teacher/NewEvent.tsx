import { useState } from "react";
import { Input } from "../../components/Input";
import { Button } from "../../components/Button";
import { TurmaAutocomplete } from "../../components/TurmaAutocomplete";
import { api } from "../../service/api";
import { type Turma } from "../../hooks/useBuscarTurmas";

import PersonaTeacher from "../../assets/PersonaTeacher.svg";
import { useAuth } from "../../contexts/AuthContext";

interface EventoPayload {
    turma: number;
    descricao: string;
    data_hora: string;
    criado_por: number;
}

export function NewEvent() {
    const { user, access } = useAuth(); // pega usuário e token JWT
    const [descricao, setDescricao] = useState("");
    const [data, setData] = useState("");
    const [hora, setHora] = useState("");
    const [turmaSelecionada, setTurmaSelecionada] = useState<Turma | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!turmaSelecionada) {
            alert("Selecione uma turma antes de criar o evento!");
            return;
        }

        const dataHora = `${data}T${hora}:00`;

        const payload: EventoPayload = {
            turma: turmaSelecionada.id_turma,
            descricao,
            data_hora: dataHora,
            criado_por: Number(user?.id),
        };

        try {
            const res = await api.post("/eventos/", payload, {
                headers: {
                    Authorization: `Bearer ${access}`,
                    "Content-Type": "application/json",
                },
            });

            if (res.status === 201 || res.status === 200) {
                alert("✅ Evento criado com sucesso!");
                setDescricao("");
                setData("");
                setHora("");
                setTurmaSelecionada(null);
            }
        } catch (err: unknown) {
            if (err instanceof Error) {
                console.error("Erro ao criar evento:", err.message);
            } else {
                console.error("Erro desconhecido:", err);
            }
            alert("❌ Erro ao criar evento, verifique os dados.");
        }
    };


    return (

        <section className="flex flex-col items-center gap-5">
            <div className="flex flex-row justify-end w-full">
                <img className="pt-2 pr-2" src={PersonaTeacher} alt="Student" />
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
                        <Button type="submit">Criar Evento</Button>
                    </div>
                </form>
            </div>
        </section>
    );
}
