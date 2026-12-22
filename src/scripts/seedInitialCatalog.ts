import { prisma } from '../config/prisma';
import { ensureInitialData } from '../utils/seedAdmin';

async function findOrCreateSize(data: {
  name: string;
  description: string;
  unitsPerBoard: number;
  basePricePerBoard: number;
  sortOrder: number;
}) {
  const existing = await prisma.size.findFirst({ where: { name: data.name } });
  if (existing) {
    return prisma.size.update({
      where: { id: existing.id },
      data: {
        description: data.description,
        unitsPerBoard: data.unitsPerBoard,
      },
    });
  }
  return prisma.size.create({
    data: {
      ...data,
      active: true,
    },
  });
}

async function findOrCreateCategory(data: {
  name: string;
  description: string;
  allowsFlavorSelection: boolean;
  sortOrder: number;
}) {
  const existing = await prisma.flavorCategory.findFirst({
    where: { name: data.name },
  });
  if (existing) {
    return prisma.flavorCategory.update({
      where: { id: existing.id },
      data: {
        allowsFlavorSelection: data.allowsFlavorSelection,
        sortOrder: data.sortOrder,
      },
    });
  }
  return prisma.flavorCategory.create({
    data: {
      ...data,
      active: true,
    },
  });
}

async function seedCatalog(): Promise<void> {
  await prisma.$connect();
  await ensureInitialData();

  const settings = await prisma.storeSettings.findFirst();
  if (settings) {
    await prisma.storeSettings.update({
      where: { id: settings.id },
      data: {
        storeName: 'Sándwiches Victoria',
        depositPercent: 50,
        allowDeposit: true,
        allowFullPayment: true,
      },
    });
  }

  const mediano = await findOrCreateSize({
    name: 'Medianos',
    description: 'Clásicos medianos (8 sándwiches por plancha)',
    unitsPerBoard: 8,
    basePricePerBoard: 7333,
    sortOrder: 1,
  });

  const grande = await findOrCreateSize({
    name: 'Grandes',
    description: 'Clásicos grandes (6 sándwiches por plancha)',
    unitsPerBoard: 6,
    basePricePerBoard: 10000,
    sortOrder: 2,
  });

  const catJyQ = await findOrCreateCategory({
    name: 'Jamón y queso',
    description: 'Clásico de jamón y queso',
    allowsFlavorSelection: false,
    sortOrder: 1,
  });

  const catSurtidos = await findOrCreateCategory({
    name: 'Gustos Surtidos',
    description: 'Surtido clásico armado por el local',
    allowsFlavorSelection: false,
    sortOrder: 2,
  });

  const catElegidos = await findOrCreateCategory({
    name: 'Gustos Elegidos',
    description: 'Elegís tus sabores por plancha (base de jamón o queso)',
    allowsFlavorSelection: true,
    sortOrder: 3,
  });

  const surtidos = [
    'Jamón y Queso',
    'Jamón y Huevo',
    'Jamón y Tomate',
    'Jamón y Lechuga',
  ];
  for (let i = 0; i < surtidos.length; i++) {
    const existing = await prisma.flavor.findFirst({
      where: { name: surtidos[i] },
    });
    if (!existing) {
      await prisma.flavor.create({
        data: {
          name: surtidos[i],
          description: 'Incluido en surtido clásico',
          categoryId: catSurtidos.id,
          extraPricePerBoard: 0,
          sortOrder: i + 1,
          active: true,
        },
      });
    }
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
    const existing = await prisma.flavor.findFirst({
      where: { name: elegidos[i] },
    });
    if (!existing) {
      await prisma.flavor.create({
        data: {
          name: elegidos[i],
          description: 'Base de jamón o queso',
          categoryId: catElegidos.id,
          extraPricePerBoard: 0,
          sortOrder: i + 1,
          active: true,
        },
      });
    }
  }

  const menuRows = [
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
    let pack = await prisma.sizePack.findFirst({
      where: { sizeId: row.sizeId, unitsCount: row.unitsCount },
    });
    if (!pack) {
      pack = await prisma.sizePack.create({
        data: {
          sizeId: row.sizeId,
          label: row.label,
          unitsCount: row.unitsCount,
          discountPercent: 0,
          active: true,
        },
      });
    }

    for (const p of row.prices) {
      await prisma.packPrice.upsert({
        where: {
          sizePackId_categoryId: {
            sizePackId: pack.id,
            categoryId: p.categoryId,
          },
        },
        create: {
          sizePackId: pack.id,
          categoryId: p.categoryId,
          price: p.price,
          active: true,
        },
        update: {
          price: p.price,
          active: true,
        },
      });
    }
  }

  console.log('Carta completa de Sándwiches Victoria cargada en PostgreSQL con Prisma.');
  await prisma.$disconnect();
}

seedCatalog().catch(async (err) => {
  console.error('Error en la carga inicial:', err);
  await prisma.$disconnect();
  process.exit(1);
});
