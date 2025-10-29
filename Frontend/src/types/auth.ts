export type Role = "ADMIN" | "PROFESSOR" | "ALUNO"; // trocar para Role Maisculas

export type User = {
  id: string;
  name: string;
  matricula: string;
  role: Role;
};

export type AuthData = {
  user: User;
  access: string;
  refresh: string;
};
