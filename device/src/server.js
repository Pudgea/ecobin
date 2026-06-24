/**
 * Симулятор устройства управления доступом контейнерной площадки.
 * Имитирует ESP32, который по команде открывает ограждение на N секунд.
 * Тот же HTTP-контракт (POST /api/gate/open) реализует и прошивка ESP32.
 */
const express = require('express');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5000;
const DEVICE_ID = process.env.DEVICE_ID || 'gate-01';

// Состояние ограждения
let gate = {
  deviceId: DEVICE_ID,
  isOpen: false,
  lastOpenedAt: null,
  totalOpens: 0,
};

let closeTimer = null;

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', device: gate.deviceId });
});

app.get('/api/gate/status', (_req, res) => {
  res.json(gate);
});

// Открыть ограждение на N секунд
app.post('/api/gate/open', (req, res) => {
  const seconds = Math.min(30, Math.max(1, Number(req.body?.seconds) || 5));

  gate.isOpen = true;
  gate.lastOpenedAt = new Date().toISOString();
  gate.totalOpens += 1;

  console.log(`[${gate.deviceId}] 🟢 Ограждение ОТКРЫТО на ${seconds} сек.`);

  if (closeTimer) clearTimeout(closeTimer);
  closeTimer = setTimeout(() => {
    gate.isOpen = false;
    console.log(`[${gate.deviceId}] 🔴 Ограждение ЗАКРЫТО`);
  }, seconds * 1000);

  res.json({
    ok: true,
    deviceId: gate.deviceId,
    seconds,
    message: `Ограждение открыто на ${seconds} сек.`,
  });
});

app.listen(PORT, () => {
  console.log(`🔌 Симулятор устройства "${DEVICE_ID}" запущен на порту ${PORT}`);
});
