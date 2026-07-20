import prisma from "../../config/database";
import { AppError } from "../../utils/http-error";
import { CreateEnrollmentInput, EnrollmentQueryInput } from "./enrollment.schema";

export async function createEnrollment(input: CreateEnrollmentInput) {
  const student = await prisma.user.findUnique({ where: { id: input.studentId } });
  if (!student || student.role !== "Estudiante") {
    throw new AppError("El estudiante no existe o no tiene rol de Estudiante", 400);
  }

  const subject = await prisma.subject.findUnique({ where: { id: input.subjectId } });
  if (!subject) {
    throw new AppError("La asignatura no existe", 404);
  }

  const existing = await prisma.enrollment.findUnique({
    where: { studentId_subjectId: input },
  });
  if (existing) {
    throw new AppError("El estudiante ya está matriculado en esta asignatura", 409);
  }

  return prisma.enrollment.create({
    data: input,
    include: {
      student: { select: { id: true, name: true, email: true } },
      subject: { select: { id: true, name: true, code: true } },
    },
  });
}

export async function listEnrollments(query: EnrollmentQueryInput, userId: string, userRole: string) {
  const { page, limit, studentId, subjectId } = query;

  const where: Record<string, unknown> = {};

  if (userRole === "Estudiante") {
    where.studentId = userId;
  } else if (studentId) {
    where.studentId = studentId;
  }

  if (subjectId) {
    where.subjectId = subjectId;
  }

  const [enrollments, total] = await Promise.all([
    prisma.enrollment.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        student: { select: { id: true, name: true, email: true } },
        subject: { select: { id: true, name: true, code: true, credits: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.enrollment.count({ where }),
  ]);

  return {
    data: enrollments,
    meta: { total, page, limit },
  };
}

export async function deleteEnrollment(id: string) {
  const enrollment = await prisma.enrollment.findUnique({ where: { id } });
  if (!enrollment) {
    throw new AppError("Matrícula no encontrada", 404);
  }

  await prisma.enrollment.delete({ where: { id } });
}
