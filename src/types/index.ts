import { Request } from "express";

export enum Role {
  Admin = "Admin",
  Profesor = "Profesor",
  Estudiante = "Estudiante",
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}
