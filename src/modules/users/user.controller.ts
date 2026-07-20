import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../../types";
import * as userService from "./user.service";
import { UpdateUserInput, ChangeRoleInput, UserQueryInput } from "./user.schema";

export async function list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const query: UserQueryInput = req.query as unknown as UserQueryInput;
    const result = await userService.listUsers(query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const user = await userService.getUserById(req.params.id);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input: UpdateUserInput = req.body;
    const targetId = req.params.id;

    if (req.user!.id !== targetId && req.user!.role !== "Admin") {
      return res.status(403).json({ error: { message: "No puedes modificar otro usuario", statusCode: 403 } });
    }

    const user = await userService.updateUser(targetId, input);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function changeRole(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input: ChangeRoleInput = req.body;
    const user = await userService.changeUserRole(req.params.id, input);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    await userService.deleteUser(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
