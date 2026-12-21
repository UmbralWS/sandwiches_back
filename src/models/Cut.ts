import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface CutAttributes {
  id: number;
  name: string;
  description: string | null;
  sortOrder: number;
  active: boolean;
}

type CutCreationAttributes = Optional<
  CutAttributes,
  'id' | 'description' | 'sortOrder' | 'active'
>;

export class Cut
  extends Model<CutAttributes, CutCreationAttributes>
  implements CutAttributes
{
  declare id: number;
  declare name: string;
  declare description: string | null;
  declare sortOrder: number;
  declare active: boolean;
}

Cut.init(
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
    tableName: 'cuts',
    timestamps: true,
  }
);
