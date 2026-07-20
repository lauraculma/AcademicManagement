import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/http-error";
import { env } from "../config/env";

export function errorMiddleware(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        message: err.message,
        statusCode: err.statusCode,
      },
    });
    return;
  }

  console.error("Unexpected error:", err);

  res.status(500).json({
    error: {
      message: env.NODE_ENV === "production" ? "Error interno del servidor" : err.message,
      statusCode: 500,
    },
  });
}
