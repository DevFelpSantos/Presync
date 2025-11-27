import Waves from "../../assets/wavesOpacity.svg"
import Logo from "../../assets/LogoUnion.svg"
import PersonLogin from "../../assets/Person_login.svg"
import PersonLogistics from "../../assets/Person_logistics.svg"
import { Input } from "../../components/Input"
import { Button } from "../../components/Button"
import { useAuth } from "../../contexts/AuthContext"
import { useEffect, useState } from "react"
import { toast } from "react-toastify"
import { useNavigate } from "react-router-dom"

export function Login() {
  const { login, user } = useAuth(); // 👈 Importante — pega a função login do contexto
  const navigate = useNavigate();
  const [matricula, setMatricula] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // LoginPage.tsx

  useEffect(() => {
    // só roda se estiver na tela de login
    if (window.location.pathname !== "/") return;
    if (!user) return;

    switch (user.role) {
      case "PROFESSOR":
        navigate("/professor/portal/", { replace: true });
        break;
      case "ALUNO":
        navigate("/aluno/portal/", { replace: true });
        break;
      case "ADMIN":
        navigate("/welcome/", { replace: true });
        break;
      default:
        navigate("/", { replace: true });
    }
  }, [user, navigate]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    // mostra toast de loading enquanto faz a requisição
    setLoading(true);
    const loadingId = toast.loading("Acessando...");

    try {
      if (!matricula.trim()) {
        throw new Error("Informe a matrícula.");
      }

      await login({ matricula, senha }); // 👈 envia como string direto
    } catch (err: unknown) {
      let message = "Não foi possível fazer login.";
      if (err instanceof Error) message = err.message;
      setError(message);
      // mostra toast de erro específico
      toast.dismiss(loadingId);
      toast.error(`Não foi possível fazer login.`);
    } finally {
      toast.dismiss(loadingId);
      setLoading(false);
    }
  };


  return (
    <section className="flex flex-col items-center justify-center min-h-screen relative overflow-hidden">
      <img className="absolute top-0 w-full pointer-events-none" src={Waves} alt="Waves" />
      <div className="z-10">
        <img className="w-72 h-72 md:w-auto md:h-60 mt-8 md:mt-20" src={Logo} alt="Logo" />
      </div>
      <div className="flex flex-col items-center gap-12 p-10 z-10">
        <h1 className="h1D">Entre na sua conta</h1>

        <form className="flex flex-col items-center gap-8" onSubmit={handleSubmit}>
          <Input type="text" name="matricula" value={matricula} onChange={(e) => setMatricula(e.target.value)} label="Matricula" />
          <Input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} label="Senha" />
          {error && <p className="error">{error}</p>}
          <Button type="submit" disabled={loading} >{loading ? "Acessando..." : "Acessar"}</Button>
        </form>
      </div>
      <div className="md:flex flex-row wrap justify-between w-screen hidden md:absolute md:bottom-0 pointer-events-none">
        <img src={PersonLogin} className="h-56 w-56 md:h-auto md:w-auto" alt="PersonaLogin" />
        <img src={PersonLogistics} className="w-64 md:h-auto md:w-auto" alt="PersonaLogistics" />
      </div>
    </section>
  )
}