import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface QuantityTierAttributes {
  id: number;
  name: string;
  sizeId: number | null;
  minUnits: number;
  discountPercent: number;
  active: boolean;
}

type QuantityTierCreationAttributes = Optional<
  QuantityTierAttributes,
  'id' | 'sizeId' | 'active'
>;

export class QuantityTier
  extends Model<QuantityTierAttributes, QuantityTierCreationAttributes>
  implements QuantityTierAttributes
{
  declare id: number;
  declare name: string;
  declare sizeId: number | null;
  declare minUnits: number;
  declare discountPercent: number;
  declare active: boolean;
}

QuantityTier.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    sizeId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    minUnits: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    discountPercent: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
    },
    active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'quantity_tiers',
    timestamps: true,
  }
);
