import Logo from "../../assets/LogoUnion.svg";
import { useAuth } from "../../contexts/AuthContext";

export default function WelcomeContent() {
  const { user } = useAuth();
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="h1D md:py-5">Bem-Vindo(a)</h1>
      <p className="h4D py-1">{user?.name}</p>
      <img className="w-72 h-72 md:w-auto md:h-auto" src={Logo} alt="Logo" />
      <p className="h2D text-center">Sistema de Gestão de eventos</p>
    </div>
  );
}
