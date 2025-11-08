export interface ProfessorEvent {
  id_evento: number;
  descricao: string;
  data_hora: string;
  turma: {
    id_turma: number;
    descricao: string;
    semestre: number;
    turno: string;
  };
  criado_por: {
    id: number;
    nome_completo: string;
    matricula: string;
  }
}
