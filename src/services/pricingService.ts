import { Op } from 'sequelize';
import {
  Flavor,
  FlavorCategory,
  PackPrice,
  Size,
  SizePack,
  StoreSettings,
} from '../models';
import { AppError } from '../middlewares/errorHandler';

export interface QuoteItemInput {
  flavorId: number;
  boardsCount: number;
}

export interface QuoteInput {
  sizeId: number;
  packId: number;
  categoryId: number;
  items?: QuoteItemInput[];
  paymentMode?: 'deposit' | 'full';
}

export interface QuotedItem {
  flavorId: number | null;
  flavorName: string;
  boardsCount: number;
  unitsCount: number;
  boardPrice: number;
  lineTotal: number;
}

export interface QuoteResult {
  sizeId: number;
  sizeName: string;
  packId: number;
  packLabel: string;
  categoryId: number;
  categoryName: string;
  allowsFlavorSelection: boolean;
  unitsPerBoard: number;
  requiredBoards: number;
  totalBoards: number;
  totalUnits: number;
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  totalAmount: number;
  depositPercent: number;
  depositAmount: number;
  amountToPay: number;
  items: QuotedItem[];
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export async function calculateOrderQuote(
  input: QuoteInput
): Promise<QuoteResult> {
  const [size, pack, category, packPrice, settings] = await Promise.all([
    Size.findOne({ where: { id: input.sizeId, active: true } }),
    SizePack.findOne({
      where: { id: input.packId, sizeId: input.sizeId, active: true },
    }),
    FlavorCategory.findOne({
      where: { id: input.categoryId, active: true },
    }),
    PackPrice.findOne({
      where: {
        sizePackId: input.packId,
        categoryId: input.categoryId,
        active: true,
      },
    }),
    StoreSettings.findOne(),
  ]);

  if (!size) {
    throw new AppError('El tamaño seleccionado no está disponible.', 404);
  }
  if (!pack) {
    throw new AppError(
      'La cantidad seleccionada no está habilitada para este tamaño.',
      400
    );
  }
  if (!category) {
    throw new AppError('La variedad seleccionada no está disponible.', 404);
  }
  if (!packPrice) {
    throw new AppError(
      'Esta variedad todavía no tiene un precio cargado para esa cantidad.',
      400
    );
  }

  const unitsPerBoard = size.unitsPerBoard;
  if (unitsPerBoard < 1 || pack.unitsCount % unitsPerBoard !== 0) {
    throw new AppError(
      'La cantidad del pack no coincide con un número entero de planchas.',
      400
    );
  }

  const requiredBoards = pack.unitsCount / unitsPerBoard;
  const totalAmount = roundMoney(Number(packPrice.price));
  const boardPrice = roundMoney(totalAmount / requiredBoards);
  const quotedItems: QuotedItem[] = [];

  if (!category.allowsFlavorSelection) {
    quotedItems.push({
      flavorId: null,
      flavorName: category.name,
      boardsCount: requiredBoards,
      unitsCount: pack.unitsCount,
      boardPrice,
      lineTotal: totalAmount,
    });
  } else {
    const items = input.items ?? [];
    if (items.length === 0) {
      throw new AppError(
        `Elegí tus gustos hasta completar ${requiredBoards} planchas.`
      );
    }

    const mergedMap = new Map<number, number>();
    let totalBoards = 0;
    for (const item of items) {
      if (!Number.isInteger(item.boardsCount) || item.boardsCount < 1) {
        throw new AppError(
          'La cantidad mínima por sabor es de 1 plancha entera.'
        );
      }
      mergedMap.set(
        item.flavorId,
        (mergedMap.get(item.flavorId) ?? 0) + item.boardsCount
      );
      totalBoards += item.boardsCount;
    }

    if (totalBoards !== requiredBoards) {
      throw new AppError(
        `Para ${pack.label} debés elegir exactamente ${requiredBoards} planchas (llevás ${totalBoards}).`,
        400
      );
    }

    const flavorIds = Array.from(mergedMap.keys());
    const flavors = await Flavor.findAll({
      where: { id: { [Op.in]: flavorIds }, active: true },
    });

    if (flavors.length !== flavorIds.length) {
      throw new AppError(
        'Uno o más sabores seleccionados no están disponibles.'
      );
    }

    const flavorById = new Map(flavors.map((f) => [f.id, f]));
    let accumulated = 0;
    const entries = Array.from(mergedMap.entries());

    entries.forEach(([flavorId, boardsCount], idx) => {
      const flavor = flavorById.get(flavorId)!;
      const unitsCount = boardsCount * unitsPerBoard;
      const isLast = idx === entries.length - 1;
      const lineTotal = isLast
        ? roundMoney(totalAmount - accumulated)
        : roundMoney(boardPrice * boardsCount);
      accumulated = roundMoney(accumulated + lineTotal);

      quotedItems.push({
        flavorId,
        flavorName: flavor.name,
        boardsCount,
        unitsCount,
        boardPrice,
        lineTotal,
      });
    });
  }

  const depositPercent = settings ? Number(settings.depositPercent) : 50;
  const depositAmount = roundMoney((totalAmount * depositPercent) / 100);
  const paymentMode = input.paymentMode ?? 'full';
  const amountToPay = paymentMode === 'deposit' ? depositAmount : totalAmount;

  return {
    sizeId: size.id,
    sizeName: size.name,
    packId: pack.id,
    packLabel: pack.label,
    categoryId: category.id,
    categoryName: category.name,
    allowsFlavorSelection: category.allowsFlavorSelection,
    unitsPerBoard,
    requiredBoards,
    totalBoards: requiredBoards,
    totalUnits: pack.unitsCount,
    subtotal: totalAmount,
    discountPercent: 0,
    discountAmount: 0,
    totalAmount,
    depositPercent,
    depositAmount,
    amountToPay,
    items: quotedItems,
  };
}
