import { Request, Response } from 'express';
import { Op } from 'sequelize';
import Product from '../../models/Product';
import Merchant from '../../models/Merchant';
import User from '../../models/User';
import PointRecord from '../../models/PointRecord';
import { AuthRequest } from '../../middleware/auth';
import { sequelize } from '../../models/index';

// 获取商品列表（支持排序、搜索、分页）
export const getProducts = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      pageSize = 20,
      sort = 'created_at', // created_at, sales_count, price
      order = 'DESC', // ASC, DESC
      keyword,
      status = 'on_shelf' // 游客和用户只能看到上架商品
    } = req.query;

    const offset = (Number(page) - 1) * Number(pageSize);
    const limit = Number(pageSize);

    // 构建查询条件
    const where: any = {
      status: status === 'on_shelf' ? 'on_shelf' : { [Op.in]: ['on_shelf', 'off_shelf'] }
    };

    // 搜索条件
    if (keyword) {
      where[Op.or] = [
        { name: { [Op.like]: `%${keyword}%` } },
        { description: { [Op.like]: `%${keyword}%` } }
      ];
    }

    // 排序字段映射
    const orderFieldMap: any = {
      'created_at': 'createdAt',
      'sales_count': 'salesCount',
      'price': 'price'
    };

    const orderField = orderFieldMap[sort as string] || 'createdAt';
    const orderDirection = (order as string).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [{
        model: Merchant,
        as:'merchant',
        attributes: ['id', 'shopName']
      }],
      order: [[orderField, orderDirection]],
      limit,
      offset
    });

    res.json({
      success: true,
      data: {
        products: rows,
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
      message: '获取商品列表失败',
      error: error.message
    });
  }
};

// 获取商品详情
export const getProductDetail = async (req: Request, res: Response) => {
  try {
    const productId = parseInt(req.params.id);

    const product = await Product.findByPk(productId, {
      include: [{
        model: Merchant,
        as:'merchant',
        attributes: ['id', 'shopName', 'shopAddress']
      }]
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: '商品不存在'
      });
    }

    res.json({
      success: true,
      data: product
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '获取商品详情失败',
      error: error.message
    });
  }
};

// 积分充值
export const rechargePoints = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { amount, type = 'custom' } = req.body; // type: 'fixed' | 'custom'

    // 固定金额选项
    const fixedAmounts = [100, 500, 1000, 2000, 5000];

    let rechargeAmount: number;
    if (type === 'fixed') {
      const fixedIndex = req.body.fixedIndex;
      if (fixedIndex === undefined || fixedIndex < 0 || fixedIndex >= fixedAmounts.length) {
        return res.status(400).json({
          success: false,
          message: '无效的固定金额选项'
        });
      }
      rechargeAmount = fixedAmounts[fixedIndex];
    } else {
      rechargeAmount = amount;
    }

    if (!rechargeAmount || rechargeAmount <= 0 || !Number.isInteger(rechargeAmount)) {
      return res.status(400).json({
        success: false,
        message: '充值金额必须为正整数'
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    // 使用事务确保数据一致性
    await sequelize.transaction(async (t) => {
      // 更新用户积分
      await user.update(
        { points: user.points + rechargeAmount },
        { transaction: t }
      );

      // 创建积分记录
      await PointRecord.create({
        userId,
        amount: rechargeAmount,
        type: 'recharge',
        description: `充值 ${rechargeAmount} 积分`
      }, { transaction: t });
    });

    const updatedUser = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });

    res.json({
      success: true,
      message: '充值成功',
      data: {
        points: updatedUser!.points
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '充值失败',
      error: error.message
    });
  }
};

// 获取积分记录
export const getPointRecords = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { page = 1, pageSize = 20 } = req.query;

    const offset = (Number(page) - 1) * Number(pageSize);
    const limit = Number(pageSize);

    const { count, rows } = await PointRecord.findAndCountAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
      limit,
      offset
    });

    res.json({
      success: true,
      data: {
        records: rows,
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
      message: '获取积分记录失败',
      error: error.message
    });
  }
};

