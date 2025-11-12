import Waves from "../../assets/wavesOpacity.svg";

export default function WelcomeContent() {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-6xl font-bold">Bem-vindo(a) ao Presync</h1>
      <p className="text-xl text-center mt-4">Aqui você pode acessar seus eventos ou fazer check-in.</p>
      <div className="w-full fixed bottom-0 left-0 z-[-1]">
        <img className="w-full rotate-180 select-none pointer-events-none" src={Waves} alt="Waves" />
      </div>
    </div>
  );
}
