import PersonaTeacher from "../../assets/PersonaTeacher.svg";
import { TableEvents } from "../../components/TableEvents";
import { useAuth } from "../../contexts/AuthContext";

export function PortalTeacher() {
    const { user } = useAuth();
    return (
        <section className="flex flex-col items-center gap-5">
            <div className="flex flex-col items-end w-full pr-2">
                <img className="pt-2" src={PersonaTeacher} alt="Teacher" />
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
            <div>
                <TableEvents />
            </div>
        </section>
    )
}
