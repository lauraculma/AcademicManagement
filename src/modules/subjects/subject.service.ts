import prisma from "../../config/database";
import { AppError } from "../../utils/http-error";
import { CreateSubjectInput, UpdateSubjectInput, SubjectQueryInput } from "./subject.schema";

export async function createSubject(input: CreateSubjectInput) {
  const professor = await prisma.user.findUnique({ where: { id: input.professorId } });
  if (!professor || professor.role !== "Profesor") {
    throw new AppError("El profesor asignado no existe o no tiene rol de Profesor", 400);
  }

  const existing = await prisma.subject.findUnique({ where: { code: input.code } });
  if (existing) {
    throw new AppError("El código de asignatura ya existe", 409);
  }

  return prisma.subject.create({
    data: input,
    include: { professor: { select: { id: true, name: true, email: true } } },
  });
}

export async function listSubjects(query: SubjectQueryInput) {
  const { page, limit, professorId } = query;
  const where = professorId ? { professorId } : {};

  const [subjects, total] = await Promise.all([
    prisma.subject.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      include: { professor: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.subject.count({ where }),
  ]);

  return {
    data: subjects,
    meta: { total, page, limit },
  };
}

export async function getSubjectById(id: string) {
  const subject = await prisma.subject.findUnique({
    where: { id },
    include: {
      professor: { select: { id: true, name: true, email: true } },
      _count: { select: { enrollments: true } },
    },
  });

  if (!subject) {
    throw new AppError("Asignatura no encontrada", 404);
  }

  return subject;
}

export async function updateSubject(id: string, input: UpdateSubjectInput, userId: string, userRole: string) {
  const subject = await prisma.subject.findUnique({ where: { id } });
  if (!subject) {
    throw new AppError("Asignatura no encontrada", 404);
  }

  if (userRole !== "Admin" && subject.professorId !== userId) {
    throw new AppError("No tienes permisos para modificar esta asignatura", 403);
  }

  if (input.professorId) {
    const professor = await prisma.user.findUnique({ where: { id: input.professorId } });
    if (!professor || professor.role !== "Profesor") {
      throw new AppError("El profesor asignado no existe o no tiene rol de Profesor", 400);
    }
  }

  return prisma.subject.update({
    where: { id },
    data: input,
    include: { professor: { select: { id: true, name: true, email: true } } },
  });
}

export async function deleteSubject(id: string) {
  const subject = await prisma.subject.findUnique({ where: { id } });
  if (!subject) {
    throw new AppError("Asignatura no encontrada", 404);
  }

  await prisma.subject.delete({ where: { id } });
}
