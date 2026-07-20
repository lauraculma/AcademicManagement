import { Router } from "express";
import * as userController from "./user.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { updateUserSchema, changeRoleSchema, userQuerySchema } from "./user.schema";
import { Role } from "../../types";

const router = Router();

router.use(authMiddleware);

router.get("/", authorize(Role.Admin), validate({ query: userQuerySchema }), userController.list);
router.get("/:id", userController.getById);
router.put("/:id", validate({ body: updateUserSchema }), userController.update);
router.patch("/:id/role", authorize(Role.Admin), validate({ body: changeRoleSchema }), userController.changeRole);
router.delete("/:id", authorize(Role.Admin), userController.remove);

export default router;
