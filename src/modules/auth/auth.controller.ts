import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../../types";
import * as authService from "./auth.service";
import { RegisterInput, LoginInput } from "./auth.schema";

export async function register(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input: RegisterInput = req.body;
    const result = await authService.registerUser(input);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function login(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input: LoginInput = req.body;
    const result = await authService.loginUser(input);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function me(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const user = await authService.getMe(req.user!.id);
    res.json(user);
  } catch (err) {
    next(err);
  }
}
