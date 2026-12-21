import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface FlavorCategoryAttributes {
  id: number;
  name: string;
  description: string | null;
  allowsFlavorSelection: boolean;
  sortOrder: number;
  active: boolean;
}

type FlavorCategoryCreationAttributes = Optional<
  FlavorCategoryAttributes,
  'id' | 'description' | 'allowsFlavorSelection' | 'sortOrder' | 'active'
>;

export class FlavorCategory
  extends Model<FlavorCategoryAttributes, FlavorCategoryCreationAttributes>
  implements FlavorCategoryAttributes
{
  declare id: number;
  declare name: string;
  declare description: string | null;
  declare allowsFlavorSelection: boolean;
  declare sortOrder: number;
  declare active: boolean;
}

FlavorCategory.init(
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
    allowsFlavorSelection: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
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
    tableName: 'flavor_categories',
    timestamps: true,
  }
);
