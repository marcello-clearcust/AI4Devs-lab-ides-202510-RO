import { Request, Response, NextFunction } from 'express';
import { candidateSchema } from '../schemas/candidateSchema';
import { ZodError } from 'zod';

export const validateCandidateRequest = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const formData = {
      name: req.body.name,
      surname: req.body.surname,
      email: req.body.email,
      phone: req.body.phone,
      address: req.body.address,
      education: req.body.education ? JSON.parse(req.body.education) : [],
      workExperience: req.body.workExperience
        ? JSON.parse(req.body.workExperience)
        : [],
    };

    candidateSchema.parse(formData);
    next();
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      const errors: Record<string, string> = {};
      error.errors.forEach((err: { path: (string | number)[]; message: string }) => {
        const path = err.path.join('.');
        errors[path] = err.message;
      });

      res.status(400).json({
        message: 'Error de validación',
        errors,
      });
      return;
    }

    if (error instanceof SyntaxError) {
      res.status(400).json({
        message: 'Error de validación',
        errors: {
          education: 'Formato JSON inválido en education',
          workExperience: 'Formato JSON inválido en workExperience',
        },
      });
      return;
    }

    next(error);
  }
};

