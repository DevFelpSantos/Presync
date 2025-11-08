import { useMemo, useState } from "react";
import { type ColumnDef, flexRender, getCoreRowModel, useReactTable, getPaginationRowModel } from "@tanstack/react-table";

import type { ProfessorEvent } from "../types/professorEvent";
import { useIsMobile } from "../hook/useIsMobile";

export function TableEvents() {
    const isMobile = useIsMobile();

    // 🔸 Mock de dados locais simulando a resposta da API
    const mockEvents: ProfessorEvent[] = [
        {
            id_evento: 1,
            descricao: "Reunião de Orientação",
            data_hora: "2025-11-05T09:30:00",
            turma: "3º ADS A",
        },
        {
            id_evento: 2,
            descricao: "Aula Prática de React",
            data_hora: "2025-11-04T19:00:00",
            turma: "2º ADS B",
        },
        {
            id_evento: 3,
            descricao: "Avaliação Parcial",
            data_hora: "2025-11-02T18:30:00",
            turma: "1º ADS A",
        },
        {
            id_evento: 4,
            descricao: "Plantão de Dúvidas",
            data_hora: "2025-11-01T15:00:00",
            turma: "3º ADS B",
        },
        {
            id_evento: 5,
            descricao: "Workshop de Docker",
            data_hora: "2025-10-30T14:00:00",
            turma: "2º ADS A",
        },
        {
            id_evento: 6,
            descricao: "Reunião de Orientação",
            data_hora: "2025-10-29T09:30:00",
            turma: "1º ADS B",
        },
        {
            id_evento: 7,
            descricao: "Aula Prática de React",
            data_hora: "2025-10-28T19:00:00",
            turma: "3º ADS A",
        },
        {
            id_evento: 8,
            descricao: "Avaliação Parcial",
            data_hora: "2025-10-27T18:30:00",
            turma: "2º ADS B",
        },
        {
            id_evento: 9,
            descricao: "Plantão de Dúvidas",
            data_hora: "2025-10-26T15:00:00",
            turma: "1º ADS A",
        }

    ];

    const [data] = useState<ProfessorEvent[]>(mockEvents);

    // 🔹 Define as colunas da tabela
    const columns = useMemo<ColumnDef<ProfessorEvent>[]>(
        () => [
            {
                accessorKey: "id_evento",
                header: "#",
            },
            {
                accessorKey: "descricao",
                header: "Descrição",
                cell: ({ getValue }) => <span className="text-cyan-400 h4D"> {getValue<string>()}</span>,
            },
            {
                accessorKey: "data_hora",
                header: "Data",
                cell: (info) => {
                    const date = new Date(info.getValue() as string);
                    return date.toLocaleDateString("pt-BR");
                },
            },
            {
                accessorKey: "data_hora",
                header: "Hora",
                cell: (info) => {
                    const date = new Date(info.getValue() as string);
                    return date.toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                    });
                },
            },
            {
                accessorKey: "turma",
                header: "Turma",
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
        initialState: {
            pagination: {
                pageSize: 7, // 7 linhas por página
            },
        },
    });

    if (isMobile) {
        return (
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
                            key={event.id_evento}
                            className="card bg-base-200 shadow-md hover:shadow-xl transition-all border border-base-content/10"
                        >
                            <div className="card-body">
                                <h2 className="card-title text-cyan-400 text-lg">
                                    {event.descricao}
                                </h2>
                                <p className="text-sm text-base-content/80">
                                    <strong>Turma:</strong> {event.turma}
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
        );
    }

    // 🔹 MODO DESKTOP: tabela
    return (
        <div className="w-[900px] mx-auto rounded-box border border-base-content/5 bg-base-100 p-4 shadow-2xl overflow-hidden">
            <table className="table w-full table-fixed">
                <thead>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <tr className="h4D bg-turquoise text-white" key={headerGroup.id}>
                            {headerGroup.headers.map((header, i) => (
                                <th
                                    key={header.id}
                                    className={`px-3 py-2 truncate ${i === 0 ? "w-[60px] text-center" : ""
                                        } ${i === 1 ? "w-[400px]" : ""}`}
                                >
                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                </th>
                            ))}
                        </tr>
                    ))}
                </thead>

                <tbody>
                    {table.getRowModel().rows.map((row) => (
                        <tr
                            className="h5D hover:bg-neutral-800 hover:text-white transition-colors"
                            key={row.id}
                        >
                            {row.getVisibleCells().map((cell, i) => (
                                <td
                                    key={cell.id}
                                    className={`px-3 py-2 truncate ${i === 0 ? "w-[60px] text-center" : ""
                                        } ${i === 1 ? "w-[400px]" : ""}`}
                                >
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>

            </table>

            {/* 🔹 Rodapé da tabela (paginação) */}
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
    );
}
