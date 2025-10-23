import Waves from "../../assets/wavesOpacity.svg"
import Logo from "../../assets/LogoUnion.svg"
import PersonLogin from "../../assets/Person_login.svg"
import PersonLogistics from "../../assets/Person_logistics.svg"

export function Login() {
    return (
        <section className="flex flex-col items-center justify-center w-screen">
            <img src={Waves} alt="Waves" />
            <div>
                <img src={Logo} alt="Logo" />
            </div>
            <div>
                <h1 className="h1D">Entre na sua conta agora</h1>
                <form action="">
                    <input type="text" placeholder="Email" />
                    <input type="password" placeholder="Password" />
                    <button type="submit">Login</button>
                </form>
            </div>
            <div className="flex">
                <img src={PersonLogin} alt="" />
                <img src={PersonLogistics} alt="" />
            </div>
        </section>
    )
}