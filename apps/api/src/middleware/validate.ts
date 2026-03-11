import { Request, Response, NextFunction } from 'express';
import * as z from 'zod';

type ZodSchema = z.ZodTypeAny;

export const validate = (schemas: {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}) => (req: Request, res: Response, next: NextFunction) => {
  const errors: Record<string, unknown> = {};

  for (const [key, schema] of Object.entries(schemas)) {
    const result = schema.safeParse(req[key as keyof Request]);
    if (!result.success) errors[key] = result.error.flatten();
    else (req as any)[key] = result.data;
  }

  if (Object.keys(errors).length > 0)
    return res.status(400).json({ error: 'Validation failed', details: errors });

  next();
};