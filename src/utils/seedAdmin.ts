import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { AdminUser, StoreSettings } from '../models';

export async function ensureInitialData(): Promise<void> {
  const existingAdmin = await AdminUser.findOne({
    where: { email: env.admin.email },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.admin.password, 10);
    await AdminUser.create({
      name: env.admin.name,
      email: env.admin.email,
      passwordHash,
    });
  }

  const existingSettings = await StoreSettings.findOne();
  if (!existingSettings) {
    await StoreSettings.create({
      storeName: 'Sándwiches de Miga',
      whatsappNumber: '',
      depositPercent: 50,
      allowDeposit: true,
      allowFullPayment: true,
      pickupAddress: '',
      openingHours: '',
    });
  }
}
