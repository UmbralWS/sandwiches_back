import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface PushSubscriptionAttributes {
  id: number;
  adminUserId: number;
  endpoint: string;
  p256dh: string;
  auth: string;
}

type PushSubscriptionCreationAttributes = Optional<
  PushSubscriptionAttributes,
  'id'
>;

export class PushSubscription
  extends Model<PushSubscriptionAttributes, PushSubscriptionCreationAttributes>
  implements PushSubscriptionAttributes
{
  declare id: number;
  declare adminUserId: number;
  declare endpoint: string;
  declare p256dh: string;
  declare auth: string;
}

PushSubscription.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    adminUserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    endpoint: {
      type: DataTypes.TEXT,
      allowNull: false,
      unique: true,
    },
    p256dh: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    auth: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'push_subscriptions',
    timestamps: true,
  }
);
