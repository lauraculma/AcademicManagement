import prisma from "../../config/database";
import { AppError } from "../../utils/http-error";
import { UpdateUserInput, ChangeRoleInput, UserQueryInput } from "./user.schema";

export async function listUsers(query: UserQueryInput) {
  const { page, limit, role } = query;
  const where = role ? { role } : {};

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    data: users,
    meta: { total, page, limit },
  };
}

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  if (!user) {
    throw new AppError("Usuario no encontrado", 404);
  }

  return user;
}

export async function updateUser(id: string, input: UpdateUserInput) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new AppError("Usuario no encontrado", 404);
  }

  if (input.email) {
    const existing = await prisma.user.findFirst({
      where: { email: input.email, NOT: { id } },
    });
    if (existing) {
      throw new AppError("El email ya está en uso", 409);
    }
  }

  return prisma.user.update({
    where: { id },
    data: input,
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
}

export async function changeUserRole(id: string, input: ChangeRoleInput) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new AppError("Usuario no encontrado", 404);
  }

  return prisma.user.update({
    where: { id },
    data: { role: input.role },
    select: { id: true, name: true, email: true, role: true },
  });
}

export async function deleteUser(id: string) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new AppError("Usuario no encontrado", 404);
  }

  await prisma.user.delete({ where: { id } });
}
