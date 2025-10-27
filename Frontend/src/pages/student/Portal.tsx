import PersonaStudent from "../../assets/PersonaStudent.svg";
import { Card } from "../../components/Cards";
export function PortalStudent() {
  return (
    <section className="flex flex-col items-center gap-5">
      {/* pode ser criado um container como componente reutilizável para tanto alunos como professor */}
      <div className="flex flex-row justify-end w-full">
        <img className="pt-2 pr-2" src={PersonaStudent} alt="Student" />
      </div>
      <div>
        <h1 className="h1D">Eventos</h1>
      </div>
      <div className="flex md:flex-row flex-col  flex-wrap justify-center gap-5">
        {/* Pode ser pensado em criar um componete carousel para os cards futuramente */}
        <Card />
        <Card />
        <Card />
        <Card />
        <Card />
        <Card />
        <Card />
        <Card />
      </div>
    </section>
  );
}
