import { sequelize } from '../config/database';
import {
  BoardConfig,
  Cut,
  Flavor,
  FlavorCategory,
  PackPrice,
  Size,
  SizePack,
  StoreSettings,
} from '../models';
import { ensureInitialData } from '../utils/seedAdmin';

async function seedCatalog(): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
  await ensureInitialData();

  const settings = await StoreSettings.findOne();
  if (settings) {
    await settings.update({
      storeName: 'Sándwiches Victoria',
      depositPercent: 50,
      allowDeposit: true,
      allowFullPayment: true,
    });
  }

  // Sizes (unitsPerBoard configured directly on Size)
  const [mediano] = await Size.findOrCreate({
    where: { name: 'Medianos' },
    defaults: {
      name: 'Medianos',
      description: 'Clásicos medianos (8 sándwiches por plancha)',
      unitsPerBoard: 8,
      basePricePerBoard: 7333,
      sortOrder: 1,
      active: true,
    },
  });
  await mediano.update({
    unitsPerBoard: 8,
    description: 'Clásicos medianos (8 sándwiches por plancha)',
  });

  const [grande] = await Size.findOrCreate({
    where: { name: 'Grandes' },
    defaults: {
      name: 'Grandes',
      description: 'Clásicos grandes (6 sándwiches por plancha)',
      unitsPerBoard: 6,
      basePricePerBoard: 10000,
      sortOrder: 2,
      active: true,
    },
  });
  await grande.update({ unitsPerBoard: 6 });

  // Cut
  const [corteClasico] = await Cut.findOrCreate({
    where: { name: 'Corte clásico' },
    defaults: {
      name: 'Corte clásico',
      description: 'Corte tradicional por plancha',
      sortOrder: 1,
      active: true,
    },
  });

  await BoardConfig.findOrCreate({
    where: { sizeId: mediano.id, cutId: corteClasico.id },
    defaults: {
      sizeId: mediano.id,
      cutId: corteClasico.id,
      unitsPerBoard: 8,
      pricePerBoardOverride: null,
      active: true,
    },
  });

  await BoardConfig.findOrCreate({
    where: { sizeId: grande.id, cutId: corteClasico.id },
    defaults: {
      sizeId: grande.id,
      cutId: corteClasico.id,
      unitsPerBoard: 6,
      pricePerBoardOverride: null,
      active: true,
    },
  });

  // 3 Varieties (Categories) matching the menu:
  // 1. Jamón y queso (no flavor selection)
  // 2. Surtidos (no flavor selection)
  // 3. Elegidos (allowsFlavorSelection = true)
  const [catJyQ] = await FlavorCategory.findOrCreate({
    where: { name: 'Jamón y queso' },
    defaults: {
      name: 'Jamón y queso',
      description: 'Clásico de jamón y queso',
      allowsFlavorSelection: false,
      sortOrder: 1,
      active: true,
    },
  });
  await catJyQ.update({ allowsFlavorSelection: false, sortOrder: 1 });

  const [catSurtidos] = await FlavorCategory.findOrCreate({
    where: { name: 'Gustos Surtidos' },
    defaults: {
      name: 'Gustos Surtidos',
      description: 'Surtido clásico armado por el local',
      allowsFlavorSelection: false,
      sortOrder: 2,
      active: true,
    },
  });
  await catSurtidos.update({ allowsFlavorSelection: false, sortOrder: 2 });

  const [catElegidos] = await FlavorCategory.findOrCreate({
    where: { name: 'Gustos Elegidos' },
    defaults: {
      name: 'Gustos Elegidos',
      description: 'Elegís tus sabores por plancha (base de jamón o queso)',
      allowsFlavorSelection: true,
      sortOrder: 3,
      active: true,
    },
  });
  await catElegidos.update({ allowsFlavorSelection: true, sortOrder: 3 });

  // Flavors
  const surtidos = [
    'Jamón y Queso',
    'Jamón y Huevo',
    'Jamón y Tomate',
    'Jamón y Lechuga',
  ];
  for (let i = 0; i < surtidos.length; i++) {
    await Flavor.findOrCreate({
      where: { name: surtidos[i] },
      defaults: {
        name: surtidos[i],
        description: 'Incluido en surtido clásico',
        categoryId: catSurtidos.id,
        extraPricePerBoard: 0,
        sortOrder: i + 1,
        active: true,
      },
    });
  }

  const elegidos = [
    'Jamón y Morrón',
    'Jamón y Aceituna',
    'Jamón y Choclo',
    'Jamón y Roquefort',
    'Queso y Atún',
    'Jamón y Ananá',
    'Jamón Crudo y Queso',
    'Salame y Queso',
  ];
  for (let i = 0; i < elegidos.length; i++) {
    await Flavor.findOrCreate({
      where: { name: elegidos[i] },
      defaults: {
        name: elegidos[i],
        description: 'Base de jamón o queso',
        categoryId: catElegidos.id,
        extraPricePerBoard: 0,
        sortOrder: i + 1,
        active: true,
      },
    });
  }

  // Exact Menu Packs & Prices (Sándwiches Victoria)
  const menuRows = [
    // MEDIANOS
    {
      sizeId: mediano.id,
      unitsCount: 24,
      label: '24 unidades',
      prices: [
        { categoryId: catJyQ.id, price: 22000 },
        { categoryId: catSurtidos.id, price: 26000 },
        { categoryId: catElegidos.id, price: 30000 },
      ],
    },
    {
      sizeId: mediano.id,
      unitsCount: 48,
      label: '48 unidades',
      prices: [
        { categoryId: catJyQ.id, price: 42000 },
        { categoryId: catSurtidos.id, price: 50000 },
        { categoryId: catElegidos.id, price: 58000 },
      ],
    },
    {
      sizeId: mediano.id,
      unitsCount: 96,
      label: '96 unidades',
      prices: [
        { categoryId: catJyQ.id, price: 80000 },
        { categoryId: catSurtidos.id, price: 96000 },
        { categoryId: catElegidos.id, price: 112000 },
      ],
    },
    // GRANDES
    {
      sizeId: grande.id,
      unitsCount: 12,
      label: '12 unidades',
      prices: [
        { categoryId: catJyQ.id, price: 20000 },
        { categoryId: catSurtidos.id, price: 23000 },
        { categoryId: catElegidos.id, price: 25000 },
      ],
    },
    {
      sizeId: grande.id,
      unitsCount: 24,
      label: '24 unidades',
      prices: [
        { categoryId: catJyQ.id, price: 38000 },
        { categoryId: catSurtidos.id, price: 43000 },
        { categoryId: catElegidos.id, price: 48000 },
      ],
    },
    {
      sizeId: grande.id,
      unitsCount: 48,
      label: '48 unidades',
      prices: [
        { categoryId: catJyQ.id, price: 72000 },
        { categoryId: catSurtidos.id, price: 82000 },
        { categoryId: catElegidos.id, price: 92000 },
      ],
    },
    {
      sizeId: grande.id,
      unitsCount: 96,
      label: '96 unidades',
      prices: [
        { categoryId: catJyQ.id, price: 138000 },
        { categoryId: catSurtidos.id, price: 156000 },
        { categoryId: catElegidos.id, price: 176000 },
      ],
    },
  ];

  for (const row of menuRows) {
    const [pack] = await SizePack.findOrCreate({
      where: { sizeId: row.sizeId, unitsCount: row.unitsCount },
      defaults: {
        sizeId: row.sizeId,
        label: row.label,
        unitsCount: row.unitsCount,
        discountPercent: 0,
        active: true,
      },
    });

    for (const p of row.prices) {
      const [pp, created] = await PackPrice.findOrCreate({
        where: { sizePackId: pack.id, categoryId: p.categoryId },
        defaults: {
          sizePackId: pack.id,
          categoryId: p.categoryId,
          price: p.price,
          active: true,
        },
      });
      if (!created) {
        await pp.update({ price: p.price, active: true });
      }
    }
  }

  console.log('Carta completa de Sándwiches Victoria cargada en PostgreSQL.');
  await sequelize.close();
}

seedCatalog().catch((err) => {
  console.error('Error en la carga inicial:', err);
  process.exit(1);
});
