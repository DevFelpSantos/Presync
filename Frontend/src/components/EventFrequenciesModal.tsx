import { useEffect } from "react";
import type { Frequencia } from "../hooks/useEventFrequencies";

interface EventFrequenciesModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventName: string;
  frequencies: Frequencia[];
  loading: boolean;
  error: string | null;
}

export function EventFrequenciesModal({
  isOpen,
  onClose,
  eventName,
  frequencies,
  loading,
  error,
}: EventFrequenciesModalProps) {
  // fechar com ESC
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (isOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Frequências do evento ${eventName}`}
      className="fixed inset-0 z-50 flex items-center justify-center"
    >
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      {/* panel */}
      <div className="relative w-full max-w-xl mx-4 rounded-2xl bg-base-100 p-5 shadow-2xl z-10">
        <header className="flex items-start justify-between gap-4">
          <h3 className="text-lg font-semibold text-cyan-400">Frequências — {eventName}</h3>
          <button
            onClick={onClose}
            aria-label="Fechar modal"
            className="btn btn-ghost btn-sm"
          >
            Fechar
          </button>
        </header>

        <div className="mt-4">
          {loading && <p className="text-center text-base-content/60">Carregando...</p>}
          {error && <p className="text-red-500 text-center">{error}</p>}

          {!loading && !error && frequencies.length === 0 && (
            <p className="text-center text-base-content/60 italic">Nenhum aluno registrado.</p>
          )}

          {!loading && !error && frequencies.length > 0 && (
            <ul className="mt-2 divide-y divide-base-content/10 max-h-80 overflow-y-auto">
              {frequencies.map((f) => (
                <li key={f.id_frequencia} className="py-3 flex justify-between items-center">
                  <div>
                    <div className="font-medium">{f.aluno.email}</div>
                    <div className="text-sm text-base-content/70">Matrícula: {f.aluno.matricula}</div>
                  </div>

                  <div>
                    <span
                      className={`px-2 py-1 rounded-md text-xs font-semibold ${
                        f.presente ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {f.presente ? "Presente" : "Ausente"}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
