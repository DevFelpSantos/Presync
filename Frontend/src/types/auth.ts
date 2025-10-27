export type Role = "admin" | "professor" | "aluno";

export type User = {
  id: string;
  name: string;
  matricula: number;
  role: Role;
};

export type AuthData = {
  user: User;
  token: string; 
};
