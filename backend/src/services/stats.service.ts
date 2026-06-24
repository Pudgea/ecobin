import { prisma } from '../config/prisma';

function startOfDay(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

// Dashboard: ключевые показатели
export async function getDashboard() {
  const dayStart = startOfDay();
  const monthStart = new Date();
  monthStart.setDate(monthStart.getDate() - 30);

  const [totalUsers, activeUsers, opensToday, opensMonth, totalBuildings, totalApartments] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.accessEvent.count({ where: { createdAt: { gte: dayStart }, status: 'SUCCESS' } }),
      prisma.accessEvent.count({ where: { createdAt: { gte: monthStart }, status: 'SUCCESS' } }),
      prisma.building.count(),
      prisma.apartment.count(),
    ]);

  return {
    totalUsers,
    activeUsers,
    opensToday,
    opensMonth,
    totalBuildings,
    totalApartments,
  };
}

// Активность по домам
export async function activityByBuilding() {
  const rows = await prisma.$queryRaw<
    { buildingId: number; name: string; count: bigint }[]
  >`
    SELECT b.id AS "buildingId", b.name AS "name", COUNT(ae.id) AS "count"
    FROM "Building" b
    LEFT JOIN "Entrance" e ON e."buildingId" = b.id
    LEFT JOIN "Apartment" a ON a."entranceId" = e.id
    LEFT JOIN "User" u ON u."apartmentId" = a.id
    LEFT JOIN "AccessEvent" ae ON ae."userId" = u.id AND ae.status = 'SUCCESS'
    GROUP BY b.id, b.name
    ORDER BY "count" DESC
  `;
  return rows.map((r) => ({ ...r, count: Number(r.count) }));
}

// Активность по подъездам
export async function activityByEntrance() {
  const rows = await prisma.$queryRaw<
    { entranceId: number; number: number; buildingName: string; count: bigint }[]
  >`
    SELECT e.id AS "entranceId", e.number AS "number", b.name AS "buildingName", COUNT(ae.id) AS "count"
    FROM "Entrance" e
    JOIN "Building" b ON b.id = e."buildingId"
    LEFT JOIN "Apartment" a ON a."entranceId" = e.id
    LEFT JOIN "User" u ON u."apartmentId" = a.id
    LEFT JOIN "AccessEvent" ae ON ae."userId" = u.id AND ae.status = 'SUCCESS'
    GROUP BY e.id, e.number, b.name
    ORDER BY "count" DESC
  `;
  return rows.map((r) => ({ ...r, count: Number(r.count) }));
}

// Активность / самые активные квартиры
export async function activityByApartment(limit = 10) {
  const rows = await prisma.$queryRaw<
    { apartmentId: number; number: number; entranceNumber: number; buildingName: string; count: bigint }[]
  >`
    SELECT a.id AS "apartmentId", a.number AS "number", e.number AS "entranceNumber",
           b.name AS "buildingName", COUNT(ae.id) AS "count"
    FROM "Apartment" a
    JOIN "Entrance" e ON e.id = a."entranceId"
    JOIN "Building" b ON b.id = e."buildingId"
    LEFT JOIN "User" u ON u."apartmentId" = a.id
    LEFT JOIN "AccessEvent" ae ON ae."userId" = u.id AND ae.status = 'SUCCESS'
    GROUP BY a.id, a.number, e.number, b.name
    HAVING COUNT(ae.id) > 0
    ORDER BY "count" DESC
    LIMIT ${limit}
  `;
  return rows.map((r) => ({ ...r, count: Number(r.count) }));
}

// График использования по дням за N дней
export async function usageByDay(days = 30) {
  const since = startOfDay();
  since.setDate(since.getDate() - (days - 1));
  const rows = await prisma.$queryRaw<{ day: Date; count: bigint }[]>`
    SELECT date_trunc('day', "createdAt") AS "day", COUNT(*) AS "count"
    FROM "AccessEvent"
    WHERE status = 'SUCCESS' AND "createdAt" >= ${since}
    GROUP BY 1
    ORDER BY 1 ASC
  `;
  return rows.map((r) => ({
    day: r.day.toISOString().slice(0, 10),
    count: Number(r.count),
  }));
}

// График использования по часам суток (агрегация за всё время)
export async function usageByHour() {
  const rows = await prisma.$queryRaw<{ hour: number; count: bigint }[]>`
    SELECT EXTRACT(HOUR FROM "createdAt")::int AS "hour", COUNT(*) AS "count"
    FROM "AccessEvent"
    WHERE status = 'SUCCESS'
    GROUP BY 1
    ORDER BY 1 ASC
  `;
  const map = new Map(rows.map((r) => [r.hour, Number(r.count)]));
  return Array.from({ length: 24 }, (_, h) => ({ hour: h, count: map.get(h) ?? 0 }));
}

// Простой прогноз загрузки на следующие N дней:
// скользящее среднее по последним 14 дням использования.
export async function forecast(days = 7) {
  const history = await usageByDay(14);
  const counts = history.map((h) => h.count);
  const avg =
    counts.length > 0 ? counts.reduce((a, b) => a + b, 0) / counts.length : 0;
  // лёгкий тренд по линейной аппроксимации последних точек
  const n = counts.length;
  let trend = 0;
  if (n >= 2) {
    trend = (counts[n - 1] - counts[0]) / (n - 1);
  }
  const result: { day: string; predicted: number }[] = [];
  const base = new Date();
  for (let i = 1; i <= days; i++) {
    const d = new Date(base);
    d.setDate(d.getDate() + i);
    const predicted = Math.max(0, Math.round(avg + trend * i));
    result.push({ day: d.toISOString().slice(0, 10), predicted });
  }
  return result;
}
