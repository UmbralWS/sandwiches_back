import app from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { ensureInitialData } from './utils/seedAdmin';

async function start(): Promise<void> {
  try {
    await prisma.$connect();
    await ensureInitialData();

    app.listen(env.port, () => {
      console.log(`API lista en http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Error al iniciar la API:', err);
    process.exit(1);
  }
}

start();
