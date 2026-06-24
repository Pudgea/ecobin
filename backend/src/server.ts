import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';

async function main() {
  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`🚀 Backend запущен на порту ${env.port}`);
    console.log(`📚 Swagger: http://localhost:${env.port}/api/docs`);
  });

  const shutdown = async () => {
    console.log('Остановка сервера...');
    server.close();
    await prisma.$disconnect();
    process.exit(0);
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