// 商户：创建商品
export const createProduct = async (req: AuthRequest, res: Response) => {
  try {
    const merchantId = req.userId!;
    const { name, description, attributes, price, stock, shipAddress, imageUrl } = req.body;

    if (!name || price === undefined || stock === undefined) {
      return res.status(400).json({
        success: false,
        message: '商品名称、价格和库存不能为空'
      });
    }

    if (price < 0 || stock < 0) {
      return res.status(400).json({
        success: false,
        message: '价格和库存不能为负数'
      });
    }

    const product = await Product.create({
      merchantId,
      name,
      description,
      attributes,
      price,
      stock,
      shipAddress,
      imageUrl,
      status: 'off_shelf' // 默认下架
    });

    res.status(201).json({
      success: true,
      message: '商品创建成功',
      data: product
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '商品创建失败',
      error: error.message
    });
  }
};

// 商户：获取自己的商品列表
export const getMerchantProducts = async (req: AuthRequest, res: Response) => {
  try {
    const merchantId = req.userId!;
    const { page = 1, pageSize = 20, status } = req.query;

    const offset = (Number(page) - 1) * Number(pageSize);
    const limit = Number(pageSize);

    const where: any = { merchantId };
    if (status) {
      where.status = status;
    }

    const { count, rows } = await Product.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit,
      offset
    });

    res.json({
      success: true,
      data: {
        products: rows,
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
      message: '获取商品列表失败',
      error: error.message
    });
  }
};

// 商户：更新商品信息
export const updateProduct = async (req: AuthRequest, res: Response) => {
  try {
    const merchantId = req.userId!;
    const productId = parseInt(req.params.id);
    const { name, description, attributes, price, stock, shipAddress, imageUrl } = req.body;

    const product = await Product.findOne({
      where: { id: productId, merchantId }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: '商品不存在或无权限'
      });
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (attributes !== undefined) updateData.attributes = attributes;
    if (price !== undefined) {
      if (price < 0) {
        return res.status(400).json({
          success: false,
          message: '价格不能为负数'
        });
      }
      updateData.price = price;
    }
    if (stock !== undefined) {
      if (stock < 0) {
        return res.status(400).json({
          success: false,
          message: '库存不能为负数'
        });
      }
      updateData.stock = stock;
    }
    if (shipAddress !== undefined) updateData.shipAddress = shipAddress;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;

    await product.update(updateData);

    res.json({
      success: true,
      message: '商品更新成功',
      data: product
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '商品更新失败',
      error: error.message
    });
  }
};

// 商户：商品上架/下架
export const toggleProductStatus = async (req: AuthRequest, res: Response) => {
  try {
    const merchantId = req.userId!;
    const productId = parseInt(req.params.id);
    const { status } = req.body;

    if (!['on_shelf', 'off_shelf'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: '无效的状态值'
      });
    }

    const product = await Product.findOne({
      where: { id: productId, merchantId }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: '商品不存在或无权限'
      });
    }

    await product.update({ status });

    res.json({
      success: true,
      message: `商品已${status === 'on_shelf' ? '上架' : '下架'}`,
      data: product
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '操作失败',
      error: error.message
    });
  }
};

// 商户：删除商品（仅未售商品）
export const deleteProduct = async (req: AuthRequest, res: Response) => {
  try {
    const merchantId = req.userId!;
    const productId = parseInt(req.params.id);

    const product = await Product.findOne({
      where: { id: productId, merchantId }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: '商品不存在或无权限'
      });
    }

    if (product.salesCount > 0) {
      return res.status(400).json({
        success: false,
        message: '已售商品不能删除'
      });
    }

    await product.destroy();

    res.json({
      success: true,
      message: '商品删除成功'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '商品删除失败',
      error: error.message
    });
  }
};

// 商户：获取商品销量统计
export const getProductStats = async (req: AuthRequest, res: Response) => {
  try {
    const merchantId = req.userId!;

    const products = await Product.findAll({
      where: { merchantId },
      attributes: [
        'id',
        'name',
        'salesCount',
        'stock',
        'status',
        'price'
      ],
      order: [['salesCount', 'DESC']]
    });

    const totalSales = products.reduce((sum, p) => sum + p.salesCount, 0);
    const totalRevenue = products.reduce((sum, p) => sum + (p.salesCount * p.price), 0);

    res.json({
      success: true,
      data: {
        products,
        summary: {
          totalProducts: products.length,
          totalSales,
          totalRevenue,
          onShelfCount: products.filter(p => p.status === 'on_shelf').length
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

