import { env } from '../config/env';

export interface DeviceResult {
  ok: boolean;
  message: string;
}

// Отправка команды устройству управления доступом (ESP32 или симулятор).
// Устройство открывает ограждение контейнерной площадки на N секунд.
export async function openGate(): Promise<DeviceResult> {
  const url = `${env.deviceUrl}/api/gate/open`;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId: env.deviceId, seconds: env.gateOpenSeconds }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) {
      return { ok: false, message: `Устройство ответило статусом ${res.status}` };
    }
    const data = (await res.json()) as { message?: string };
    return { ok: true, message: data.message ?? 'Ограждение открыто' };
  } catch (e) {
    return { ok: false, message: `Нет связи с устройством: ${(e as Error).message}` };
  }
}
