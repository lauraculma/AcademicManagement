import { Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";
import { AppError } from "../utils/http-error";
import { AuthenticatedRequest } from "../types";
import prisma from "../config/database";

export async function authMiddleware(req: AuthenticatedRequest, _res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return next(new AppError("Token no proporcionado", 401));
  }

  const token = header.split(" ")[1];

  try {
    const decoded = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      select: { id: true, email: true, name: true, role: true },
    });

    if (!user) {
      return next(new AppError("Usuario no encontrado", 401));
    }

    req.user = user;
    next();
  } catch {
    return next(new AppError("Token inválido o expirado", 401));
  }
}
