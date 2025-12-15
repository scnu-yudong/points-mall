import { Request, Response } from 'express';
import { Op } from 'sequelize';
import CartItem from '../../models/CartItem';
import Product from '../../models/Product';
import User from '../../models/User';
import Order from '../../models/Order';
import OrderItem from '../../models/OrderItem';
import Address from '../../models/Address';
import PointRecord from '../../models/PointRecord';
import { AuthRequest } from '../../middleware/auth';
import { sequelize } from '../../models/index';

// 获取购物车列表
export const getCartItems = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    const cartItems = await CartItem.findAll({
      where: { userId },
      include: [{
        model: Product,
        as: 'product',
        attributes: ['id', 'name', 'price', 'stock', 'status', 'imageUrl'],
        
        required: false
      }],
      order: [['createdAt', 'DESC']]
    });
   
    // 计算总价
    const totalPoints = cartItems.reduce((sum, item) => {
      if (!item.product) return sum;
      return sum + (item.quantity * (item.product as Product).price);
    }, 0);

    res.json({
      success: true,
      data: {
        items: cartItems,
        totalPoints
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '获取购物车失败',
      error: error.message
    });
  }
};

// 添加商品到购物车
export const addToCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: '商品ID不能为空'
      });
    }

    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        message: '数量必须大于0'
      });
    }

    // 检查商品是否存在且上架
    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: '商品不存在'
      });
    }

    if (product.status !== 'on_shelf') {
      return res.status(400).json({
        success: false,
        message: '商品已下架'
      });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: '库存不足'
      });
    }

    // 检查购物车中是否已有该商品
    const existingItem = await CartItem.findOne({
      where: { userId, productId }
    });

    if (existingItem) {
      // 更新数量
      const newQuantity = existingItem.quantity + quantity;
      if (product.stock < newQuantity) {
        return res.status(400).json({
          success: false,
          message: '库存不足'
        });
      }
      await existingItem.update({ quantity: newQuantity });
      res.json({
        success: true,
        message: '购物车更新成功',
        data: existingItem
      });
    } else {
      // 创建新项
      const cartItem = await CartItem.create({
        userId,
        productId,
        quantity
      });
      res.status(201).json({
        success: true,
        message: '已添加到购物车',
        data: cartItem
      });
    }
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '添加购物车失败',
      error: error.message
    });
  }
};

// 更新购物车商品数量
export const updateCartItem = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const cartItemId = parseInt(req.params.id);
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: '数量必须大于0'
      });
    }

    const cartItem = await CartItem.findOne({
      where: { id: cartItemId, userId },
      include: [Product]
    });

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: '购物车项不存在'
      });
    }

    const product = cartItem.product as Product;
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: '库存不足'
      });
    }

    await cartItem.update({ quantity });

    res.json({
      success: true,
      message: '更新成功',
      data: cartItem
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '更新失败',
      error: error.message
    });
  }
};

// 删除购物车商品
export const removeFromCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const cartItemId = parseInt(req.params.id);

    const cartItem = await CartItem.findOne({
      where: { id: cartItemId, userId }
    });

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: '购物车项不存在'
      });
    }

    await cartItem.destroy();

    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '删除失败',
      error: error.message
    });
  }
};

// 清空购物车
export const clearCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    await CartItem.destroy({
      where: { userId }
    });

    res.json({
      success: true,
      message: '购物车已清空'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '清空失败',
      error: error.message
    });
  }
};

