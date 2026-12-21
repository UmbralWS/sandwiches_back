import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface BoardConfigAttributes {
  id: number;
  sizeId: number;
  cutId: number;
  unitsPerBoard: number;
  pricePerBoardOverride: number | null;
  active: boolean;
}

type BoardConfigCreationAttributes = Optional<
  BoardConfigAttributes,
  'id' | 'pricePerBoardOverride' | 'active'
>;

export class BoardConfig
  extends Model<BoardConfigAttributes, BoardConfigCreationAttributes>
  implements BoardConfigAttributes
{
  declare id: number;
  declare sizeId: number;
  declare cutId: number;
  declare unitsPerBoard: number;
  declare pricePerBoardOverride: number | null;
  declare active: boolean;
}

BoardConfig.init(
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
    cutId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    unitsPerBoard: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    pricePerBoardOverride: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'board_configs',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['sizeId', 'cutId'],
      },
    ],
  }
);
