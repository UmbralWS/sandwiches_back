import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface FlavorAttributes {
  id: number;
  name: string;
  description: string | null;
  categoryId: number | null;
  extraPricePerBoard: number;
  imageUrl: string | null;
  sortOrder: number;
  active: boolean;
}

type FlavorCreationAttributes = Optional<
  FlavorAttributes,
  | 'id'
  | 'description'
  | 'categoryId'
  | 'extraPricePerBoard'
  | 'imageUrl'
  | 'sortOrder'
  | 'active'
>;

export class Flavor
  extends Model<FlavorAttributes, FlavorCreationAttributes>
  implements FlavorAttributes
{
  declare id: number;
  declare name: string;
  declare description: string | null;
  declare categoryId: number | null;
  declare extraPricePerBoard: number;
  declare imageUrl: string | null;
  declare sortOrder: number;
  declare active: boolean;
}

Flavor.init(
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
    description: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    extraPricePerBoard: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    imageUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    sortOrder: {
      type: DataTypes.INTEGER,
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
    tableName: 'flavors',
    timestamps: true,
  }
);
