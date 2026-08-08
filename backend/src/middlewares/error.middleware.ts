import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'
import { AppError } from '../errors/app-error'

/**
 * Single exit point for every failure in the application.
 *
 * Express recognises this as an error handler because it takes four
 * arguments — dropping the unused `next` would turn it into a regular
 * middleware and errors would never reach it.
 */
export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // Invalid payload: report every offending field so the UI can show it.
  if (error instanceof ZodError) {
    res.status(400).json({
      message: 'Validation failed',
      issues: error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    })
    return
  }

  // Expected failures thrown by services (e.g. order not found).
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ message: error.message })
    return
  }

  // Anything else is a bug: log it in full, but never leak internals.
  console.error('[unexpected error]', error)
  res.status(500).json({ message: 'Internal server error' })
}
