import { AdminUser } from './AdminUser';
import { Size } from './Size';
import { Cut } from './Cut';
import { BoardConfig } from './BoardConfig';
import { FlavorCategory } from './FlavorCategory';
import { Flavor } from './Flavor';
import { QuantityTier } from './QuantityTier';
import { SizePack } from './SizePack';
import { PackPrice } from './PackPrice';
import { PushSubscription } from './PushSubscription';
import { StoreSettings } from './StoreSettings';
import { Order } from './Order';
import { OrderItem } from './OrderItem';

// Associations
Size.hasMany(BoardConfig, { foreignKey: 'sizeId', as: 'boardConfigs' });
BoardConfig.belongsTo(Size, { foreignKey: 'sizeId', as: 'size' });

Cut.hasMany(BoardConfig, { foreignKey: 'cutId', as: 'boardConfigs' });
BoardConfig.belongsTo(Cut, { foreignKey: 'cutId', as: 'cut' });

FlavorCategory.hasMany(Flavor, { foreignKey: 'categoryId', as: 'flavors' });
Flavor.belongsTo(FlavorCategory, { foreignKey: 'categoryId', as: 'category' });

Size.hasMany(QuantityTier, { foreignKey: 'sizeId', as: 'quantityTiers' });
QuantityTier.belongsTo(Size, { foreignKey: 'sizeId', as: 'size' });

Size.hasMany(SizePack, { foreignKey: 'sizeId', as: 'packs' });
SizePack.belongsTo(Size, { foreignKey: 'sizeId', as: 'size' });

SizePack.hasMany(PackPrice, {
  foreignKey: 'sizePackId',
  as: 'packPrices',
  onDelete: 'CASCADE',
});
PackPrice.belongsTo(SizePack, { foreignKey: 'sizePackId', as: 'sizePack' });

FlavorCategory.hasMany(PackPrice, {
  foreignKey: 'categoryId',
  as: 'packPrices',
  onDelete: 'CASCADE',
});
PackPrice.belongsTo(FlavorCategory, {
  foreignKey: 'categoryId',
  as: 'category',
});

Order.hasMany(OrderItem, {
  foreignKey: 'orderId',
  as: 'items',
  onDelete: 'CASCADE',
});
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

Flavor.hasMany(OrderItem, { foreignKey: 'flavorId', as: 'orderItems' });
OrderItem.belongsTo(Flavor, { foreignKey: 'flavorId', as: 'flavor' });

export {
  AdminUser,
  Size,
  Cut,
  BoardConfig,
  FlavorCategory,
  Flavor,
  QuantityTier,
  SizePack,
  PackPrice,
  PushSubscription,
  StoreSettings,
  Order,
  OrderItem,
};
