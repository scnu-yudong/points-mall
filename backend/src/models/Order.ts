import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from './index';
import User from './User';
import Address from './Address';
import OrderItem from './OrderItem';  // ✅ 导入OrderItem

interface OrderAttributes {
  id: number;
  orderNo: string;
  userId: number;
  addressId: number;
  totalPoints: number;
  status: 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled';
  createdAt?: Date;
  updatedAt?: Date;
  paidAt?: Date;
  user?: User;
  address?: Address;
  orderItems?: OrderItem[]; 
}

interface OrderCreationAttributes extends Optional<OrderAttributes, 'id' | 'createdAt' | 'updatedAt' | 'paidAt'> {}

class Order extends Model<OrderAttributes, OrderCreationAttributes> implements OrderAttributes {
  public id!: number;
  public orderNo!: string;
  public userId!: number;
  public addressId!: number;
  public totalPoints!: number;
  public status!: 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled';
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public paidAt?: Date;

  public user?: User;
  public address?: Address;
  public orderItems?: OrderItem[];
}

Order.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    orderNo: {
      type: DataTypes.STRING(32),
      allowNull: false,
      unique: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: 'id'
      }
    },
    addressId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Address,
        key: 'id'
      }
    },
    totalPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0
      }
    },
    status: {
      type: DataTypes.ENUM('pending', 'paid', 'shipped', 'completed', 'cancelled'),
      defaultValue: 'pending',
      allowNull: false
    },
    paidAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'orders',
    timestamps: true,
    underscored: true
  }
);

Order.belongsTo(User, { foreignKey: 'userId' });
Order.belongsTo(Address, { foreignKey: 'addressId' });

export default Order;

