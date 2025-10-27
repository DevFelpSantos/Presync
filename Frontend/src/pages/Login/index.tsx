import Waves from "../../assets/wavesOpacity.svg"
import Logo from "../../assets/LogoUnion.svg"
import PersonLogin from "../../assets/Person_login.svg"
import PersonLogistics from "../../assets/Person_logistics.svg"
import { Input } from "../../components/Input"
import { Button } from "../../components/Button"
import { useAuth } from "../../contexts/AuthContext"
import { useNavigate } from "react-router-dom"
import { useState } from "react"

export function Login() {
    const { login } = useAuth(); // 👈 Importante — pega a função login do contexto
  const navigate = useNavigate();

  const [matricula, setMatricula] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError("");
  setLoading(true);

  try {
    // Converter matrícula (string do input) para number, com validação
    const matriculaNum = Number(matricula);
    if (Number.isNaN(matriculaNum)) {
      throw new Error("Matrícula inválida. Informe apenas números.");
    }

    await login({ matricula: matriculaNum, senha }); // chama a função do contexto
    navigate("/student/portal"); // redireciona conforme o tipo de usuário
  } catch (err: unknown) {
    if (err instanceof Error) {
      setError(err.message); // só aqui sabemos que tem message
    } else {
      setError("Erro desconhecido"); // fallback genérico
    }
  } finally {
    setLoading(false);
  }
};


    return (
    <section className="flex flex-col items-center justify-center relative">
      <img className="absolute top-0 w-full pointer-events-none" src={Waves} alt="Waves" />
      <div className="z-10">
        <img className="w-72 h-72 md:w-auto md:h-60 mt-8 md:mt-20" src={Logo} alt="Logo" />
      </div>
      <div className="flex flex-col items-center gap-12 p-10 z-10">
                <h1 className="h1D">Entre na sua conta</h1>

                <form className="flex flex-col items-center gap-8" onSubmit={handleSubmit}>
                    <Input type="text" name="matricula" value={matricula} onChange={(e) => setMatricula(e.target.value)} label="Matricula" />
                    <Input type="password"  value={senha} onChange={(e) => setSenha(e.target.value)} label="Senha" />
                    {error && <p className="error">{error}</p>}
                    <Button type="submit" disabled={loading} >{loading ? "Acessando..." : "Acessar"}</Button>
                </form>
            </div>
      <div className="flex flex-row wrap justify-between w-screen absolute bottom-0 pointer-events-none">
        <img src={PersonLogin} className="h-56 w-56 md:h-auto md:w-auto" alt="PersonaLogin" />
        <img src={PersonLogistics} className="w-64 md:h-auto md:w-auto" alt="PersonaLogistics" />
      </div>
        </section>
    )
}