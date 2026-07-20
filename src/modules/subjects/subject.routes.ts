import { Router } from "express";
import * as subjectController from "./subject.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { createSubjectSchema, updateSubjectSchema, subjectQuerySchema } from "./subject.schema";
import { Role } from "../../types";

const router = Router();

router.use(authMiddleware);

router.post("/", authorize(Role.Admin), validate({ body: createSubjectSchema }), subjectController.create);
router.get("/", validate({ query: subjectQuerySchema }), subjectController.list);
router.get("/:id", subjectController.getById);
router.put("/:id", authorize(Role.Admin, Role.Profesor), validate({ body: updateSubjectSchema }), subjectController.update);
router.delete("/:id", authorize(Role.Admin), subjectController.remove);

export default router;
