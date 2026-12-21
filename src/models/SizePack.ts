import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface SizePackAttributes {
  id: number;
  sizeId: number;
  label: string;
  unitsCount: number;
  discountPercent: number;
  active: boolean;
}

type SizePackCreationAttributes = Optional<
  SizePackAttributes,
  'id' | 'discountPercent' | 'active'
>;

export class SizePack
  extends Model<SizePackAttributes, SizePackCreationAttributes>
  implements SizePackAttributes
{
  declare id: number;
  declare sizeId: number;
  declare label: string;
  declare unitsCount: number;
  declare discountPercent: number;
  declare active: boolean;
}

SizePack.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    sizeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    label: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    unitsCount: {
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
    tableName: 'size_packs',
    timestamps: true,
  }
);
