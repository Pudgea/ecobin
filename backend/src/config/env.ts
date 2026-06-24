import dotenv from 'dotenv';

dotenv.config();

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Не задана обязательная переменная окружения: ${name}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.PORT ?? '4000', 10),
  databaseUrl: required('DATABASE_URL'),
  jwt: {
    secret: required('JWT_SECRET', 'dev-secret-change-me'),
    expiresIn: process.env.JWT_EXPIRES_IN ?? '12h',
  },
  // Секрет для аутентификации запросов от бота к backend
  botApiKey: required('BOT_API_KEY', 'dev-bot-key-change-me'),
  // URL модуля управления устройством (ESP32 или симулятор)
  deviceUrl: process.env.DEVICE_URL ?? 'http://device:5000',
  deviceId: process.env.DEVICE_ID ?? 'gate-01',
  // На сколько секунд открывается ограждение
  gateOpenSeconds: parseInt(process.env.GATE_OPEN_SECONDS ?? '5', 10),
};
