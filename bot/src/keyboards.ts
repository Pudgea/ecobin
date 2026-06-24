import { Markup } from 'telegraf';

export const mainMenu = Markup.keyboard([
  ['🗑 Выбросить мусор'],
  ['👤 Профиль', '📜 История'],
  ['🏠 Привязать квартиру'],
]).resize();
