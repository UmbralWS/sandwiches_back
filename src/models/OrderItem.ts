import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface OrderItemAttributes {
  id: number;
  orderId: number;
  flavorId: number | null;
  flavorNameSnapshot: string;
  boardsCount: number;
  unitsCount: number;
  boardPriceSnapshot: number;
  lineTotal: number;
}

type OrderItemCreationAttributes = Optional<OrderItemAttributes, 'id'>;

export class OrderItem
  extends Model<OrderItemAttributes, OrderItemCreationAttributes>
  implements OrderItemAttributes
{
  declare id: number;
  declare orderId: number;
  declare flavorId: number | null;
  declare flavorNameSnapshot: string;
  declare boardsCount: number;
  declare unitsCount: number;
  declare boardPriceSnapshot: number;
  declare lineTotal: number;
}

OrderItem.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    orderId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    flavorId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    flavorNameSnapshot: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    boardsCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    unitsCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    boardPriceSnapshot: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    lineTotal: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'order_items',
    timestamps: true,
  }
);