// 生成订单（从购物车全选或选中项）
export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { cartItemIds, addressId } = req.body; // cartItemIds: 选中的购物车项ID数组，为空则全选

    if (!addressId) {
      return res.status(400).json({
        success: false,
        message: '请选择收货地址'
      });
    }

    // 验证地址是否属于当前用户
    const address = await Address.findOne({
      where: { id: addressId, userId }
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: '收货地址不存在'
      });
    }

    // 获取购物车项
    const where: any = { userId };
    if (cartItemIds && cartItemIds.length > 0) {
      where.id = { [Op.in]: cartItemIds };
    }

    const cartItems = await CartItem.findAll({
      where,
      include: [Product]
    });

    if (cartItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: '购物车为空'
      });
    }

    // 验证库存和商品状态
    for (const item of cartItems) {
      const product = item.product as Product;
      if (product.status !== 'on_shelf') {
        return res.status(400).json({
          success: false,
          message: `商品"${product.name}"已下架`
        });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `商品"${product.name}"库存不足`
        });
      }
    }

    // 计算总价
    const totalPoints = cartItems.reduce((sum, item) => {
      return sum + (item.quantity * (item.product as Product).price);
    }, 0);

    // 生成订单号
    const orderNo = `ORD${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // 使用事务创建订单
    const order = await sequelize.transaction(async (t) => {
      // 创建订单
      const newOrder = await Order.create({
        orderNo,
        userId,
        addressId,
        totalPoints,
        status: 'pending'
      }, { transaction: t });

      // 创建订单详情
      const orderItems = await Promise.all(
        cartItems.map(item => {
          const product = item.product as Product;
          return OrderItem.create({
            orderId: newOrder.id,
            productId: product.id,
            productName: product.name,
            productPrice: product.price,
            quantity: item.quantity,
            subtotal: item.quantity * product.price
          }, { transaction: t });
        })
      );

      return { order: newOrder, orderItems };
    });

    res.status(201).json({
      success: true,
      message: '订单创建成功',
      data: order
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '订单创建失败',
      error: error.message
    });
  }
};

// 支付订单
export const payOrder = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const orderId = parseInt(req.params.id);

    const order = await Order.findOne({
      where: { id: orderId, userId },
      include: [{
        model: OrderItem,
        include: [Product]
      }]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: '订单状态不允许支付'
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    if (user.points < order.totalPoints) {
      return res.status(400).json({
        success: false,
        message: '积分不足'
      });
    }

    // 再次验证库存
    const orderItems = order.orderItems || [];
    for (const item of orderItems) {
      const product = await Product.findByPk(item.productId);
      if (!product) {
        return res.status(400).json({
          success: false,
          message: '商品不存在'
        });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `商品"${item.productName}"库存不足`
        });
      }
    }

    // 使用事务处理支付
    await sequelize.transaction(async (t) => {
      // 扣除用户积分
      await user.update(
        { points: user.points - order.totalPoints },
        { transaction: t }
      );

      // 创建积分消费记录
      await PointRecord.create({
        userId,
        amount: -order.totalPoints,
        type: 'consume',
        description: `订单支付: ${order.orderNo}`,
        relatedOrderId: order.id
      }, { transaction: t });

      // 更新订单状态
      await order.update({
        status: 'paid',
        paidAt: new Date()
      }, { transaction: t });

      // 更新商品库存和销量
      for (const item of orderItems) {
        const product = await Product.findByPk(item.productId, { transaction: t });
        if (product) {
          await product.update({
            stock: product.stock - item.quantity,
            salesCount: product.salesCount + item.quantity
          }, { transaction: t });
        }
      }

      // 删除购物车中对应的商品
      for (const item of orderItems) {
        await CartItem.destroy({
          where: {
            userId,
            productId: item.productId
          },
          transaction: t
        });
      }
    });

    const updatedUser = await User.findByPk(userId);

    res.json({
      success: true,
      message: '支付成功',
      data: {
        order,
        remainingPoints: updatedUser!.points
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '支付失败',
      error: error.message
    });
  }
};

// 取消订单
export const cancelOrder = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const orderId = parseInt(req.params.id);

    const order = await Order.findOne({
      where: { id: orderId, userId }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }

    if (!['pending', 'paid'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: '订单状态不允许取消'
      });
    }

    // 使用事务处理取消
    await sequelize.transaction(async (t) => {
      // 如果已支付，退还积分
      if (order.status === 'paid') {
        const user = await User.findByPk(userId, { transaction: t });
        if (user) {
          await user.update(
            { points: user.points + order.totalPoints },
            { transaction: t }
          );

          // 创建退款记录
          await PointRecord.create({
            userId,
            amount: order.totalPoints,
            type: 'refund',
            description: `订单取消退款: ${order.orderNo}`,
            relatedOrderId: order.id
          }, { transaction: t });

          // 恢复商品库存和销量
          const orderItems = await OrderItem.findAll({
            where: { orderId: order.id },
            transaction: t
          });

          for (const item of orderItems) {
            const product = await Product.findByPk(item.productId, { transaction: t });
            if (product) {
              await product.update({
                stock: product.stock + item.quantity,
                salesCount: Math.max(0, product.salesCount - item.quantity)
              }, { transaction: t });
            }
          }
        }
      }

      // 更新订单状态
      await order.update({
        status: 'cancelled'
      }, { transaction: t });
    });

    res.json({
      success: true,
      message: '订单已取消'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '取消订单失败',
      error: error.message
    });
  }
};

