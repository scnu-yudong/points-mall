import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from './index';
import User from './User';

interface PointRecordAttributes {
  id: number;
  userId: number;
  amount: number;
  type: 'recharge' | 'consume' | 'refund';
  description?: string;
  relatedOrderId?: number;
  createdAt?: Date;
}

interface PointRecordCreationAttributes extends Optional<PointRecordAttributes, 'id' | 'description' | 'relatedOrderId' | 'createdAt'> {}

class PointRecord extends Model<PointRecordAttributes, PointRecordCreationAttributes> implements PointRecordAttributes {
  public id!: number;
  public userId!: number;
  public amount!: number;
  public type!: 'recharge' | 'consume' | 'refund';
  public description?: string;
  public relatedOrderId?: number;
  public readonly createdAt!: Date;
}

PointRecord.init(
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
    amount: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('recharge', 'consume', 'refund'),
      allowNull: false
    },
    description: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    relatedOrderId: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'point_records',
    timestamps: true,
    updatedAt: true
  }
);

PointRecord.belongsTo(User, { foreignKey: 'userId' });

export default PointRecord;

