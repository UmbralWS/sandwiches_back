import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { prisma } from '../config/prisma';

export async function ensureInitialData(): Promise<void> {
  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: env.admin.email },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.admin.password, 10);
    await prisma.adminUser.create({
      data: {
        name: env.admin.name,
        email: env.admin.email,
        passwordHash,
      },
    });
  }

  const existingSettings = await prisma.storeSettings.findFirst();
  if (!existingSettings) {
    await prisma.storeSettings.create({
      data: {
        storeName: 'Sándwiches de Miga',
        whatsappNumber: '',
        depositPercent: 50,
        allowDeposit: true,
        allowFullPayment: true,
        pickupAddress: '',
        openingHours: '',
      },
    });
  }
}
