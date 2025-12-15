import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from './index';
import User from './User';

interface AddressAttributes {
  id: number;
  userId: number;
  receiverName: string;
  receiverPhone: string;
  province: string;
  city: string;
  district: string;
  detailAddress: string;
  isDefault: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface AddressCreationAttributes extends Optional<AddressAttributes, 'id' | 'isDefault' | 'createdAt' | 'updatedAt'> {}

class Address extends Model<AddressAttributes, AddressCreationAttributes> implements AddressAttributes {
  public id!: number;
  public userId!: number;
  public receiverName!: string;
  public receiverPhone!: string;
  public province!: string;
  public city!: string;
  public district!: string;
  public detailAddress!: string;
  public isDefault!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Address.init(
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
    receiverName: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    receiverPhone: {
      type: DataTypes.STRING(11),
      allowNull: false,
      validate: {
        is: /^1[3-9]\d{9}$/
      }
    },
    province: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    city: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    district: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    detailAddress: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    isDefault: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    }
  },
  {
    sequelize,
    tableName: 'addresses',
    timestamps: true,
    underscored: true
  }
);

Address.belongsTo(User, { foreignKey: 'userId' });

export default Address;

