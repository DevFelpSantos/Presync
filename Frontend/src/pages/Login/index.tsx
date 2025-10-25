import Waves from "../../assets/wavesOpacity.svg"
import Logo from "../../assets/LogoUnion.svg"
import PersonLogin from "../../assets/Person_login.svg"
import PersonLogistics from "../../assets/Person_logistics.svg"
import { Input } from "../../components/Input"
import { Button } from "../../components/Button"

export function Login() {

    return (
        <section className="flex flex-col items-center justify-center">
            <img className="absolute top-0 w-full" src={Waves} alt="Waves" />
            <div>
                <img className="w-72 h-72 md:w-auto md:h-60 mt-8 md:mt-20" src={Logo} alt="Logo" />
            </div>
            <div className="flex flex-col items-center gap-12 p-10">
                <h1 className="h1D">Entre na sua conta</h1>
                <form className="flex flex-col items-center gap-8" action="">
                    <Input type="number" label="Matricula" />
                    <Input type="password" label="Senha" />
                    <Button>Acessar</Button>
                </form>
            </div>
            <div className="flex flex-row wrap justify-between w-screen absolute bottom-0 ">
                <img src={PersonLogin} className="h-56 w-56 md:h-auto md:w-auto" alt="PersonaLogin" />
                <img src={PersonLogistics} className="w-64 md:h-auto md:w-auto" alt="PersonaLogistics" />
            </div>
        </section>
    )
}