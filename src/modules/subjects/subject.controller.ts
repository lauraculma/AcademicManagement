import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../../types";
import * as subjectService from "./subject.service";
import { CreateSubjectInput, UpdateSubjectInput, SubjectQueryInput } from "./subject.schema";

export async function create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input: CreateSubjectInput = req.body;
    const subject = await subjectService.createSubject(input);
    res.status(201).json(subject);
  } catch (err) {
    next(err);
  }
}

export async function list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const query: SubjectQueryInput = req.query as unknown as SubjectQueryInput;
    const result = await subjectService.listSubjects(query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const subject = await subjectService.getSubjectById(req.params.id);
    res.json(subject);
  } catch (err) {
    next(err);
  }
}

export async function update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input: UpdateSubjectInput = req.body;
    const subject = await subjectService.updateSubject(req.params.id, input, req.user!.id, req.user!.role);
    res.json(subject);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    await subjectService.deleteSubject(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
