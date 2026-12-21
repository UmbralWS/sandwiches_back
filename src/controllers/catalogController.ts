import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import {
  BoardConfig,
  Cut,
  Flavor,
  FlavorCategory,
  PackPrice,
  QuantityTier,
  Size,
  SizePack,
  StoreSettings,
} from '../models';
import { AppError } from '../middlewares/errorHandler';
import { calculateOrderQuote } from '../services/pricingService';
import { env } from '../config/env';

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
    const baseUrl = env.backendUrl
      ? env.backendUrl.replace(/\/+$/, '')
      : env.serveFrontend && env.nodeEnv === 'production'
        ? ''
        : `${req.protocol}://${req.get('host')}`;
    const imageUrl = `${baseUrl}/uploads/${req.file.filename}`;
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
      Size.findAll({
        where: { active: true },
        order: [
          ['sortOrder', 'ASC'],
          ['id', 'ASC'],
        ],
      }),
      Cut.findAll({
        where: { active: true },
        order: [
          ['sortOrder', 'ASC'],
          ['id', 'ASC'],
        ],
      }),
      BoardConfig.findAll({
        where: { active: true },
        order: [['id', 'ASC']],
      }),
      SizePack.findAll({
        where: { active: true },
        order: [['unitsCount', 'ASC']],
      }),
      PackPrice.findAll({
        where: { active: true },
        order: [['price', 'ASC']],
      }),
      FlavorCategory.findAll({
        where: { active: true },
        order: [
          ['sortOrder', 'ASC'],
          ['id', 'ASC'],
        ],
      }),
      Flavor.findAll({
        where: { active: true },
        order: [
          ['sortOrder', 'ASC'],
          ['id', 'ASC'],
        ],
      }),
      QuantityTier.findAll({
        where: { active: true },
        order: [['minUnits', 'ASC']],
      }),
      StoreSettings.findOne(),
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
      Size.findAll({
        order: [
          ['sortOrder', 'ASC'],
          ['id', 'ASC'],
        ],
      }),
      Cut.findAll({
        order: [
          ['sortOrder', 'ASC'],
          ['id', 'ASC'],
        ],
      }),
      BoardConfig.findAll({
        include: [
          { model: Size, as: 'size', attributes: ['id', 'name'] },
          { model: Cut, as: 'cut', attributes: ['id', 'name'] },
        ],
        order: [['id', 'ASC']],
      }),
      SizePack.findAll({
        include: [{ model: Size, as: 'size', attributes: ['id', 'name'] }],
        order: [
          ['sizeId', 'ASC'],
          ['unitsCount', 'ASC'],
        ],
      }),
      PackPrice.findAll({
        include: [
          { model: FlavorCategory, as: 'category', attributes: ['id', 'name'] },
        ],
        order: [['price', 'ASC']],
      }),
      FlavorCategory.findAll({
        order: [
          ['sortOrder', 'ASC'],
          ['id', 'ASC'],
        ],
      }),
      Flavor.findAll({
        include: [
          { model: FlavorCategory, as: 'category', attributes: ['id', 'name'] },
        ],
        order: [
          ['sortOrder', 'ASC'],
          ['id', 'ASC'],
        ],
      }),
      QuantityTier.findAll({
        include: [{ model: Size, as: 'size', attributes: ['id', 'name'] }],
        order: [['minUnits', 'ASC']],
      }),
      StoreSettings.findOne(),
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
      const created = await Size.create(data);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },
  updateSize: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await Size.findByPk(Number(req.params.id));
      if (!item) throw new AppError('Tamaño no encontrado.', 404);
      const data = sizeSchema.partial().parse(req.body);
      await item.update(data);
      res.json(item);
    } catch (err) {
      next(err);
    }
  },
  deleteSize: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await Size.findByPk(Number(req.params.id));
      if (!item) throw new AppError('Tamaño no encontrado.', 404);
      await item.destroy();
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  // Cuts
  createCut: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = cutSchema.parse(req.body);
      const created = await Cut.create(data);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },
  updateCut: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await Cut.findByPk(Number(req.params.id));
      if (!item) throw new AppError('Corte no encontrado.', 404);
      const data = cutSchema.partial().parse(req.body);
      await item.update(data);
      res.json(item);
    } catch (err) {
      next(err);
    }
  },
  deleteCut: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await Cut.findByPk(Number(req.params.id));
      if (!item) throw new AppError('Corte no encontrado.', 404);
      await item.destroy();
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  // Board Configs
  createBoardConfig: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = boardConfigSchema.parse(req.body);
      const existing = await BoardConfig.findOne({
        where: { sizeId: data.sizeId, cutId: data.cutId },
      });
      if (existing) {
        throw new AppError(
          'Ya existe una configuración de plancha para ese tamaño y corte.',
          409
        );
      }
      const created = await BoardConfig.create(data);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },
  updateBoardConfig: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await BoardConfig.findByPk(Number(req.params.id));
      if (!item) {
        throw new AppError('Configuración de plancha no encontrada.', 404);
      }
      const data = boardConfigSchema.partial().parse(req.body);
      await item.update(data);
      res.json(item);
    } catch (err) {
      next(err);
    }
  },
  deleteBoardConfig: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await BoardConfig.findByPk(Number(req.params.id));
      if (!item) {
        throw new AppError('Configuración de plancha no encontrada.', 404);
      }
      await item.destroy();
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  // Size Packs
  createSizePack: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = sizePackSchema.parse(req.body);
      const created = await SizePack.create(data);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },
  updateSizePack: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await SizePack.findByPk(Number(req.params.id));
      if (!item) throw new AppError('Cantidad de venta no encontrada.', 404);
      const data = sizePackSchema.partial().parse(req.body);
      await item.update(data);
      res.json(item);
    } catch (err) {
      next(err);
    }
  },
  deleteSizePack: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await SizePack.findByPk(Number(req.params.id));
      if (!item) throw new AppError('Cantidad de venta no encontrada.', 404);
      await item.destroy();
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  // Pack Prices (exact menu price per pack + category)
  upsertPackPrice: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = packPriceSchema.parse(req.body);
      const [item, created] = await PackPrice.findOrCreate({
        where: { sizePackId: data.sizePackId, categoryId: data.categoryId },
        defaults: {
          sizePackId: data.sizePackId,
          categoryId: data.categoryId,
          price: data.price,
          active: data.active ?? true,
        },
      });
      if (!created) {
        await item.update({
          price: data.price,
          active: data.active ?? item.active,
        });
      }
      res.status(created ? 201 : 200).json(item);
    } catch (err) {
      next(err);
    }
  },
  deletePackPrice: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await PackPrice.findByPk(Number(req.params.id));
      if (!item) throw new AppError('Precio no encontrado.', 404);
      await item.destroy();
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
      const created = await FlavorCategory.create(data);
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
      const item = await FlavorCategory.findByPk(Number(req.params.id));
      if (!item) throw new AppError('Categoría no encontrada.', 404);
      const data = flavorCategorySchema.partial().parse(req.body);
      await item.update(data);
      res.json(item);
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
      const item = await FlavorCategory.findByPk(Number(req.params.id));
      if (!item) throw new AppError('Categoría no encontrada.', 404);
      await item.destroy();
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  // Flavors
  createFlavor: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = flavorSchema.parse(req.body);
      const created = await Flavor.create(data);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },
  updateFlavor: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await Flavor.findByPk(Number(req.params.id));
      if (!item) throw new AppError('Sabor no encontrado.', 404);
      const data = flavorSchema.partial().parse(req.body);
      await item.update(data);
      res.json(item);
    } catch (err) {
      next(err);
    }
  },
  deleteFlavor: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await Flavor.findByPk(Number(req.params.id));
      if (!item) throw new AppError('Sabor no encontrado.', 404);
      await item.destroy();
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
      const created = await QuantityTier.create(data);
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
      const item = await QuantityTier.findByPk(Number(req.params.id));
      if (!item) throw new AppError('Escala de cantidad no encontrada.', 404);
      const data = quantityTierSchema.partial().parse(req.body);
      await item.update(data);
      res.json(item);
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
      const item = await QuantityTier.findByPk(Number(req.params.id));
      if (!item) throw new AppError('Escala de cantidad no encontrada.', 404);
      await item.destroy();
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  // Store Settings
  updateSettings: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = settingsSchema.partial().parse(req.body);
      let settings = await StoreSettings.findOne();
      if (!settings) {
        settings = await StoreSettings.create({
          storeName: data.storeName ?? 'Sándwiches de Miga',
          whatsappNumber: data.whatsappNumber ?? '',
          depositPercent: data.depositPercent ?? 50,
          allowDeposit: data.allowDeposit ?? true,
          allowFullPayment: data.allowFullPayment ?? true,
          pickupAddress: data.pickupAddress ?? '',
          openingHours: data.openingHours ?? '',
        });
      } else {
        await settings.update(data);
      }
      res.json(settings);
    } catch (err) {
      next(err);
    }
  },
};
