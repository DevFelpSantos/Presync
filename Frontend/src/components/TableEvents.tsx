import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { type ColumnDef, flexRender, getCoreRowModel, getPaginationRowModel, useReactTable } from "@tanstack/react-table";

import type { ProfessorEvent } from "../types/professorEvent";
import { useIsMobile } from "../hooks/useIsMobile";
import { useAuth } from "../contexts/AuthContext";
import { useEventFrequencies } from "../hooks/useEventFrequencies";
import { EventFrequenciesModal } from "../components/EventFrequenciesModal";
import { api } from "../service/api";
import type { AxiosError } from "axios";
import { toast } from "react-toastify";

export function TableEvents() {
  const { isAuthenticated } = useAuth();
  const isMobile = useIsMobile();

  const [data, setData] = useState<ProfessorEvent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loadingEvents, setLoadingEvents] = useState(false);

  // 🔹 Controle do modal
  const [, setSelectedEventId] = useState<number | null>(null);
  const [selectedEventName, setSelectedEventName] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 🔹 Hook das frequências
  const { frequencies, loading, error: freqError, fetchFrequencies } = useEventFrequencies();

  // 🔹 Ref para rastrear se já foi feita a requisição (evita múltiplos toasts)
  const hasInitialized = useRef(false);

  // 🔹 Função isolada para buscar eventos com useCallback
  const fetchEvents = useCallback(async (): Promise<void> => {
    if (!isAuthenticated) {
      setError("Usuário não autenticado.");
      return;
    }

    setLoadingEvents(true);
    setError(null);
    const loadingToastId = toast.loading("Carregando eventos...");

    try {
      const { data } = await api.get<ProfessorEvent[]>("/api/eventos/meus_eventos/");
      setData(data);
      toast.dismiss(loadingToastId);
      toast.success("Eventos carregados com sucesso!");
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string; message?: string }>;
      const message =
        axiosErr.response?.data?.detail ||
        axiosErr.response?.data?.message ||
        axiosErr.message ||
        "Erro ao carregar eventos.";
      setError(message);
      toast.dismiss(loadingToastId);
      toast.error(message);
    } finally {
      setLoadingEvents(false);
    }
  }, [isAuthenticated]);

  // 🔹 useEffect que garante uma única execução ao autenticar
  useEffect(() => {
    if (isAuthenticated && !hasInitialized.current) {
      hasInitialized.current = true;
      void fetchEvents();
    }
  }, [isAuthenticated, fetchEvents]);

  // 🔹 Define as colunas da tabela
  const columns = useMemo<ColumnDef<ProfessorEvent>[]>(
    () => [
      { accessorKey: "id_evento", header: "#" },
      {
        accessorKey: "descricao",
        header: "Descrição",
        cell: ({ getValue }) => (
          <span className="text-cyan-400 h4D">{getValue<string>()}</span>
        ),
      },
      {
        accessorKey: "data_hora",
        header: "Data",
        cell: (info) => {
          try {
            const date = new Date(info.getValue() as string);
            return date.toLocaleDateString("pt-BR");
          } catch {
            return "—";
          }
        },
      },
      {
        accessorKey: "data_hora",
        header: "Hora",
        cell: (info) => {
          try {
            const date = new Date(info.getValue() as string);
            return date.toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            });
          } catch {
            return "—";
          }
        },
      },
      {
        id: "turma",
        header: "Turma",
        cell: ({ row }) => row.original.turma?.descricao || "—",
      },
    ],
    []
  );

  // 🔹 Instância da tabela
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 7 } },
  });

  // 🔹 Ao clicar num evento
  const handleOpenModal = async (event: ProfessorEvent) => {
    setSelectedEventId(event.id_evento);
    setSelectedEventName(event.descricao);
    setIsModalOpen(true);
    const loadingToastId = toast.loading("Carregando frequências...");
    
    try {
      await fetchFrequencies(event.id_evento);
      toast.dismiss(loadingToastId);
    } catch {
      toast.dismiss(loadingToastId);
      toast.error("Erro ao carregar frequências do evento.");
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedEventId(null);
  };

  // 🔹 Loader e erros globais
  if (loadingEvents) {
    return <div className="text-center mt-6">Carregando eventos...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-center mt-6">{error}</div>;
  }

  return (
    <>
      {isMobile ? (
        // 🔹 MODO MOBILE: Cards
        <div className="grid grid-cols-1 gap-4 p-3">
          {data.map((event) => {
            const date = new Date(event.data_hora);
            const dia = date.toLocaleDateString("pt-BR");
            const hora = date.toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <div
                key={`mobile_${event.id_evento}`}
                className="card shadow-md hover:shadow-xl transition-all border border-base-content/10 cursor-pointer"
                onClick={() => handleOpenModal(event)}
              >
                <div className="card-body">
                  <h2 className="card-title text-cyan-400 text-lg">
                    {event.descricao}
                  </h2>
                  <p className="text-sm text-base-content/80">
                    <strong>Turma:</strong> {event.turma.descricao}
                  </p>
                  <p className="text-sm text-base-content/80">
                    <strong>Data:</strong> {dia}
                  </p>
                  <p className="text-sm text-base-content/80">
                    <strong>Hora:</strong> {hora}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        // 🔹 MODO DESKTOP: Tabela
        <div className="w-[900px] mx-auto rounded-box border border-base-content/5 bg-base-100 p-4 shadow-2xl overflow-hidden">
          <table className="table w-full table-fixed">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  className="h4D bg-turquoise text-white"
                  key={`desktop_header_${headerGroup.id}`}
                >
                  {headerGroup.headers.map((header, i) => (
                    <th
                      key={`desktop_header_cell_${header.id}`}
                      className={`px-3 py-2 truncate ${
                        i === 0 ? "w-[60px] text-center" : ""
                      } ${i === 1 ? "w-[300px]" : ""}`}
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>

            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr
                  className="h5D hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                  key={`desktop_row_${row.id}`}
                  onClick={() => handleOpenModal(row.original)}
                >
                  {row.getVisibleCells().map((cell, i) => (
                    <td
                      key={`desktop_cell_${cell.id}`}
                      className={`px-3 py-2 truncate ${
                        i === 0 ? "w-[60px] text-center" : ""
                      } ${i === 1 ? "w-[400px]" : ""}`}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          {/* 🔹 Paginação */}
          <div className="join flex justify-center mt-4">
            <button
              className="join-item btn btn-sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              « Anterior
            </button>

            <button className="join-item btn btn-sm btn-ghost">
              Página {table.getState().pagination.pageIndex + 1} de{" "}
              {table.getPageCount()}
            </button>

            <button
              className="join-item btn btn-sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Próxima »
            </button>
          </div>
        </div>
      )}

      {/* 🔹 Modal de Frequências */}
      <EventFrequenciesModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        eventName={selectedEventName}
        frequencies={frequencies}
        loading={loading}
        error={freqError}
      />
    </>
  );
}
