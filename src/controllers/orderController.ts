import { NextFunction, Request, Response } from 'express';
import { OrderStatus, PaymentStatus, Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { AppError } from '../middlewares/errorHandler';
import { calculateOrderQuote } from '../services/pricingService';
import {
  createCheckoutPreference,
  fetchPaymentDetails,
} from '../services/mercadoPagoService';
import { notifyAdminsNewOrder } from '../services/pushService';

const createOrderSchema = z
  .object({
    customerName: z.string().trim().min(2, 'Ingresá tu nombre completo.'),
    customerPhone: z.string().trim().min(6, 'Ingresá un teléfono de contacto.'),
    customerEmail: z
      .string()
      .trim()
      .email('Ingresá un correo válido.')
      .nullable()
      .optional()
      .or(z.literal('')),
    deliveryType: z.enum(['pickup', 'delivery']),
    deliveryAddress: z.string().trim().nullable().optional(),
    scheduledFor: z
      .string()
      .trim()
      .min(1, 'Indicá fecha y hora de retiro o envío.'),
    basePreference: z.enum(['jamon', 'queso']).nullable().optional(),
    notes: z.string().trim().nullable().optional(),
    sizeId: z.number().int().positive(),
    packId: z.number().int().positive(),
    categoryId: z.number().int().positive(),
    paymentMode: z.enum(['deposit', 'full']),
    items: z
      .array(
        z.object({
          flavorId: z.number().int().positive(),
          boardsCount: z.number().int().min(1),
        })
      )
      .optional(),
  })
  .refine(
    (data) =>
      data.deliveryType === 'pickup' ||
      (data.deliveryAddress && data.deliveryAddress.trim().length >= 4),
    {
      message: 'Ingresá la dirección de entrega.',
      path: ['deliveryAddress'],
    }
  );

function generateOrderCode(): string {
  const random = Math.floor(1000 + Math.random() * 9000);
  const suffix = Date.now().toString().slice(-3);
  return `SM-${suffix}${random}`;
}

export async function createOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = createOrderSchema.parse(req.body);
    const settings = await prisma.storeSettings.findFirst();

    if (data.paymentMode === 'deposit' && settings && !settings.allowDeposit) {
      throw new AppError('El pago con seña no está habilitado.');
    }
    if (data.paymentMode === 'full' && settings && !settings.allowFullPayment) {
      throw new AppError('El pago total no está habilitado.');
    }

    const quote = await calculateOrderQuote({
      sizeId: data.sizeId,
      packId: data.packId,
      categoryId: data.categoryId,
      items: data.items,
      paymentMode: data.paymentMode,
    });

    const orderCode = generateOrderCode();

    const createdOrder = await prisma.order.create({
      data: {
        orderCode,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail || null,
        deliveryType: data.deliveryType,
        deliveryAddress:
          data.deliveryType === 'delivery'
            ? data.deliveryAddress ?? null
            : null,
        scheduledFor: data.scheduledFor,
        basePreference: data.basePreference ?? null,
        notes: data.notes ?? null,
        sizeId: quote.sizeId,
        sizeNameSnapshot: quote.sizeName,
        cutId: null,
        cutNameSnapshot: null,
        unitsPerBoardSnapshot: quote.unitsPerBoard,
        totalBoards: quote.totalBoards,
        totalUnits: quote.totalUnits,
        subtotal: quote.subtotal,
        discountAmount: quote.discountAmount,
        totalAmount: quote.totalAmount,
        paymentMode: data.paymentMode,
        amountToPay: quote.amountToPay,
        paidAmount: 0,
        paymentStatus: 'pending',
        orderStatus: 'pending',
        items: {
          create: quote.items.map((item) => ({
            flavorId: item.flavorId,
            flavorNameSnapshot: item.flavorName,
            boardsCount: item.boardsCount,
            unitsCount: item.unitsCount,
            boardPriceSnapshot: item.boardPrice,
            lineTotal: item.lineTotal,
          })),
        },
      },
      include: { items: true },
    });

    const mpTitle = `${settings?.storeName ?? 'Sándwiches de Miga'} - Pedido ${orderCode} (${
      data.paymentMode === 'deposit' ? 'Seña' : 'Pago total'
    })`;

    const mpResult = await createCheckoutPreference({
      orderCode,
      title: mpTitle,
      amountToPay: quote.amountToPay,
      customerName: data.customerName,
      customerEmail: data.customerEmail || null,
    });

    const finalOrder =
      mpResult.preferenceId || mpResult.initPoint
        ? await prisma.order.update({
            where: { id: createdOrder.id },
            data: {
              mpPreferenceId: mpResult.preferenceId,
              mpInitPoint: mpResult.initPoint,
            },
            include: { items: true },
          })
        : createdOrder;

    notifyAdminsNewOrder(finalOrder).catch((err) => {
      console.error('Error al enviar notificación push de pedido:', err);
    });

    res.status(201).json({
      order: finalOrder,
      mercadoPagoConfigured: mpResult.configured,
      initPoint: mpResult.initPoint,
    });
  } catch (err) {
    next(err);
  }
}

