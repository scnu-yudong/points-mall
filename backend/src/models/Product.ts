import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from './index';
import Merchant from './Merchant';

interface ProductAttributes {
  id: number;
  merchantId: number;
  name: string;
  description?: string;
  attributes?: any; // JSON
  price: number;
  stock: number;
  salesCount: number;
  status: 'on_shelf' | 'off_shelf';
  shipAddress?: string;
  imageUrl?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ProductCreationAttributes extends Optional<ProductAttributes, 'id' | 'description' | 'attributes' | 'stock' | 'salesCount' | 'status' | 'shipAddress' | 'imageUrl' | 'createdAt' | 'updatedAt'> {}

class Product extends Model<ProductAttributes, ProductCreationAttributes> implements ProductAttributes {
  public id!: number;
  public merchantId!: number;
  public name!: string;
  public description?: string;
  public attributes?: any;
  public price!: number;
  public stock!: number;
  public salesCount!: number;
  public status!: 'on_shelf' | 'off_shelf';
  public shipAddress?: string;
  public imageUrl?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Product.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    merchantId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Merchant,
        key: 'id'
      }
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    attributes: {
      type: DataTypes.JSON,
      allowNull: true
    },
    price: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0
      }
    },
    stock: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
      validate: {
        min: 0
      }
    },
    salesCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('on_shelf', 'off_shelf'),
      defaultValue: 'off_shelf',
      allowNull: false
    },
    shipAddress: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    imageUrl: {
      type: DataTypes.STRING(500),
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'products',
    timestamps: true,
    underscored: true
  }
);

Product.belongsTo(Merchant, { foreignKey: 'merchant_id',as:'merchant'});

export default Product;

