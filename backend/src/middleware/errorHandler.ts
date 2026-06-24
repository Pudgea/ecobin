import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ error: 'Маршрут не найден' });
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({ error: err.message, details: err.details });
  }
  console.error('Необработанная ошибка:', err);
  return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
}
