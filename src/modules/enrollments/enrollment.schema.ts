import { z } from "zod";

export const createEnrollmentSchema = z.object({
  studentId: z.string().uuid("ID de estudiante inválido"),
  subjectId: z.string().uuid("ID de asignatura inválido"),
});

export const enrollmentQuerySchema = z.object({
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(10),
  studentId: z.string().uuid().optional(),
  subjectId: z.string().uuid().optional(),
});

export type CreateEnrollmentInput = z.infer<typeof createEnrollmentSchema>;
export type EnrollmentQueryInput = z.infer<typeof enrollmentQuerySchema>;
