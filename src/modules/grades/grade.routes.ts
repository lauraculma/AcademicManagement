import { Router } from "express";
import * as gradeController from "./grade.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { createGradeSchema, updateGradeSchema } from "./grade.schema";
import { Role } from "../../types";

const router = Router();

router.use(authMiddleware);

router.post("/", authorize(Role.Admin, Role.Profesor), validate({ body: createGradeSchema }), gradeController.upsert);
router.get("/subject/:subjectId", authorize(Role.Admin, Role.Profesor), gradeController.getBySubject);
router.get("/my", authorize(Role.Estudiante), gradeController.getMyGrades);
router.put("/:id", authorize(Role.Admin, Role.Profesor), validate({ body: updateGradeSchema }), gradeController.update);
router.delete("/:id", authorize(Role.Admin), gradeController.remove);

export default router;