async function syncOrderWithPaymentId(orderId: number, paymentId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) return null;

  const payment = await fetchPaymentDetails(paymentId);
  if (!payment || payment.external_reference !== order.orderCode) {
    return order;
  }

  if (payment.status === 'approved') {
    const paidNow = Number(payment.transaction_amount ?? order.amountToPay);
    const totalPaid = Math.max(Number(order.paidAmount), paidNow);
    const isFull =
      totalPaid >= Number(order.totalAmount) || order.paymentMode === 'full';

    return prisma.order.update({
      where: { id: order.id },
      data: {
        mpPaymentId: String(payment.id ?? paymentId),
        paidAmount: totalPaid,
        paymentStatus: isFull ? 'paid' : 'deposit_paid',
      },
      include: { items: true },
    });
  }

  if (payment.status === 'rejected' || payment.status === 'cancelled') {
    if (order.paymentStatus === 'pending') {
      return prisma.order.update({
        where: { id: order.id },
        data: {
          mpPaymentId: String(payment.id ?? paymentId),
          paymentStatus: 'rejected',
        },
        include: { items: true },
      });
    }
  }

  return order;
}

export async function getPublicOrderByCode(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const code = String(req.params.code);
    let order = await prisma.order.findUnique({
      where: { orderCode: code },
      include: { items: true },
    });

    if (!order) {
      throw new AppError('No encontramos un pedido con ese código.', 404);
    }

    const paymentId =
      (req.query.payment_id as string) || (req.query.collection_id as string);

    if (paymentId && order.paymentStatus === 'pending') {
      const synced = await syncOrderWithPaymentId(order.id, String(paymentId));
      if (synced) {
        order = synced;
      }
    }

    res.json(order);
  } catch (err) {
    next(err);
  }
}

export async function mercadoPagoWebhook(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const topic =
      (req.query.topic as string) ||
      (req.query.type as string) ||
      (req.body?.type as string);
    const paymentId =
      (req.query['data.id'] as string) ||
      (req.query.id as string) ||
      (req.body?.data?.id as string);

    if (topic !== 'payment' || !paymentId) {
      res.status(200).json({ received: true });
      return;
    }

    const payment = await fetchPaymentDetails(String(paymentId));
    if (!payment || !payment.external_reference) {
      res.status(200).json({ received: true });
      return;
    }

    const order = await prisma.order.findUnique({
      where: { orderCode: payment.external_reference },
    });

    if (!order) {
      res.status(200).json({ received: true });
      return;
    }

    await syncOrderWithPaymentId(order.id, String(paymentId));

    res.status(200).json({ received: true });
  } catch (err) {
    next(err);
  }
}

export async function listAdminOrders(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { orderStatus, paymentStatus, search } = req.query;
    const where: Prisma.OrderWhereInput = {};

    if (orderStatus && typeof orderStatus === 'string' && orderStatus !== 'all') {
      where.orderStatus = orderStatus as OrderStatus;
    }
    if (
      paymentStatus &&
      typeof paymentStatus === 'string' &&
      paymentStatus !== 'all'
    ) {
      where.paymentStatus = paymentStatus as PaymentStatus;
    }
    if (search && typeof search === 'string' && search.trim()) {
      const term = search.trim();
      where.OR = [
        { orderCode: { contains: term, mode: 'insensitive' } },
        { customerName: { contains: term, mode: 'insensitive' } },
        { customerPhone: { contains: term, mode: 'insensitive' } },
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });

    res.json(orders);
  } catch (err) {
    next(err);
  }
}

