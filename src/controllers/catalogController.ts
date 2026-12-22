import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { AppError } from '../middlewares/errorHandler';
import { calculateOrderQuote } from '../services/pricingService';
import { uploadImageBuffer } from '../services/cloudinaryService';

const quoteSchema = z.object({
  sizeId: z.number().int().positive(),
  packId: z.number().int().positive(),
  categoryId: z.number().int().positive(),
  paymentMode: z.enum(['deposit', 'full']).optional(),
  items: z
    .array(
      z.object({
        flavorId: z.number().int().positive(),
        boardsCount: z.number().int().min(1),
      })
    )
    .optional(),
});

export async function uploadProductImage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.file) {
      throw new AppError('Seleccioná una imagen para subir.');
    }
    const imageUrl = await uploadImageBuffer(req.file.buffer);
    res.status(201).json({ imageUrl });
  } catch (err) {
    next(err);
  }
}

export async function getPublicCatalog(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [
      sizes,
      cuts,
      boardConfigs,
      sizePacks,
      packPrices,
      flavorCategories,
      flavors,
      quantityTiers,
      settings,
    ] = await Promise.all([
      prisma.size.findMany({
        where: { active: true },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      prisma.cut.findMany({
        where: { active: true },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      prisma.boardConfig.findMany({
        where: { active: true },
        orderBy: { id: 'asc' },
      }),
      prisma.sizePack.findMany({
        where: { active: true },
        orderBy: { unitsCount: 'asc' },
      }),
      prisma.packPrice.findMany({
        where: { active: true },
        orderBy: { price: 'asc' },
      }),
      prisma.flavorCategory.findMany({
        where: { active: true },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      prisma.flavor.findMany({
        where: { active: true },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      prisma.quantityTier.findMany({
        where: { active: true },
        orderBy: { minUnits: 'asc' },
      }),
      prisma.storeSettings.findFirst(),
    ]);

    res.json({
      sizes,
      cuts,
      boardConfigs,
      sizePacks,
      packPrices,
      flavorCategories,
      flavors,
      quantityTiers,
      settings: settings
        ? {
            storeName: settings.storeName,
            whatsappNumber: settings.whatsappNumber,
            depositPercent: Number(settings.depositPercent),
            allowDeposit: settings.allowDeposit,
            allowFullPayment: settings.allowFullPayment,
            pickupAddress: settings.pickupAddress,
            openingHours: settings.openingHours,
          }
        : null,
    });
  } catch (err) {
    next(err);
  }
}

export async function quoteOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = quoteSchema.parse(req.body);
    const quote = await calculateOrderQuote(parsed);
    res.json(quote);
  } catch (err) {
    next(err);
  }
}

export async function getAdminCatalog(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [
      sizes,
      cuts,
      boardConfigs,
      sizePacks,
      packPrices,
      flavorCategories,
      flavors,
      quantityTiers,
      settings,
    ] = await Promise.all([
      prisma.size.findMany({
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      prisma.cut.findMany({
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      prisma.boardConfig.findMany({
        include: {
          size: { select: { id: true, name: true } },
          cut: { select: { id: true, name: true } },
        },
        orderBy: { id: 'asc' },
      }),
      prisma.sizePack.findMany({
        include: { size: { select: { id: true, name: true } } },
        orderBy: [{ sizeId: 'asc' }, { unitsCount: 'asc' }],
      }),
      prisma.packPrice.findMany({
        include: { category: { select: { id: true, name: true } } },
        orderBy: { price: 'asc' },
      }),
      prisma.flavorCategory.findMany({
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      prisma.flavor.findMany({
        include: { category: { select: { id: true, name: true } } },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      prisma.quantityTier.findMany({
        include: { size: { select: { id: true, name: true } } },
        orderBy: { minUnits: 'asc' },
      }),
      prisma.storeSettings.findFirst(),
    ]);

    res.json({
      sizes,
      cuts,
      boardConfigs,
      sizePacks,
      packPrices,
      flavorCategories,
      flavors,
      quantityTiers,
      settings,
    });
  } catch (err) {
    next(err);
  }
}

const sizeSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio.'),
  description: z.string().trim().nullable().optional(),
  unitsPerBoard: z.number().int().min(1).optional(),
  basePricePerBoard: z.number().nonnegative().optional(),
  imageUrl: z.string().trim().nullable().optional(),
  sortOrder: z.number().int().optional(),
  active: z.boolean().optional(),
});

const cutSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio.'),
  description: z.string().trim().nullable().optional(),
  sortOrder: z.number().int().optional(),
  active: z.boolean().optional(),
});

const boardConfigSchema = z.object({
  sizeId: z.number().int().positive(),
  cutId: z.number().int().positive(),
  unitsPerBoard: z
    .number()
    .int()
    .min(1, 'Debe rendir al menos 1 unidad por plancha.'),
  pricePerBoardOverride: z.number().nonnegative().nullable().optional(),
  active: z.boolean().optional(),
});

const sizePackSchema = z.object({
  sizeId: z.number().int().positive(),
  label: z.string().trim().min(1, 'El nombre de la cantidad es obligatorio.'),
  unitsCount: z.number().int().min(1),
  discountPercent: z.number().min(0).max(100).optional(),
  active: z.boolean().optional(),
});

const packPriceSchema = z.object({
  sizePackId: z.number().int().positive(),
  categoryId: z.number().int().positive(),
  price: z.number().nonnegative(),
  active: z.boolean().optional(),
});

const flavorCategorySchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio.'),
  description: z.string().trim().nullable().optional(),
  allowsFlavorSelection: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  active: z.boolean().optional(),
});

const flavorSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio.'),
  description: z.string().trim().nullable().optional(),
  categoryId: z.number().int().positive().nullable().optional(),
  extraPricePerBoard: z.number().min(0).optional(),
  imageUrl: z.string().trim().nullable().optional(),
  sortOrder: z.number().int().optional(),
  active: z.boolean().optional(),
});

const quantityTierSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio.'),
  sizeId: z.number().int().positive().nullable().optional(),
  minUnits: z.number().int().min(1),
  discountPercent: z.number().min(0).max(100),
  active: z.boolean().optional(),
});

const settingsSchema = z.object({
  storeName: z.string().trim().min(1),
  whatsappNumber: z.string().trim(),
  depositPercent: z.number().min(1).max(100),
  allowDeposit: z.boolean(),
  allowFullPayment: z.boolean(),
  pickupAddress: z.string().trim(),
  openingHours: z.string().trim(),
});

export const adminCatalogHandlers = {
  // Sizes
  createSize: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = sizeSchema.parse(req.body);
      const created = await prisma.size.create({ data });
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },
  updateSize: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      const existing = await prisma.size.findUnique({ where: { id } });
      if (!existing) throw new AppError('Tamaño no encontrado.', 404);
      const data = sizeSchema.partial().parse(req.body);
      const updated = await prisma.size.update({ where: { id }, data });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },
  deleteSize: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      const existing = await prisma.size.findUnique({ where: { id } });
      if (!existing) throw new AppError('Tamaño no encontrado.', 404);
      await prisma.size.delete({ where: { id } });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  // Cuts
  createCut: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = cutSchema.parse(req.body);
      const created = await prisma.cut.create({ data });
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },
  updateCut: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      const existing = await prisma.cut.findUnique({ where: { id } });
      if (!existing) throw new AppError('Corte no encontrado.', 404);
      const data = cutSchema.partial().parse(req.body);
      const updated = await prisma.cut.update({ where: { id }, data });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },
  deleteCut: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      const existing = await prisma.cut.findUnique({ where: { id } });
      if (!existing) throw new AppError('Corte no encontrado.', 404);
      await prisma.cut.delete({ where: { id } });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  // Board Configs
  createBoardConfig: async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const data = boardConfigSchema.parse(req.body);
      const existing = await prisma.boardConfig.findUnique({
        where: { sizeId_cutId: { sizeId: data.sizeId, cutId: data.cutId } },
      });
      if (existing) {
        throw new AppError(
          'Ya existe una configuración de plancha para ese tamaño y corte.',
          409
        );
      }
      const created = await prisma.boardConfig.create({ data });
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },
  updateBoardConfig: async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const id = Number(req.params.id);
      const existing = await prisma.boardConfig.findUnique({ where: { id } });
      if (!existing) {
        throw new AppError('Configuración de plancha no encontrada.', 404);
      }
      const data = boardConfigSchema.partial().parse(req.body);
      const updated = await prisma.boardConfig.update({ where: { id }, data });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },
  deleteBoardConfig: async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const id = Number(req.params.id);
      const existing = await prisma.boardConfig.findUnique({ where: { id } });
      if (!existing) {
        throw new AppError('Configuración de plancha no encontrada.', 404);
      }
      await prisma.boardConfig.delete({ where: { id } });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  // Size Packs
  createSizePack: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = sizePackSchema.parse(req.body);
      const created = await prisma.sizePack.create({ data });
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },
  updateSizePack: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      const existing = await prisma.sizePack.findUnique({ where: { id } });
      if (!existing) throw new AppError('Cantidad de venta no encontrada.', 404);
      const data = sizePackSchema.partial().parse(req.body);
      const updated = await prisma.sizePack.update({ where: { id }, data });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },
  deleteSizePack: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      const existing = await prisma.sizePack.findUnique({ where: { id } });
      if (!existing) throw new AppError('Cantidad de venta no encontrada.', 404);
      await prisma.sizePack.delete({ where: { id } });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  // Pack Prices
  upsertPackPrice: async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const data = packPriceSchema.parse(req.body);
      const item = await prisma.packPrice.upsert({
        where: {
          sizePackId_categoryId: {
            sizePackId: data.sizePackId,
            categoryId: data.categoryId,
          },
        },
        create: {
          sizePackId: data.sizePackId,
          categoryId: data.categoryId,
          price: data.price,
          active: data.active ?? true,
        },
        update: {
          price: data.price,
          active: data.active ?? true,
        },
      });
      res.status(200).json(item);
    } catch (err) {
      next(err);
    }
  },
  deletePackPrice: async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const id = Number(req.params.id);
      const existing = await prisma.packPrice.findUnique({ where: { id } });
      if (!existing) throw new AppError('Precio no encontrado.', 404);
      await prisma.packPrice.delete({ where: { id } });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  // Flavor Categories
  createFlavorCategory: async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const data = flavorCategorySchema.parse(req.body);
      const created = await prisma.flavorCategory.create({ data });
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },
  updateFlavorCategory: async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const id = Number(req.params.id);
      const existing = await prisma.flavorCategory.findUnique({
        where: { id },
      });
      if (!existing) throw new AppError('Categoría no encontrada.', 404);
      const data = flavorCategorySchema.partial().parse(req.body);
      const updated = await prisma.flavorCategory.update({
        where: { id },
        data,
      });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },
  deleteFlavorCategory: async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const id = Number(req.params.id);
      const existing = await prisma.flavorCategory.findUnique({
        where: { id },
      });
      if (!existing) throw new AppError('Categoría no encontrada.', 404);
      await prisma.flavorCategory.delete({ where: { id } });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  // Flavors
  createFlavor: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = flavorSchema.parse(req.body);
      const created = await prisma.flavor.create({ data });
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },
  updateFlavor: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      const existing = await prisma.flavor.findUnique({ where: { id } });
      if (!existing) throw new AppError('Sabor no encontrado.', 404);
      const data = flavorSchema.partial().parse(req.body);
      const updated = await prisma.flavor.update({ where: { id }, data });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },
  deleteFlavor: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      const existing = await prisma.flavor.findUnique({ where: { id } });
      if (!existing) throw new AppError('Sabor no encontrado.', 404);
      await prisma.flavor.delete({ where: { id } });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  // Quantity Tiers
  createQuantityTier: async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const data = quantityTierSchema.parse(req.body);
      const created = await prisma.quantityTier.create({ data });
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },
  updateQuantityTier: async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const id = Number(req.params.id);
      const existing = await prisma.quantityTier.findUnique({ where: { id } });
      if (!existing) {
        throw new AppError('Escala de cantidad no encontrada.', 404);
      }
      const data = quantityTierSchema.partial().parse(req.body);
      const updated = await prisma.quantityTier.update({ where: { id }, data });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },
  deleteQuantityTier: async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const id = Number(req.params.id);
      const existing = await prisma.quantityTier.findUnique({ where: { id } });
      if (!existing) {
        throw new AppError('Escala de cantidad no encontrada.', 404);
      }
      await prisma.quantityTier.delete({ where: { id } });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  // Store Settings
  updateSettings: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = settingsSchema.partial().parse(req.body);
      const existing = await prisma.storeSettings.findFirst();
      if (!existing) {
        const created = await prisma.storeSettings.create({
          data: {
            storeName: data.storeName ?? 'Sándwiches de Miga',
            whatsappNumber: data.whatsappNumber ?? '',
            depositPercent: data.depositPercent ?? 50,
            allowDeposit: data.allowDeposit ?? true,
            allowFullPayment: data.allowFullPayment ?? true,
            pickupAddress: data.pickupAddress ?? '',
            openingHours: data.openingHours ?? '',
          },
        });
        res.json(created);
        return;
      }

      const updated = await prisma.storeSettings.update({
        where: { id: existing.id },
        data,
      });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },
};
