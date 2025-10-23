import Waves from "../../assets/wavesOpacity.svg"
import Logo from "../../assets/LogoUnion.svg"
import PersonLogin from "../../assets/Person_login.svg"
import PersonLogistics from "../../assets/Person_logistics.svg"
import { Input } from "../../components/Input"
import { Button } from "../../components/Button"

export function Login() {

    return (
        <section className="flex flex-col items-center justify-center w-screen">
            <img src={Waves} alt="Waves" />
            <div>
                <img src={Logo} alt="Logo" />
            </div>
            <div className="flex flex-col items-center gap-12">
                <h1 className="h1D">Entre na sua conta</h1>
                <form className="flex flex-col items-center gap-8" action="">
                    <Input type="number" label="Matricula" />
                    <Input type="password" label="Senha" />
                    <Button>Acessar</Button>
                </form>
            </div>
            <div className="flex">
                <img src={PersonLogin} alt="" />
                <img src={PersonLogistics} alt="" />
            </div>
        </section>
    )
}