const updateOrderStatusSchema = z.object({
  orderStatus: z.enum([
    'pending',
    'preparing',
    'ready',
    'delivered',
    'cancelled',
  ]),
});

export async function updateAdminOrderStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) throw new AppError('Pedido no encontrado.', 404);

    const { orderStatus } = updateOrderStatusSchema.parse(req.body);
    const updated = await prisma.order.update({
      where: { id },
      data: { orderStatus },
      include: { items: true },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

const updatePaymentStatusSchema = z.object({
  paymentStatus: z.enum(['pending', 'deposit_paid', 'paid', 'rejected']),
  paidAmount: z.number().nonnegative().optional(),
});

export async function updateAdminPaymentStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) throw new AppError('Pedido no encontrado.', 404);

    const data = updatePaymentStatusSchema.parse(req.body);
    let paidAmount =
      data.paidAmount !== undefined ? data.paidAmount : Number(order.paidAmount);

    if (data.paymentStatus === 'paid' && data.paidAmount === undefined) {
      paidAmount = Number(order.totalAmount);
    } else if (
      data.paymentStatus === 'deposit_paid' &&
      data.paidAmount === undefined
    ) {
      paidAmount = Number(order.amountToPay);
    } else if (data.paymentStatus === 'pending') {
      paidAmount = 0;
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        paymentStatus: data.paymentStatus,
        paidAmount,
      },
      include: { items: true },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function getProductionSummary(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const includePending = req.query.includePending !== 'false';
    const statuses: OrderStatus[] = includePending
      ? ['pending', 'preparing', 'ready']
      : ['preparing'];

    const orders = await prisma.order.findMany({
      where: { orderStatus: { in: statuses } },
      include: { items: true },
      orderBy: { scheduledFor: 'asc' },
    });

    interface ProductionRow {
      key: string;
      flavorName: string;
      sizeName: string;
      totalBoards: number;
      totalUnits: number;
      ordersCount: number;
    }

    const summaryMap = new Map<string, ProductionRow>();

    for (const order of orders) {
      for (const item of order.items) {
        const key = `${order.sizeNameSnapshot}__${item.flavorNameSnapshot}`;
        const existing = summaryMap.get(key);
        if (existing) {
          existing.totalBoards += item.boardsCount;
          existing.totalUnits += item.unitsCount;
          existing.ordersCount += 1;
        } else {
          summaryMap.set(key, {
            key,
            flavorName: item.flavorNameSnapshot,
            sizeName: order.sizeNameSnapshot,
            totalBoards: item.boardsCount,
            totalUnits: item.unitsCount,
            ordersCount: 1,
          });
        }
      }
    }

    res.json({
      activeOrdersCount: orders.length,
      rows: Array.from(summaryMap.values()).sort(
        (a, b) => b.totalBoards - a.totalBoards
      ),
    });
  } catch (err) {
    next(err);
  }
}

export async function getSalesMetrics(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orders = await prisma.order.findMany({
      where: { orderStatus: { not: 'cancelled' } },
    });

    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    let todaySales = 0;
    let monthSales = 0;
    let totalCollected = 0;
    let pendingBalance = 0;
    const totalOrders = orders.length;
    let pendingOrders = 0;

    for (const order of orders) {
      const total = Number(order.totalAmount);
      const paid = Number(order.paidAmount);
      const created = new Date(order.createdAt);

      if (created >= startOfToday) {
        todaySales += total;
      }
      if (created >= startOfMonth) {
        monthSales += total;
      }
      totalCollected += paid;
      pendingBalance += Math.max(0, total - paid);
      if (order.orderStatus === 'pending' || order.orderStatus === 'preparing') {
        pendingOrders += 1;
      }
    }

    res.json({
      todaySales,
      monthSales,
      totalCollected,
      pendingBalance,
      totalOrders,
      pendingOrders,
    });
  } catch (err) {
    next(err);
  }
}
