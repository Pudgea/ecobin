import { prisma } from '../config/prisma';
import { ApiError } from '../utils/ApiError';
import { audit } from '../utils/audit';

interface RegisterInput {
  telegramId: bigint;
  username?: string;
  firstName?: string;
  lastName?: string;
}

// Регистрация пользователя через бота (идемпотентно)
export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({
    where: { telegramId: input.telegramId },
    include: { apartment: true },
  });
  if (existing) return existing;

  const user = await prisma.user.create({
    data: {
      telegramId: input.telegramId,
      username: input.username,
      firstName: input.firstName,
      lastName: input.lastName,
    },
    include: { apartment: true },
  });
  await audit(`user:${input.telegramId}`, 'REGISTER', 'Регистрация в боте');
  return user;
}

// Привязка пользователя к квартире по дом/подъезд/квартира
export async function linkApartment(
  telegramId: bigint,
  buildingId: number,
  entranceNumber: number,
  apartmentNumber: number,
) {
  const user = await prisma.user.findUnique({ where: { telegramId } });
  if (!user) throw ApiError.notFound('Пользователь не зарегистрирован');

  const entrance = await prisma.entrance.findFirst({
    where: { buildingId, number: entranceNumber },
  });
  if (!entrance) throw ApiError.notFound('Подъезд не найден');

  const apartment = await prisma.apartment.findFirst({
    where: { entranceId: entrance.id, number: apartmentNumber },
  });
  if (!apartment) throw ApiError.notFound('Квартира не найдена');

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { apartmentId: apartment.id },
    include: { apartment: { include: { entrance: { include: { building: true } } } } },
  });
  await audit(`user:${telegramId}`, 'LINK_APARTMENT', `apartment:${apartment.id}`);
  return updated;
}

export async function getProfile(telegramId: bigint) {
  const user = await prisma.user.findUnique({
    where: { telegramId },
    include: {
      apartment: { include: { entrance: { include: { building: true } } } },
      _count: { select: { accessEvents: true } },
    },
  });
  if (!user) throw ApiError.notFound('Пользователь не зарегистрирован');
  return user;
}
