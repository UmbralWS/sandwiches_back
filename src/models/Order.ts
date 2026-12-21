import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export type BasePreference = 'jamon' | 'queso';
export type DeliveryType = 'pickup' | 'delivery';
export type PaymentMode = 'deposit' | 'full';
export type PaymentStatus = 'pending' | 'deposit_paid' | 'paid' | 'rejected';
export type OrderStatus =
  | 'pending'
  | 'preparing'
  | 'ready'
  | 'delivered'
  | 'cancelled';

interface OrderAttributes {
  id: number;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  deliveryType: DeliveryType;
  deliveryAddress: string | null;
  scheduledFor: string;
  basePreference: BasePreference | null;
  notes: string | null;
  sizeId: number;
  sizeNameSnapshot: string;
  cutId: number | null;
  cutNameSnapshot: string | null;
  unitsPerBoardSnapshot: number;
  totalBoards: number;
  totalUnits: number;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  paymentMode: PaymentMode;
  amountToPay: number;
  paidAmount: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  mpPreferenceId: string | null;
  mpInitPoint: string | null;
  mpPaymentId: string | null;
}

type OrderCreationAttributes = Optional<
  OrderAttributes,
  | 'id'
  | 'cutId'
  | 'cutNameSnapshot'
  | 'basePreference'
  | 'customerEmail'
  | 'deliveryAddress'
  | 'notes'
  | 'paidAmount'
  | 'paymentStatus'
  | 'orderStatus'
  | 'mpPreferenceId'
  | 'mpInitPoint'
  | 'mpPaymentId'
>;

export class Order
  extends Model<OrderAttributes, OrderCreationAttributes>
  implements OrderAttributes
{
  declare id: number;
  declare orderCode: string;
  declare customerName: string;
  declare customerPhone: string;
  declare customerEmail: string | null;
  declare deliveryType: DeliveryType;
  declare deliveryAddress: string | null;
  declare scheduledFor: string;
  declare basePreference: BasePreference | null;
  declare notes: string | null;
  declare sizeId: number;
  declare sizeNameSnapshot: string;
  declare cutId: number | null;
  declare cutNameSnapshot: string | null;
  declare unitsPerBoardSnapshot: number;
  declare totalBoards: number;
  declare totalUnits: number;
  declare subtotal: number;
  declare discountAmount: number;
  declare totalAmount: number;
  declare paymentMode: PaymentMode;
  declare amountToPay: number;
  declare paidAmount: number;
  declare paymentStatus: PaymentStatus;
  declare orderStatus: OrderStatus;
  declare mpPreferenceId: string | null;
  declare mpInitPoint: string | null;
  declare mpPaymentId: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Order.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    orderCode: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
    },
    customerName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    customerPhone: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    customerEmail: {
      type: DataTypes.STRING(180),
      allowNull: true,
    },
    deliveryType: {
      type: DataTypes.ENUM('pickup', 'delivery'),
      allowNull: false,
    },
    deliveryAddress: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    scheduledFor: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    basePreference: {
      type: DataTypes.ENUM('jamon', 'queso'),
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    sizeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    sizeNameSnapshot: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    cutId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    cutNameSnapshot: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    unitsPerBoardSnapshot: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    totalBoards: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    totalUnits: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    subtotal: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    discountAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    paymentMode: {
      type: DataTypes.ENUM('deposit', 'full'),
      allowNull: false,
    },
    amountToPay: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    paidAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    paymentStatus: {
      type: DataTypes.ENUM('pending', 'deposit_paid', 'paid', 'rejected'),
      allowNull: false,
      defaultValue: 'pending',
    },
    orderStatus: {
      type: DataTypes.ENUM(
        'pending',
        'preparing',
        'ready',
        'delivered',
        'cancelled'
      ),
      allowNull: false,
      defaultValue: 'pending',
    },
    mpPreferenceId: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    mpInitPoint: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    mpPaymentId: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'orders',
    timestamps: true,
  }
);
