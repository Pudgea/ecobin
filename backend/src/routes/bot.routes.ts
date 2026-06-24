import { Router } from 'express';
import { z } from 'zod';
import { authBot } from '../middleware/auth';
import { validate } from '../middleware/validate';
import * as bot from '../controllers/bot.controller';

const router = Router();

// Все маршруты бота защищены API-ключом
router.use(authBot);

const registerSchema = z.object({
  body: z.object({
    telegramId: z.union([z.string(), z.number()]),
    username: z.string().optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
  }),
});

const linkSchema = z.object({
  body: z.object({
    buildingId: z.number().int().positive(),
    entranceNumber: z.number().int().positive(),
    apartmentNumber: z.number().int().positive(),
  }),
});

/**
 * @openapi
 * /api/bot/register:
 *   post:
 *     tags: [Bot]
 *     summary: Регистрация пользователя из Telegram-бота
 *     security: [{ apiKey: [] }]
 *     responses:
 *       201: { description: Пользователь зарегистрирован }
 */
router.post('/register', validate(registerSchema), bot.register);

router.get('/buildings', bot.buildings);
router.get('/users/:telegramId/profile', bot.profile);
router.get('/users/:telegramId/history', bot.history);

/**
 * @openapi
 * /api/bot/users/{telegramId}/link:
 *   post:
 *     tags: [Bot]
 *     summary: Привязка пользователя к квартире
 *     security: [{ apiKey: [] }]
 *     responses:
 *       200: { description: Квартира привязана }
 */
router.post('/users/:telegramId/link', validate(linkSchema), bot.link);

/**
 * @openapi
 * /api/bot/users/{telegramId}/throw-trash:
 *   post:
 *     tags: [Bot]
 *     summary: «Выбросить мусор» — открыть ограждение и зафиксировать событие
 *     security: [{ apiKey: [] }]
 *     responses:
 *       200: { description: Команда выполнена }
 */
router.post('/users/:telegramId/throw-trash', bot.throwTrash);

export default router;
