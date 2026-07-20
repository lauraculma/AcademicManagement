import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../../types";
import * as gradeService from "./grade.service";
import { CreateGradeInput, UpdateGradeInput, GradeQueryInput } from "./grade.schema";

export async function upsert(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input: CreateGradeInput = req.body;
    const grade = await gradeService.upsertGrade(input, req.user!.id, req.user!.role);
    res.status(201).json(grade);
  } catch (err) {
    next(err);
  }
}

export async function getBySubject(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await gradeService.getGradesBySubject(req.params.subjectId, req.user!.id, req.user!.role);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getMyGrades(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const query: GradeQueryInput = req.query as unknown as GradeQueryInput;
    const result = await gradeService.getMyGrades(req.user!.id, query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input: UpdateGradeInput = req.body;
    const grade = await gradeService.updateGrade(req.params.id, input, req.user!.id, req.user!.role);
    res.json(grade);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    await gradeService.deleteGrade(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
