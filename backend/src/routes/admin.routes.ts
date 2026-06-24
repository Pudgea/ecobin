import { Router } from 'express';
import { z } from 'zod';
import { authAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import * as admin from '../controllers/admin.controller';
import * as stats from '../controllers/stats.controller';
import * as exp from '../controllers/export.controller';

const router = Router();

// Все админ-маршруты под JWT
router.use(authAdmin);

/* Dashboard и аналитика */
router.get('/dashboard', stats.dashboard);
router.get('/analytics', stats.analytics);

/* Пользователи */
router.get('/users', admin.listUsers);
router.patch('/users/:id', admin.updateUser);
router.delete('/users/:id', admin.deleteUser);

/* Дома */
const buildingSchema = z.object({
  body: z.object({ name: z.string().min(1), address: z.string().min(1) }),
});
router.get('/buildings', admin.listBuildings);
router.post('/buildings', validate(buildingSchema), admin.createBuilding);
router.patch('/buildings/:id', admin.updateBuilding);
router.delete('/buildings/:id', admin.deleteBuilding);

/* Подъезды */
const entranceSchema = z.object({
  body: z.object({ buildingId: z.number().int(), number: z.number().int().positive() }),
});
router.post('/entrances', validate(entranceSchema), admin.createEntrance);
router.delete('/entrances/:id', admin.deleteEntrance);

/* Квартиры */
const apartmentSchema = z.object({
  body: z.object({
    entranceId: z.number().int(),
    number: z.number().int().positive(),
    floor: z.number().int().optional(),
  }),
});
router.get('/apartments', admin.listApartments);
router.post('/apartments', validate(apartmentSchema), admin.createApartment);
router.delete('/apartments/:id', admin.deleteApartment);

/* Журналы */
router.get('/events', admin.listAccessEvents);
router.get('/audit', admin.listAuditLogs);

/* Экспорт отчётов */
router.get('/export/events.xlsx', exp.exportEventsExcel);
router.get('/export/events.pdf', exp.exportEventsPdf);

export default router;
