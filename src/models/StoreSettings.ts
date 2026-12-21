import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface StoreSettingsAttributes {
  id: number;
  storeName: string;
  whatsappNumber: string;
  depositPercent: number;
  allowDeposit: boolean;
  allowFullPayment: boolean;
  pickupAddress: string;
  openingHours: string;
  vapidPublicKey: string | null;
  vapidPrivateKey: string | null;
}

type StoreSettingsCreationAttributes = Optional<
  StoreSettingsAttributes,
  | 'id'
  | 'whatsappNumber'
  | 'pickupAddress'
  | 'openingHours'
  | 'vapidPublicKey'
  | 'vapidPrivateKey'
>;

export class StoreSettings
  extends Model<StoreSettingsAttributes, StoreSettingsCreationAttributes>
  implements StoreSettingsAttributes
{
  declare id: number;
  declare storeName: string;
  declare whatsappNumber: string;
  declare depositPercent: number;
  declare allowDeposit: boolean;
  declare allowFullPayment: boolean;
  declare pickupAddress: string;
  declare openingHours: string;
  declare vapidPublicKey: string | null;
  declare vapidPrivateKey: string | null;
}

StoreSettings.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    storeName: {
      type: DataTypes.STRING(150),
      allowNull: false,
      defaultValue: 'Sándwiches de Miga',
    },
    whatsappNumber: {
      type: DataTypes.STRING(40),
      allowNull: false,
      defaultValue: '',
    },
    depositPercent: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 50,
    },
    allowDeposit: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    allowFullPayment: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    pickupAddress: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: '',
    },
    openingHours: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: '',
    },
    vapidPublicKey: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    vapidPrivateKey: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'store_settings',
    timestamps: true,
  }
);
