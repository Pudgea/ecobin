import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // --- Администратор ---
  const email = process.env.ADMIN_EMAIL ?? 'admin@example.com';
  const password = process.env.ADMIN_PASSWORD ?? 'admin123';
  const hash = await bcrypt.hash(password, 10);
  await prisma.admin.upsert({
    where: { email },
    update: {},
    create: { email, password: hash, name: 'Администратор' },
  });
  console.log(`Админ: ${email} / ${password}`);

  // --- Дома, подъезды, квартиры ---
  if ((await prisma.building.count()) === 0) {
    for (let b = 1; b <= 2; b++) {
      const building = await prisma.building.create({
        data: { name: `Дом №${b}`, address: `ул. Чистая, д. ${b}` },
      });
      for (let e = 1; e <= 3; e++) {
        const entrance = await prisma.entrance.create({
          data: { buildingId: building.id, number: e },
        });
        for (let a = 1; a <= 20; a++) {
          await prisma.apartment.create({
            data: {
              entranceId: entrance.id,
              number: (e - 1) * 100 + a,
              floor: Math.ceil(a / 4),
            },
          });
        }
      }
    }
    console.log('Созданы дома, подъезды и квартиры');
  }

  // --- Демо-пользователи и события ---
  if ((await prisma.user.count()) === 0) {
    const apartments = await prisma.apartment.findMany({ take: 15 });
    for (let i = 0; i < apartments.length; i++) {
      const user = await prisma.user.create({
        data: {
          telegramId: BigInt(100000 + i),
          username: `resident${i + 1}`,
          firstName: `Житель${i + 1}`,
          apartmentId: apartments[i].id,
        },
      });
      // случайные события за последние 30 дней
      const events = Math.floor(Math.random() * 25) + 1;
      for (let k = 0; k < events; k++) {
        const daysAgo = Math.floor(Math.random() * 30);
        const hour = Math.floor(Math.random() * 24);
        const date = new Date();
        date.setDate(date.getDate() - daysAgo);
        date.setHours(hour, Math.floor(Math.random() * 60), 0, 0);
        await prisma.accessEvent.create({
          data: {
            userId: user.id,
            status: 'SUCCESS',
            deviceId: 'gate-01',
            message: 'Ограждение открыто',
            createdAt: date,
          },
        });
      }
    }
    console.log('Созданы демо-пользователи и события доступа');
  }

  // --- Настройки ---
  await prisma.setting.upsert({
    where: { key: 'gate_open_seconds' },
    update: {},
    create: { key: 'gate_open_seconds', value: '5' },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
