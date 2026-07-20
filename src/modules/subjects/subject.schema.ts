import { z } from "zod";

export const createSubjectSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres").max(200),
  code: z.string().min(2, "El código debe tener al menos 2 caracteres").max(20),
  description: z.string().max(500).optional(),
  credits: z.number().int().min(1).max(30).default(3),
  professorId: z.string().uuid("ID de profesor inválido"),
});

export const updateSubjectSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  description: z.string().max(500).optional().nullable(),
  credits: z.number().int().min(1).max(30).optional(),
  professorId: z.string().uuid().optional(),
});

export const subjectQuerySchema = z.object({
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(10),
  professorId: z.string().uuid().optional(),
});

export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;
export type SubjectQueryInput = z.infer<typeof subjectQuerySchema>;
