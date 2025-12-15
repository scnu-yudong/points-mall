import { Request, Response } from 'express';
import { Op } from 'sequelize';
import Order from '../../models/Order';
import OrderItem from '../../models/OrderItem';
import User from '../../models/User';
import Address from '../../models/Address';
import Product from '../../models/Product';
import Merchant from '../../models/Merchant';
import { AuthRequest } from '../../middleware/auth';
import { sequelize } from '../../models/index';

// 获取订单列表（客户端用户）
export const getUserOrders = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { page = 1, pageSize = 20, status } = req.query;

    const offset = (Number(page) - 1) * Number(pageSize);
    const limit = Number(pageSize);

    const where: any = { userId };
    if (status) {
      where.status = status;
    }

    const { count, rows } = await Order.findAndCountAll({
      where,
      include: [
        {
          model: Address,
          attributes: ['receiverName', 'receiverPhone', 'province', 'city', 'district', 'detailAddress']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset
    });

    res.json({
      success: true,
      data: {
        orders: rows,
        pagination: {
          total: count,
          page: Number(page),
          pageSize: limit,
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '获取订单列表失败',
      error: error.message
    });
  }
};

// 获取订单详情
export const getOrderDetail = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const orderId = parseInt(req.params.id);

    const order = await Order.findOne({
      where: { id: orderId, userId },
      include: [
        {
          model: Address,
          attributes: ['receiverName', 'receiverPhone', 'province', 'city', 'district', 'detailAddress']
        },
        {
          model: OrderItem,
          include: [{
            model: Product,
            attributes: ['id', 'name', 'imageUrl'],
            include: [{
              model: Merchant,
              attributes: ['id', 'shopName']
            }]
          }]
        }
      ]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '获取订单详情失败',
      error: error.message
    });
  }
};

// 修改订单地址（仅待支付订单）
export const updateOrderAddress = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const orderId = parseInt(req.params.id);
    const { addressId } = req.body;

    if (!addressId) {
      return res.status(400).json({
        success: false,
        message: '地址ID不能为空'
      });
    }

    const order = await Order.findOne({
      where: { id: orderId, userId }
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
        message: '只能修改待支付订单的地址'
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

    await order.update({ addressId });

    res.json({
      success: true,
      message: '地址修改成功',
      data: order
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '地址修改失败',
      error: error.message
    });
  }
};

// 更新订单状态（商户端：发货、完成等）
export const updateOrderStatus = async (req: AuthRequest, res: Response) => {
  try {
    const merchantId = req.userId!;
    const orderId = parseInt(req.params.id);
    const { status } = req.body;

    if (!['shipped', 'completed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: '无效的状态值'
      });
    }

    // 查找订单，并验证订单中的商品是否属于当前商户
    const order = await Order.findOne({
      where: { id: orderId },
      include: [{
        model: OrderItem,
        include: [{
          model: Product,
          where: { merchantId }
        }]
      }]
    });

    if (!order || !order.orderItems || order.orderItems.length === 0) {
      return res.status(404).json({
        success: false,
        message: '订单不存在或无权限'
      });
    }

    // 状态流转验证
    if (status === 'shipped' && order.status !== 'paid') {
      return res.status(400).json({
        success: false,
        message: '只能对已支付订单进行发货'
      });
    }

    if (status === 'completed' && order.status !== 'shipped') {
      return res.status(400).json({
        success: false,
        message: '只能对已发货订单进行完成'
      });
    }

    await order.update({ status });

    res.json({
      success: true,
      message: '订单状态更新成功',
      data: order
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '订单状态更新失败',
      error: error.message
    });
  }
};

// 商户：获取自己的订单列表
export const getMerchantOrders = async (req: AuthRequest, res: Response) => {
  try {
    const merchantId = req.userId!;
    const { page = 1, pageSize = 20, status } = req.query;

    const offset = (Number(page) - 1) * Number(pageSize);
    const limit = Number(pageSize);

    // 查找包含该商户商品的订单
    const orderItems = await OrderItem.findAll({
      include: [{
        model: Product,
        where: { merchantId },
        attributes: []
      }, {
        model: Order,
        where: status ? { status } : undefined,
        include: [{
          model: User,
          attributes: ['id', 'phone', 'nickname']
        }, {
          model: Address,
          attributes: ['receiverName', 'receiverPhone', 'province', 'city', 'district', 'detailAddress']
        }]
      }],
      order: [[Order, 'createdAt', 'DESC']],
      limit,
      offset
    });

    // 按订单分组
    const orderMap = new Map();
    orderItems.forEach(item => {
      const order = (item.order as any) as Order;
      if (!orderMap.has(order.id)) {
        orderMap.set(order.id, {
          ...order.toJSON(),
          items: []
        });
      }
      orderMap.get(order.id).items.push(item);
    });

    const orders = Array.from(orderMap.values());

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          total: orders.length,
          page: Number(page),
          pageSize: limit
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '获取订单列表失败',
      error: error.message
    });
  }
};

// 商户：获取运营统计
export const getMerchantStats = async (req: AuthRequest, res: Response) => {
  try {
    const merchantId = req.userId!;
    const { startDate, endDate } = req.query;

    // 获取商户的所有商品
    const products = await Product.findAll({
      where: { merchantId },
      attributes: ['id', 'name', 'salesCount', 'stock', 'price', 'status']
    });

    // 获取订单统计
    const orderItems = await OrderItem.findAll({
      include: [{
        model: Product,
        where: { merchantId },
        attributes: []
      }, {
        model: Order,
        where: {
          status: { [Op.in]: ['paid', 'shipped', 'completed'] },
          ...(startDate && endDate ? {
            createdAt: {
              [Op.between]: [new Date(startDate as string), new Date(endDate as string)]
            }
          } : {})
        },
        attributes: []
      }],
      attributes: [
        [sequelize.fn('SUM', sequelize.col('OrderItem.quantity')), 'totalQuantity'],
        [sequelize.fn('SUM', sequelize.col('OrderItem.subtotal')), 'totalRevenue']
      ]
    });

    const totalSales = products.reduce((sum, p) => sum + p.salesCount, 0);
    const totalRevenue = products.reduce((sum, p) => sum + (p.salesCount * p.price), 0);
    const totalStock = products.reduce((sum, p) => sum + p.stock, 0);

    // 按状态统计订单
    const orderStatusStats = await OrderItem.findAll({
      include: [{
        model: Product,
        where: { merchantId },
        attributes: []
      }, {
        model: Order,
        attributes: []
      }],
      attributes: [
        [sequelize.col('Order.status'), 'status'],
        [sequelize.fn('COUNT', sequelize.fn('DISTINCT', sequelize.col('Order.id'))), 'count']
      ],
      group: ['Order.status']
    });

    res.json({
      success: true,
      data: {
        products: {
          total: products.length,
          onShelf: products.filter(p => p.status === 'on_shelf').length,
          offShelf: products.filter(p => p.status === 'off_shelf').length
        },
        sales: {
          totalSales,
          totalRevenue,
          totalStock
        },
        orders: {
          statusStats: orderStatusStats
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '获取统计信息失败',
      error: error.message
    });
  }
};

