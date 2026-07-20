import { Response, NextFunction } from "express";
import { AppError } from "../utils/http-error";
import { AuthenticatedRequest, Role } from "../types";

export function authorize(...allowedRoles: Role[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError("No autenticado", 401));
    }

    if (!allowedRoles.includes(req.user.role as Role)) {
      return next(new AppError("No tienes permisos para esta acción", 403));
    }

    next();
  };
}
