import { useState } from "react";
import { Input } from "./Input";
import { useBuscarTurmas, type Turma } from "../hooks/useBuscarTurmas";

interface TurmaAutocompleteProps {
  onSelect: (turma: Turma) => void;
}

export function TurmaAutocomplete({ onSelect }: TurmaAutocompleteProps) {
  const [valor, setValor] = useState("");
  const { turmas, buscar, loading } = useBuscarTurmas();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setValor(value);
    buscar(value);
  };

  return (
    <div className="relative w-80">
      <Input
        label="Turma"
        type="text"
        value={valor}
        onChange={handleChange}
        autoComplete="off"
      />

      {loading && (
        <div className="absolute text-sm text-gray-500 mt-1">Carregando...</div>
      )}

      {turmas.length > 0 && (
        <ul className="absolute bg-white border rounded w-full mt-1 shadow z-10 max-h-48 overflow-y-auto">
          {turmas.map((turma) => (
            <li
              key={turma.id_turma}
              className="p-2 hover:bg-gray-100 cursor-pointer"
              onClick={() => {
                setValor(turma.descricao);
                onSelect(turma);
                // limpa a lista após selecionar
                setTimeout(() => buscar(""), 200);
              }}
            >
              {turma.descricao} — {turma.semestre} ({turma.turno})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
