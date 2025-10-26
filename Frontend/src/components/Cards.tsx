import { Button } from "./Button";
import { Calendar, Clock, MonitorCog } from "lucide-react"

export function Card() {
    return (
        <div className="flex flex-col items-center justify-between shadow-2xl rounded-3xl overflow-hidden w-full sm:w-md md:max-w-lg h-52 md:h-64 p-4 sm:p-6 bg-wh">

            <div className="flex flex-row items-start justify-start gap-3 w-full">
                <div className="bg-turquoise p-2 sm:p-3  rounded-lg text-white">
                    <MonitorCog aria-hidden="true" size={34} />
                </div>
                <div className="">
                    <h3 className="h3D">Programação Web I</h3>
                    <p className="h5D">Prof: Marcio</p>
                    <div className="flex gap-5 md:gap-10 pt-5 h5D">
                        <span className="flex gap-2"><Calendar aria-hidden="true" /> 20/06/2024</span>
                        <span className="flex gap-2"><Clock aria-hidden="true" /> 14:00</span>
                    </div>
                </div>
            </div>
            <div>
                <Button>Fazer Check-in</Button>
            </div>
        </div>
    )
}

