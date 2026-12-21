import webpush from 'web-push';
import { Order, PushSubscription, StoreSettings } from '../models';

async function getOrCreateVapidKeys(): Promise<{
  publicKey: string;
  privateKey: string;
}> {
  let settings = await StoreSettings.findOne();
  if (!settings) {
    settings = await StoreSettings.create({
      storeName: 'Sándwiches Victoria',
      whatsappNumber: '',
      depositPercent: 50,
      allowDeposit: true,
      allowFullPayment: true,
      pickupAddress: '',
      openingHours: '',
    });
  }

  if (!settings.vapidPublicKey || !settings.vapidPrivateKey) {
    const keys = webpush.generateVAPIDKeys();
    await settings.update({
      vapidPublicKey: keys.publicKey,
      vapidPrivateKey: keys.privateKey,
    });
    return { publicKey: keys.publicKey, privateKey: keys.privateKey };
  }

  return {
    publicKey: settings.vapidPublicKey,
    privateKey: settings.vapidPrivateKey,
  };
}

export async function getPublicVapidKey(): Promise<string> {
  const { publicKey } = await getOrCreateVapidKeys();
  return publicKey;
}

async function sendToSubscriptions(
  subscriptions: PushSubscription[],
  payload: Record<string, unknown>
): Promise<void> {
  if (subscriptions.length === 0) return;

  const { publicKey, privateKey } = await getOrCreateVapidKeys();
  webpush.setVapidDetails('mailto:admin@sandwiches.local', publicKey, privateKey);

  const body = JSON.stringify(payload);

  await Promise.all(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.p256dh,
              auth: sub.auth,
            },
          },
          body
        );
      } catch (err: unknown) {
        const statusCode = (err as { statusCode?: number })?.statusCode;
        if (statusCode === 404 || statusCode === 410) {
          await sub.destroy();
        } else {
          console.error('Error enviando notificación push:', err);
        }
      }
    })
  );
}

export async function notifyAdminsNewOrder(order: Order): Promise<void> {
  const subscriptions = await PushSubscription.findAll();
  const formattedTotal = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(Number(order.totalAmount));

  await sendToSubscriptions(subscriptions, {
    title: `Nuevo pedido ${order.orderCode}`,
    body: `${order.customerName} · ${order.sizeNameSnapshot} (${order.totalUnits} u.) · ${formattedTotal}`,
    url: '/admin/pedidos',
  });
}

export async function sendTestNotificationToAdmin(
  adminUserId: number
): Promise<number> {
  const subscriptions = await PushSubscription.findAll({
    where: { adminUserId },
  });
  await sendToSubscriptions(subscriptions, {
    title: 'Notificaciones activas',
    body: 'Vas a recibir un aviso acá cada vez que entre un nuevo pedido.',
    url: '/admin/pedidos',
  });
  return subscriptions.length;
}
