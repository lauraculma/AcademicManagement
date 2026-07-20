import prisma from "../../config/database";
import { AppError } from "../../utils/http-error";
import { CreateGradeInput, UpdateGradeInput, GradeQueryInput } from "./grade.schema";

async function verifyProfessorOwnsEnrollment(professorId: string, enrollmentId: string): Promise<void> {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: { subject: true },
  });

  if (!enrollment) {
    throw new AppError("Matrícula no encontrada", 404);
  }

  if (enrollment.subject.professorId !== professorId) {
    throw new AppError("No eres el profesor titular de esta asignatura", 403);
  }
}

export async function upsertGrade(input: CreateGradeInput, userId: string, userRole: string) {
  if (userRole === "Profesor") {
    await verifyProfessorOwnsEnrollment(userId, input.enrollmentId);
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { id: input.enrollmentId },
  });
  if (!enrollment) {
    throw new AppError("Matrícula no encontrada", 404);
  }

  const existing = await prisma.grade.findUnique({
    where: { enrollmentId_period: { enrollmentId: input.enrollmentId, period: input.period } },
  });

  if (existing) {
    return prisma.grade.update({
      where: { id: existing.id },
      data: { score: input.score },
      include: {
        enrollment: {
          include: {
            student: { select: { id: true, name: true, email: true } },
            subject: { select: { id: true, name: true, code: true } },
          },
        },
      },
    });
  }

  return prisma.grade.create({
    data: input,
    include: {
      enrollment: {
        include: {
          student: { select: { id: true, name: true, email: true } },
          subject: { select: { id: true, name: true, code: true } },
        },
      },
    },
  });
}

export async function getGradesBySubject(subjectId: string, userId: string, userRole: string) {
  if (userRole === "Profesor") {
    const subject = await prisma.subject.findUnique({ where: { id: subjectId } });
    if (!subject) {
      throw new AppError("Asignatura no encontrada", 404);
    }
    if (subject.professorId !== userId) {
      throw new AppError("No eres el profesor titular de esta asignatura", 403);
    }
  }

  const enrollments = await prisma.enrollment.findMany({
    where: { subjectId },
    include: {
      student: { select: { id: true, name: true, email: true } },
      grades: { orderBy: { period: "desc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return enrollments;
}

export async function getMyGrades(userId: string, query: GradeQueryInput) {
  const { page, limit } = query;

  const [grades, total] = await Promise.all([
    prisma.grade.findMany({
      where: { enrollment: { studentId: userId } },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        enrollment: {
          include: {
            subject: { select: { id: true, name: true, code: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.grade.count({
      where: { enrollment: { studentId: userId } },
    }),
  ]);

  return {
    data: grades,
    meta: { total, page, limit },
  };
}

export async function updateGrade(id: string, input: UpdateGradeInput, userId: string, userRole: string) {
  const grade = await prisma.grade.findUnique({
    where: { id },
    include: { enrollment: { include: { subject: true } } },
  });

  if (!grade) {
    throw new AppError("Calificación no encontrada", 404);
  }

  if (userRole === "Profesor" && grade.enrollment.subject.professorId !== userId) {
    throw new AppError("No eres el profesor titular de esta asignatura", 403);
  }

  return prisma.grade.update({
    where: { id },
    data: { score: input.score },
    include: {
      enrollment: {
        include: {
          student: { select: { id: true, name: true, email: true } },
          subject: { select: { id: true, name: true, code: true } },
        },
      },
    },
  });
}

export async function deleteGrade(id: string) {
  const grade = await prisma.grade.findUnique({ where: { id } });
  if (!grade) {
    throw new AppError("Calificación no encontrada", 404);
  }

  await prisma.grade.delete({ where: { id } });
}
