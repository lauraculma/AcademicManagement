import { Router } from "express";
import * as enrollmentController from "./enrollment.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { createEnrollmentSchema, enrollmentQuerySchema } from "./enrollment.schema";
import { Role } from "../../types";

const router = Router();

router.use(authMiddleware);

router.post("/", authorize(Role.Admin, Role.Estudiante), validate({ body: createEnrollmentSchema }), enrollmentController.create);
router.get("/", validate({ query: enrollmentQuerySchema }), enrollmentController.list);
router.delete("/:id", authorize(Role.Admin), enrollmentController.remove);

export default router;
