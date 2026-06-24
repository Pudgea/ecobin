import { Request, Response } from 'express';
import * as userService from '../services/user.service';
import * as accessService from '../services/access.service';
import { prisma } from '../config/prisma';

function serialize<T extends { telegramId?: bigint }>(obj: T) {
  return { ...obj, telegramId: obj.telegramId?.toString() };
}

export async function register(req: Request, res: Response) {
  const { telegramId, username, firstName, lastName } = req.body;
  const user = await userService.registerUser({
    telegramId: BigInt(telegramId),
    username,
    firstName,
    lastName,
  });
  res.status(201).json(serialize(user));
}

export async function profile(req: Request, res: Response) {
  const user = await userService.getProfile(BigInt(req.params.telegramId));
  res.json(serialize(user));
}

export async function link(req: Request, res: Response) {
  const { telegramId } = req.params;
  const { buildingId, entranceNumber, apartmentNumber } = req.body;
  const user = await userService.linkApartment(
    BigInt(telegramId),
    Number(buildingId),
    Number(entranceNumber),
    Number(apartmentNumber),
  );
  res.json(serialize(user));
}

export async function throwTrash(req: Request, res: Response) {
  const result = await accessService.throwTrash(BigInt(req.params.telegramId));
  res.json(result);
}

export async function history(req: Request, res: Response) {
  const events = await accessService.getUserHistory(BigInt(req.params.telegramId));
  res.json(events);
}

// Справочник домов для выбора при привязке квартиры
export async function buildings(_req: Request, res: Response) {
  const data = await prisma.building.findMany({
    include: { entrances: { orderBy: { number: 'asc' } } },
    orderBy: { id: 'asc' },
  });
  res.json(data);
}
