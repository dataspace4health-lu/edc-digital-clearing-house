import { Request, Response, NextFunction } from 'express';
import { NotFoundError } from '../services/clearing-house.service';

/**
 * Global Express error-handling middleware.
 * Must be registered LAST in the Express pipeline (after all routes).
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof NotFoundError) {
    res.status(404).json({ error: err.message });
    return;
  }

  if (err instanceof Error) {
    // Validation errors (thrown with a descriptive message from the service)
    const isValidationError =
      err.message.startsWith('Missing required field') ||
      err.message.startsWith('Invalid action') ||
      err.message.startsWith('Invalid timestamp');

    if (isValidationError) {
      res.status(400).json({ error: err.message });
      return;
    }

    console.error('[ErrorHandler]', err.message, err.stack);
    res.status(500).json({ error: 'Internal server error' });
    return;
  }

  console.error('[ErrorHandler] Unknown error:', err);
  res.status(500).json({ error: 'Internal server error' });
}
