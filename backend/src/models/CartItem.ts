import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from './index';
import User from './User';
import Product from './Product';

interface CartItemAttributes {
  id: number;
  userId: number;
  productId: number;
  quantity: number;
  createdAt?: Date;
  updatedAt?: Date;
  user?: User;      // 可选的User关联
  product?: Product; // 可选的Product关联
}

interface CartItemCreationAttributes extends Optional<CartItemAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class CartItem extends Model<CartItemAttributes, CartItemCreationAttributes> implements CartItemAttributes {
  public id!: number;
  public userId!: number;
  public productId!: number;
  public quantity!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  // ✅ 添加关联属性声明
  public user?: User;
  public product?: Product;
}

CartItem.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: 'id'
      }
    },
    productId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Product,
        key: 'id'
      }
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1
      }
    }
  },
  {
    sequelize,
    tableName: 'cart_items',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['userId', 'productId']
      }
    ]
  }
);

CartItem.belongsTo(User, { foreignKey: 'userId',as:'user' });
CartItem.belongsTo(Product, { foreignKey: 'productId',as:'product' });

export default CartItem;

