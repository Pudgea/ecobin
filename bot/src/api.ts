import axios from 'axios';

const api = axios.create({
  baseURL: process.env.BACKEND_URL ?? 'http://localhost:4000',
  headers: { 'x-api-key': process.env.BOT_API_KEY ?? 'dev-bot-key-change-me' },
  timeout: 10000,
});

export interface Profile {
  id: number;
  telegramId: string;
  username?: string;
  firstName?: string;
  apartment?: {
    number: number;
    entrance: { number: number; building: { name: string; address: string } };
  } | null;
  _count: { accessEvents: number };
}

export interface Building {
  id: number;
  name: string;
  address: string;
  entrances: { id: number; number: number }[];
}

export interface AccessEvent {
  id: number;
  status: 'SUCCESS' | 'FAILED';
  message?: string;
  createdAt: string;
}

export const botApi = {
  register: (data: { telegramId: number; username?: string; firstName?: string; lastName?: string }) =>
    api.post('/api/bot/register', data).then((r) => r.data),

  profile: (telegramId: number) =>
    api.get<Profile>(`/api/bot/users/${telegramId}/profile`).then((r) => r.data),

  buildings: () => api.get<Building[]>('/api/bot/buildings').then((r) => r.data),

  link: (telegramId: number, body: { buildingId: number; entranceNumber: number; apartmentNumber: number }) =>
    api.post(`/api/bot/users/${telegramId}/link`, body).then((r) => r.data),

  throwTrash: (telegramId: number) =>
    api
      .post<{ success: boolean; message: string }>(`/api/bot/users/${telegramId}/throw-trash`)
      .then((r) => r.data),

  history: (telegramId: number) =>
    api.get<AccessEvent[]>(`/api/bot/users/${telegramId}/history`).then((r) => r.data),
};
