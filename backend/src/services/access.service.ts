import { prisma } from '../config/prisma';
import { ApiError } from '../utils/ApiError';
import { audit } from '../utils/audit';
import { openGate } from './device.service';
import { env } from '../config/env';

// Основной сценарий «Выбросить мусор»:
// 1) находим пользователя, 2) шлём команду устройству,
// 3) фиксируем событие в БД, 4) пишем в журнал.
export async function throwTrash(telegramId: bigint) {
  const user = await prisma.user.findUnique({
    where: { telegramId },
    include: { apartment: { include: { entrance: { include: { building: true } } } } },
  });

  if (!user) throw ApiError.notFound('Пользователь не зарегистрирован');
  if (!user.isActive) throw ApiError.forbidden('Пользователь заблокирован');
  if (!user.apartmentId) throw ApiError.badRequest('Сначала привяжите квартиру');

  const device = await openGate();

  const event = await prisma.accessEvent.create({
    data: {
      userId: user.id,
      status: device.ok ? 'SUCCESS' : 'FAILED',
      deviceId: env.deviceId,
      message: device.message,
    },
  });

  await audit(`user:${user.telegramId}`, 'THROW_TRASH', device.message);

  return {
    success: device.ok,
    message: device.ok
      ? `Ограждение открыто на ${env.gateOpenSeconds} сек.`
      : `Не удалось открыть: ${device.message}`,
    eventId: event.id,
    openedAt: event.createdAt,
  };
}

export async function getUserHistory(telegramId: bigint, limit = 20) {
  const user = await prisma.user.findUnique({ where: { telegramId } });
  if (!user) throw ApiError.notFound('Пользователь не зарегистрирован');

  return prisma.accessEvent.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}
