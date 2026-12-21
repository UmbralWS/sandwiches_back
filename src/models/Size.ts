import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface SizeAttributes {
  id: number;
  name: string;
  description: string | null;
  unitsPerBoard: number;
  basePricePerBoard: number;
  imageUrl: string | null;
  sortOrder: number;
  active: boolean;
}

type SizeCreationAttributes = Optional<
  SizeAttributes,
  | 'id'
  | 'description'
  | 'unitsPerBoard'
  | 'basePricePerBoard'
  | 'imageUrl'
  | 'sortOrder'
  | 'active'
>;

export class Size
  extends Model<SizeAttributes, SizeCreationAttributes>
  implements SizeAttributes
{
  declare id: number;
  declare name: string;
  declare description: string | null;
  declare unitsPerBoard: number;
  declare basePricePerBoard: number;
  declare imageUrl: string | null;
  declare sortOrder: number;
  declare active: boolean;
}

Size.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    unitsPerBoard: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    basePricePerBoard: {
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
    tableName: 'sizes',
    timestamps: true,
  }
);
