import { NextFunction, Response } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest } from '../middlewares/authAdmin';
import { AppError } from '../middlewares/errorHandler';
import { PushSubscription } from '../models';
import {
  getPublicVapidKey,
  sendTestNotificationToAdmin,
} from '../services/pushService';

const subscriptionSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
});

export async function getVapidKey(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const publicKey = await getPublicVapidKey();
    res.json({ publicKey });
  } catch (err) {
    next(err);
  }
}

export async function subscribePush(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.admin) throw new AppError('Sesión no iniciada.', 401);
    const data = subscriptionSchema.parse(req.body);

    const [sub, created] = await PushSubscription.findOrCreate({
      where: { endpoint: data.endpoint },
      defaults: {
        adminUserId: req.admin.sub,
        endpoint: data.endpoint,
        p256dh: data.keys.p256dh,
        auth: data.keys.auth,
      },
    });

    if (!created) {
      await sub.update({
        adminUserId: req.admin.sub,
        p256dh: data.keys.p256dh,
        auth: data.keys.auth,
      });
    }

    res.status(201).json({ subscribed: true });
  } catch (err) {
    next(err);
  }
}

export async function unsubscribePush(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const endpoint = req.body?.endpoint;
    if (typeof endpoint === 'string' && endpoint) {
      await PushSubscription.destroy({ where: { endpoint } });
    }
    res.json({ subscribed: false });
  } catch (err) {
    next(err);
  }
}

export async function testPush(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.admin) throw new AppError('Sesión no iniciada.', 401);
    const count = await sendTestNotificationToAdmin(req.admin.sub);
    res.json({ sentTo: count });
  } catch (err) {
    next(err);
  }
}
