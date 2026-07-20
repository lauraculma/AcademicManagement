import prisma from "../../config/database";
import { AppError } from "../../utils/http-error";
import { hashPassword, comparePassword } from "../../utils/password";
import { generateToken } from "../../utils/jwt";
import { RegisterInput, LoginInput } from "./auth.schema";
import { Role } from "../../types";

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError("El email ya está registrado", 409);
  }

  const hashedPassword = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      password: hashedPassword,
      role: input.role as Role,
    },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  const token = generateToken({ sub: user.id, role: user.role });

  return { user, token };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) {
    throw new AppError("Email o contraseña incorrectos", 401);
  }

  const valid = await comparePassword(input.password, user.password);
  if (!valid) {
    throw new AppError("Email o contraseña incorrectos", 401);
  }

  const token = generateToken({ sub: user.id, role: user.role });

  return {
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    token,
  };
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  if (!user) {
    throw new AppError("Usuario no encontrado", 404);
  }

  return user;
}
