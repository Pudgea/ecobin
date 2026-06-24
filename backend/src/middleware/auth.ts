import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      admin?: JwtPayload;
    }
  }
}

// JWT-аутентификация администратора веб-панели
export function authAdmin(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Отсутствует токен');
  }
  try {
    req.admin = verifyToken(header.slice(7));
    next();
  } catch {
    throw ApiError.unauthorized('Неверный или просроченный токен');
  }
}

// Аутентификация запросов от Telegram-бота к backend по API-ключу
export function authBot(req: Request, _res: Response, next: NextFunction) {
  const key = req.headers['x-api-key'];
  if (key !== env.botApiKey) {
    throw ApiError.unauthorized('Неверный API-ключ бота');
  }
  next();
}
