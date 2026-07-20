import { z } from "zod";

export const createGradeSchema = z.object({
  enrollmentId: z.string().uuid("ID de matrícula inválido"),
  score: z.number().min(0, "La nota mínima es 0").max(20, "La nota máxima es 20"),
  period: z
    .string()
    .regex(/^\d{4}-(I|II)$/, "El período debe tener formato: YYYY-I o YYYY-II"),
});

export const updateGradeSchema = z.object({
  score: z.number().min(0).max(20),
});

export const gradeQuerySchema = z.object({
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(10),
});

export type CreateGradeInput = z.infer<typeof createGradeSchema>;
export type UpdateGradeInput = z.infer<typeof updateGradeSchema>;
export type GradeQueryInput = z.infer<typeof gradeQuerySchema>;
