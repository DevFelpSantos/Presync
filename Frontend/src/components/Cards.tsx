import { Button } from "./Button";
import { MonitorCog } from "lucide-react"

export function Card() {
    return (
        <div className="bg-amber-200 flex flex-col items-center p-4 rounded-lg w-96">
            <div className="bg-amber-600 flex flex-row gap-4 p-2 rounded-lg text-white mb-4">
                <div>
                    <MonitorCog aria-hidden="true" />
                </div>
                <div>
                    <h3>Programação Web I</h3>
                    <p>Professor: Fulano</p>
                    <div>
                        <span>Data: 20/06/2024</span>
                        <span>Hora: 14:00</span>
                    </div>
                </div>
            </div>
            <div>
                <Button>Fazer Check-in</Button>
            </div>
        </div>
    )
}