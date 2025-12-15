import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from './index';

interface MerchantAttributes {
  id: number;
  phone: string;
  password: string;
  nickname?: string;
  shopName: string;
  shopAddress?: string;
  mainBusiness?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface MerchantCreationAttributes extends Optional<MerchantAttributes, 'id' | 'nickname' | 'shopAddress' | 'mainBusiness' | 'createdAt' | 'updatedAt'> {}

class Merchant extends Model<MerchantAttributes, MerchantCreationAttributes> implements MerchantAttributes {
  public id!: number;
  public phone!: string;
  public password!: string;
  public nickname?: string;
  public shopName!: string;
  public shopAddress?: string;
  public mainBusiness?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Merchant.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    phone: {
      type: DataTypes.STRING(11),
      allowNull: false,
      unique: true,
      validate: {
        is: /^1[3-9]\d{9}$/
      }
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    nickname: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    shopName: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    shopAddress: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    mainBusiness: {
      type: DataTypes.STRING(200),
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'merchants',
    timestamps: true,
    underscored: true
  }
);

export default Merchant;

