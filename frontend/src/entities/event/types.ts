export interface AccessEvent {
  id: number;
  status: 'SUCCESS' | 'FAILED';
  deviceId: string;
  message?: string;
  createdAt: string;
  user?: {
    firstName?: string;
    username?: string;
    telegramId: string;
    apartment?: {
      number: number;
      entrance: { number: number; building: { name: string } };
    } | null;
  } | null;
}

export interface AuditLog {
  id: number;
  actor: string;
  action: string;
  details?: string;
  createdAt: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
