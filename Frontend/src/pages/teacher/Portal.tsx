import PersonaTeacher from "../../assets/PersonaTeacher.svg";
import { TableEvents } from "../../components/TableEvents";

export function PortalTeacher() {
    return (
        <section className="flex flex-col items-center gap-5">
            <div className="flex flex-row justify-end w-full">
                <img className="pt-2 pr-2" src={PersonaTeacher} alt="Student" />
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
