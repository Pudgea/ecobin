import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { ApiError } from '../utils/ApiError';
import { audit } from '../utils/audit';

/* ---------- Пользователи ---------- */

export async function listUsers(req: Request, res: Response) {
  const { search } = req.query as { search?: string };
  const users = await prisma.user.findMany({
    where: search
      ? {
          OR: [
            { username: { contains: search, mode: 'insensitive' } },
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
          ],
        }
      : undefined,
    include: { apartment: { include: { entrance: { include: { building: true } } } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(users.map((u) => ({ ...u, telegramId: u.telegramId.toString() })));
}

export async function updateUser(req: Request, res: Response) {
  const id = Number(req.params.id);
  const { isActive, apartmentId, phone } = req.body as {
    isActive?: boolean;
    apartmentId?: number | null;
    phone?: string;
  };
  const user = await prisma.user.update({
    where: { id },
    data: { isActive, apartmentId, phone },
  });
  await audit(`admin:${req.admin!.sub}`, 'UPDATE_USER', `user:${id}`);
  res.json({ ...user, telegramId: user.telegramId.toString() });
}

export async function deleteUser(req: Request, res: Response) {
  const id = Number(req.params.id);
  await prisma.user.delete({ where: { id } });
  await audit(`admin:${req.admin!.sub}`, 'DELETE_USER', `user:${id}`);
  res.status(204).send();
}

/* ---------- Дома ---------- */

export async function listBuildings(_req: Request, res: Response) {
  const buildings = await prisma.building.findMany({
    include: {
      entrances: {
        include: { _count: { select: { apartments: true } } },
        orderBy: { number: 'asc' },
      },
    },
    orderBy: { id: 'asc' },
  });
  res.json(buildings);
}

export async function createBuilding(req: Request, res: Response) {
  const { name, address } = req.body as { name: string; address: string };
  const building = await prisma.building.create({ data: { name, address } });
  await audit(`admin:${req.admin!.sub}`, 'CREATE_BUILDING', `building:${building.id}`);
  res.status(201).json(building);
}

export async function updateBuilding(req: Request, res: Response) {
  const id = Number(req.params.id);
  const { name, address } = req.body as { name?: string; address?: string };
  const building = await prisma.building.update({ where: { id }, data: { name, address } });
  res.json(building);
}

export async function deleteBuilding(req: Request, res: Response) {
  const id = Number(req.params.id);
  await prisma.building.delete({ where: { id } });
  await audit(`admin:${req.admin!.sub}`, 'DELETE_BUILDING', `building:${id}`);
  res.status(204).send();
}

/* ---------- Подъезды ---------- */

export async function createEntrance(req: Request, res: Response) {
  const { buildingId, number } = req.body as { buildingId: number; number: number };
  const exists = await prisma.entrance.findFirst({ where: { buildingId, number } });
  if (exists) throw ApiError.conflict('Подъезд с таким номером уже есть');
  const entrance = await prisma.entrance.create({ data: { buildingId, number } });
  res.status(201).json(entrance);
}

export async function deleteEntrance(req: Request, res: Response) {
  const id = Number(req.params.id);
  await prisma.entrance.delete({ where: { id } });
  res.status(204).send();
}

/* ---------- Квартиры ---------- */

export async function listApartments(req: Request, res: Response) {
  const { entranceId } = req.query as { entranceId?: string };
  const apartments = await prisma.apartment.findMany({
    where: entranceId ? { entranceId: Number(entranceId) } : undefined,
    include: { entrance: { include: { building: true } }, _count: { select: { users: true } } },
    orderBy: [{ entranceId: 'asc' }, { number: 'asc' }],
  });
  res.json(apartments);
}

export async function createApartment(req: Request, res: Response) {
  const { entranceId, number, floor } = req.body as {
    entranceId: number;
    number: number;
    floor?: number;
  };
  const exists = await prisma.apartment.findFirst({ where: { entranceId, number } });
  if (exists) throw ApiError.conflict('Квартира с таким номером уже есть в подъезде');
  const apartment = await prisma.apartment.create({ data: { entranceId, number, floor } });
  await audit(`admin:${req.admin!.sub}`, 'CREATE_APARTMENT', `apartment:${apartment.id}`);
  res.status(201).json(apartment);
}

export async function deleteApartment(req: Request, res: Response) {
  const id = Number(req.params.id);
  await prisma.apartment.delete({ where: { id } });
  res.status(204).send();
}

/* ---------- Журналы / события ---------- */

export async function listAccessEvents(req: Request, res: Response) {
  const page = Math.max(1, Number(req.query.page ?? 1));
  const pageSize = Math.min(100, Number(req.query.pageSize ?? 20));
  const [items, total] = await Promise.all([
    prisma.accessEvent.findMany({
      include: {
        user: { include: { apartment: { include: { entrance: { include: { building: true } } } } } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.accessEvent.count(),
  ]);
  res.json({
    items: items.map((e) => ({
      ...e,
      user: e.user ? { ...e.user, telegramId: e.user.telegramId.toString() } : null,
    })),
    total,
    page,
    pageSize,
  });
}

export async function listAuditLogs(req: Request, res: Response) {
  const page = Math.max(1, Number(req.query.page ?? 1));
  const pageSize = Math.min(100, Number(req.query.pageSize ?? 30));
  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.auditLog.count(),
  ]);
  res.json({ items, total, page, pageSize });
}
