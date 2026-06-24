export interface User {
  id: number;
  telegramId: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  isActive: boolean;
  apartmentId?: number | null;
  apartment?: {
    number: number;
    entrance: { number: number; building: { name: string } };
  } | null;
  createdAt: string;
}
