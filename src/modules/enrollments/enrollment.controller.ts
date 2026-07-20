import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../../types";
import * as enrollmentService from "./enrollment.service";
import { CreateEnrollmentInput, EnrollmentQueryInput } from "./enrollment.schema";

export async function create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input: CreateEnrollmentInput = req.body;
    const enrollment = await enrollmentService.createEnrollment(input);
    res.status(201).json(enrollment);
  } catch (err) {
    next(err);
  }
}

export async function list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const query: EnrollmentQueryInput = req.query as unknown as EnrollmentQueryInput;
    const result = await enrollmentService.listEnrollments(query, req.user!.id, req.user!.role);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    await enrollmentService.deleteEnrollment(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
