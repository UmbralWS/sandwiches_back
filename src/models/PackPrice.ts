import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface PackPriceAttributes {
  id: number;
  sizePackId: number;
  categoryId: number;
  price: number;
  active: boolean;
}

type PackPriceCreationAttributes = Optional<
  PackPriceAttributes,
  'id' | 'active'
>;

export class PackPrice
  extends Model<PackPriceAttributes, PackPriceCreationAttributes>
  implements PackPriceAttributes
{
  declare id: number;
  declare sizePackId: number;
  declare categoryId: number;
  declare price: number;
  declare active: boolean;
}

PackPrice.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    sizePackId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'pack_prices',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['sizePackId', 'categoryId'],
      },
    ],
  }
);
