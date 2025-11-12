import Logo from "../../assets/LogoUnion.svg";

export default function WelcomeContent() {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="h1D md:py-5">Bem-Vindo(a)</h1>
      <img className="w-72 h-72 md:w-auto md:h-auto" src={Logo} alt="Logo" />
      <p className="h2D text-center">Sistema de Gestão de eventos</p>
    </div>
  );
}
