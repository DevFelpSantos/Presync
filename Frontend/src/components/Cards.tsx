import { Button } from "./Button";
import { Calendar, Clock, MonitorCog } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useCheckin } from "../hook/useCheckin";

type CardProps = {
    eventoId: string | number;
    title?: string;
    teacher?: string;
    date?: string;
    time?: string;
};

export function Card({ eventoId, title, teacher, date, time }: CardProps) {
    const { access } = useAuth();
    const { fazerCheckin, loading, error, success } = useCheckin(access ?? "");

    const onCheckin = () => {
        // chama o hook com o id do evento (hook buscará id da frequência)
        fazerCheckin({ eventoId, onSuccess: () => {
            // futuro: re-fetch no componente pai; por enquanto
            // podemos confiar no `success` retornado pelo hook para atualizar o Card
            console.log("Card: check-in successful callback");
        } });
    };

    return (
        <div className="flex flex-col items-center justify-between shadow-2xl rounded-3xl overflow-hidden w-full sm:w-md md:max-w-lg h-52 md:h-64 p-4 sm:p-6 bg-wh">

            <div className="flex flex-row items-start justify-start gap-3 w-full">
                        <div className="bg-turquoise p-2 sm:p-3  rounded-lg text-white">
                            <MonitorCog aria-hidden="true" size={34} />
                        </div>
                        <div className="">
                            <h3 className="h3D">{title ?? ""}</h3>
                            <p className="h5D">{teacher ? `Prof: ${teacher}` : ""}</p>
                            <div className="flex gap-5 md:gap-10 pt-5 h5D">
                                <span className="flex gap-2"><Calendar aria-hidden="true" /> {date ?? ""}</span>
                                <span className="flex gap-2"><Clock aria-hidden="true" /> {time ?? ""}</span>
                            </div>
                        </div>
            </div>
            <div>
                <Button onClick={onCheckin} disabled={loading || !!success}>{loading ? "Enviando..." : (success ? "Presença registrada" : "Fazer Check-in")}</Button>
                {error && <div className="text-red-500 mt-2">{error}</div>}
                {success && <div className="text-green-600 mt-2">{success}</div>}
            </div>
        </div>
    );
}

