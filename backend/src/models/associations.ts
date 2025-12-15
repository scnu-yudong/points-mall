// 统一管理所有模型关联

import User from './User';
import Merchant from './Merchant';
import Address from './Address';
import Product from './Product';
import PointRecord from './PointRecord';
import CartItem from './CartItem';
import Order from './Order';
import OrderItem from './OrderItem';

// User关联
User.hasMany(Address, { foreignKey: 'userId', as: 'addresses' });
User.hasMany(PointRecord, { foreignKey: 'userId', as: 'pointRecords' });
User.hasMany(CartItem, { foreignKey: 'userId', as: 'cartItems' });
User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });

// Merchant关联
Merchant.hasMany(Product, { foreignKey: 'merchant_id', as: 'products' });

// Product关联
Product.hasMany(CartItem, { foreignKey: 'productId', as: 'cartItems' });
Product.hasMany(OrderItem, { foreignKey: 'productId', as: 'orderItems' });

// Order关联
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'orderItems' });

export {};

