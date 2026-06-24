import 'dotenv/config';
import { Telegraf, Markup } from 'telegraf';
import axios from 'axios';
import { botApi } from './api';
import { mainMenu } from './keyboards';

const token = process.env.BOT_TOKEN;
if (!token) {
  console.error('BOT_TOKEN не задан');
  process.exit(1);
}

const bot = new Telegraf(token);

// Простое состояние мастера привязки квартиры (in-memory)
type LinkState = { step: 'building' | 'entrance' | 'apartment'; buildingId?: number; entranceNumber?: number };
const linkStates = new Map<number, LinkState>();

function errText(e: unknown): string {
  if (axios.isAxiosError(e)) {
    return e.response?.data?.error ?? e.message;
  }
  return (e as Error).message;
}

/* ---------- /start и регистрация ---------- */
bot.start(async (ctx) => {
  try {
    await botApi.register({
      telegramId: ctx.from.id,
      username: ctx.from.username,
      firstName: ctx.from.first_name,
      lastName: ctx.from.last_name,
    });
    await ctx.reply(
      `Здравствуйте, ${ctx.from.first_name}! 👋\n\n` +
        'Это бот контейнерной площадки вашего ЖК.\n' +
        'Чтобы открывать ограждение, привяжите свою квартиру.',
      mainMenu,
    );
  } catch (e) {
    await ctx.reply(`Ошибка регистрации: ${errText(e)}`);
  }
});

bot.help((ctx) =>
  ctx.reply(
    'Доступные действия:\n' +
      '🗑 Выбросить мусор — открыть ограждение\n' +
      '👤 Профиль — ваши данные\n' +
      '📜 История — последние открытия\n' +
      '🏠 Привязать квартиру',
    mainMenu,
  ),
);

/* ---------- Профиль ---------- */
bot.hears('👤 Профиль', async (ctx) => {
  try {
    const p = await botApi.profile(ctx.from.id);
    const addr = p.apartment
      ? `${p.apartment.entrance.building.name}, подъезд ${p.apartment.entrance.number}, кв. ${p.apartment.number}`
      : 'не привязана';
    await ctx.reply(
      `👤 Ваш профиль\n\n` +
        `Имя: ${p.firstName ?? '—'}\n` +
        `Квартира: ${addr}\n` +
        `Всего открытий: ${p._count.accessEvents}`,
      mainMenu,
    );
  } catch (e) {
    await ctx.reply(`Ошибка: ${errText(e)}`);
  }
});

/* ---------- История ---------- */
bot.hears('📜 История', async (ctx) => {
  try {
    const events = await botApi.history(ctx.from.id);
    if (events.length === 0) {
      await ctx.reply('История пуста.', mainMenu);
      return;
    }
    const lines = events
      .slice(0, 15)
      .map((e) => {
        const d = new Date(e.createdAt).toLocaleString('ru-RU');
        const icon = e.status === 'SUCCESS' ? '✅' : '❌';
        return `${icon} ${d}`;
      })
      .join('\n');
    await ctx.reply(`📜 Последние открытия:\n\n${lines}`, mainMenu);
  } catch (e) {
    await ctx.reply(`Ошибка: ${errText(e)}`);
  }
});

/* ---------- Выбросить мусор ---------- */
bot.hears('🗑 Выбросить мусор', async (ctx) => {
  try {
    const res = await botApi.throwTrash(ctx.from.id);
    await ctx.reply(res.success ? `✅ ${res.message}` : `⚠️ ${res.message}`, mainMenu);
  } catch (e) {
    await ctx.reply(`⚠️ ${errText(e)}`, mainMenu);
  }
});

/* ---------- Мастер привязки квартиры ---------- */
bot.hears('🏠 Привязать квартиру', async (ctx) => {
  try {
    const buildings = await botApi.buildings();
    if (buildings.length === 0) {
      await ctx.reply('Дома ещё не добавлены администратором.', mainMenu);
      return;
    }
    linkStates.set(ctx.from.id, { step: 'building' });
    await ctx.reply(
      'Выберите дом:',
      Markup.inlineKeyboard(
        buildings.map((b) => [Markup.button.callback(b.name, `bld:${b.id}`)]),
      ),
    );
  } catch (e) {
    await ctx.reply(`Ошибка: ${errText(e)}`);
  }
});

// Выбор дома -> выбор подъезда
bot.action(/^bld:(\d+)$/, async (ctx) => {
  const buildingId = Number(ctx.match[1]);
  const buildings = await botApi.buildings();
  const building = buildings.find((b) => b.id === buildingId);
  if (!building) {
    await ctx.answerCbQuery('Дом не найден');
    return;
  }
  linkStates.set(ctx.from!.id, { step: 'entrance', buildingId });
  await ctx.editMessageText(
    `${building.name}. Выберите подъезд:`,
    Markup.inlineKeyboard(
      building.entrances.map((e) => Markup.button.callback(`Подъезд ${e.number}`, `ent:${e.number}`)),
      { columns: 3 },
    ),
  );
  await ctx.answerCbQuery();
});

// Выбор подъезда -> ввод номера квартиры
bot.action(/^ent:(\d+)$/, async (ctx) => {
  const entranceNumber = Number(ctx.match[1]);
  const state = linkStates.get(ctx.from!.id);
  if (!state?.buildingId) {
    await ctx.answerCbQuery('Начните заново');
    return;
  }
  linkStates.set(ctx.from!.id, { ...state, step: 'apartment', entranceNumber });
  await ctx.editMessageText(`Подъезд ${entranceNumber}. Введите номер квартиры сообщением:`);
  await ctx.answerCbQuery();
});

/* ---------- Текстовый ввод (номер квартиры в мастере) ---------- */
bot.on('text', async (ctx) => {
  const state = linkStates.get(ctx.from.id);
  if (!state || state.step !== 'apartment') return; // не в мастере — игнор

  const apartmentNumber = parseInt(ctx.message.text.trim(), 10);
  if (Number.isNaN(apartmentNumber)) {
    await ctx.reply('Введите номер квартиры числом.');
    return;
  }
  try {
    await botApi.link(ctx.from.id, {
      buildingId: state.buildingId!,
      entranceNumber: state.entranceNumber!,
      apartmentNumber,
    });
    linkStates.delete(ctx.from.id);
    await ctx.reply('✅ Квартира успешно привязана!', mainMenu);
  } catch (e) {
    await ctx.reply(`⚠️ ${errText(e)}. Попробуйте другой номер или начните заново.`);
  }
});

bot.launch().then(() => console.log('🤖 Telegram-бот запущен'));

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
