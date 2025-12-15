import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import User from '../../models/User';
import Merchant from '../../models/Merchant';
import Address from '../../models/Address';
import { generateToken } from '../../utils/jwt';
import { AuthRequest } from '../../middleware/auth';

// 客户端用户注册
export const registerUser = async (req: Request, res: Response) => {
  try {
    const { phone, password, confirmPassword } = req.body;

    // 验证
    if (!phone || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: '手机号、密码和确认密码不能为空'
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: '两次密码输入不一致'
      });
    }

    if (!/^1[3-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: '手机号格式不正确'
      });
    }

    // 检查手机号是否已注册
    const existingUser = await User.findOne({ where: { phone } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: '该手机号已被注册'
      });
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建用户
    const user = await User.create({
      phone,
      password: hashedPassword,
      points: 0
    });

    // 生成token
    const token = generateToken({ userId: user.id, userType: 'user' });

    res.status(201).json({
      success: true,
      message: '注册成功',
      data: {
        token,
        user: {
          id: user.id,
          phone: user.phone,
          points: user.points
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '注册失败',
      error: error.message
    });
  }
};

// 客户端用户登录
export const loginUser = async (req: Request, res: Response) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({
        success: false,
        message: '手机号和密码不能为空'
      });
    }

    const user = await User.findOne({ where: { phone } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '手机号或密码错误'
      });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: '手机号或密码错误'
      });
    }

    const token = generateToken({ userId: user.id, userType: 'user' });

    res.json({
      success: true,
      message: '登录成功',
      data: {
        token,
        user: {
          id: user.id,
          phone: user.phone,
          nickname: user.nickname,
          points: user.points
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '登录失败',
      error: error.message
    });
  }
};

// 修改密码
export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { oldPassword, newPassword, confirmPassword } = req.body;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: '所有密码字段不能为空'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: '两次新密码输入不一致'
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    const isValidPassword = await bcrypt.compare(oldPassword, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: '原密码错误'
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await user.update({ password: hashedPassword });

    res.json({
      success: true,
      message: '密码修改成功'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '密码修改失败',
      error: error.message
    });
  }
};

// 获取用户信息
export const getUserInfo = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '获取用户信息失败',
      error: error.message
    });
  }
};

// 更新用户信息
export const updateUserInfo = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { nickname, gender, birthday, signature } = req.body;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    const updateData: any = {};
    if (nickname !== undefined) updateData.nickname = nickname;
    if (gender !== undefined) updateData.gender = gender;
    if (birthday !== undefined) updateData.birthday = birthday;
    if (signature !== undefined) updateData.signature = signature;

    await user.update(updateData);

    const updatedUser = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });

    res.json({
      success: true,
      message: '信息更新成功',
      data: updatedUser
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '信息更新失败',
      error: error.message
    });
  }
};

// 获取收货地址列表
export const getAddresses = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const addresses = await Address.findAll({
      where: { userId },
      order: [['isDefault', 'DESC'], ['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: addresses
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '获取地址列表失败',
      error: error.message
    });
  }
};

// 添加收货地址
export const addAddress = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { receiverName, receiverPhone, province, city, district, detailAddress, isDefault } = req.body;

    if (!receiverName || !receiverPhone || !province || !city || !district || !detailAddress) {
      return res.status(400).json({
        success: false,
        message: '所有地址字段不能为空'
      });
    }

    // 如果设置为默认地址，取消其他默认地址
    if (isDefault) {
      await Address.update(
        { isDefault: false },
        { where: { userId, isDefault: true } }
      );
    }

    const address = await Address.create({
      userId,
      receiverName,
      receiverPhone,
      province,
      city,
      district,
      detailAddress,
      isDefault: isDefault || false
    });

    res.status(201).json({
      success: true,
      message: '地址添加成功',
      data: address
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '地址添加失败',
      error: error.message
    });
  }
};

// 更新收货地址
export const updateAddress = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const addressId = parseInt(req.params.id);
    const { receiverName, receiverPhone, province, city, district, detailAddress, isDefault } = req.body;

    const address = await Address.findOne({
      where: { id: addressId, userId }
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: '地址不存在'
      });
    }

    // 如果设置为默认地址，取消其他默认地址
    if (isDefault) {
      await Address.update(
        { isDefault: false },
        { where: { userId, isDefault: true } }
      );
    }

    await address.update({
      receiverName,
      receiverPhone,
      province,
      city,
      district,
      detailAddress,
      isDefault
    });

    res.json({
      success: true,
      message: '地址更新成功',
      data: address
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '地址更新失败',
      error: error.message
    });
  }
};

// 删除收货地址
export const deleteAddress = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const addressId = parseInt(req.params.id);

    const address = await Address.findOne({
      where: { id: addressId, userId }
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: '地址不存在'
      });
    }

    await address.destroy();

    res.json({
      success: true,
      message: '地址删除成功'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '地址删除失败',
      error: error.message
    });
  }
};

// 商户注册
export const registerMerchant = async (req: Request, res: Response) => {
  try {
    const { phone, password, confirmPassword, shopName } = req.body;

    if (!phone || !password || !confirmPassword || !shopName) {
      return res.status(400).json({
        success: false,
        message: '手机号、密码、确认密码和店铺名称不能为空'
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: '两次密码输入不一致'
      });
    }

    const existingMerchant = await Merchant.findOne({ where: { phone } });
    if (existingMerchant) {
      return res.status(400).json({
        success: false,
        message: '该手机号已被注册'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const merchant = await Merchant.create({
      phone,
      password: hashedPassword,
      shopName
    });

    const token = generateToken({ userId: merchant.id, userType: 'merchant' });

    res.status(201).json({
      success: true,
      message: '注册成功',
      data: {
        token,
        merchant: {
          id: merchant.id,
          phone: merchant.phone,
          shopName: merchant.shopName
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '注册失败',
      error: error.message
    });
  }
};

// 商户登录
export const loginMerchant = async (req: Request, res: Response) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({
        success: false,
        message: '手机号和密码不能为空'
      });
    }

    const merchant = await Merchant.findOne({ where: { phone } });
    if (!merchant) {
      return res.status(401).json({
        success: false,
        message: '手机号或密码错误'
      });
    }

    const isValidPassword = await bcrypt.compare(password, merchant.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: '手机号或密码错误'
      });
    }

    const token = generateToken({ userId: merchant.id, userType: 'merchant' });

    res.json({
      success: true,
      message: '登录成功',
      data: {
        token,
        merchant: {
          id: merchant.id,
          phone: merchant.phone,
          shopName: merchant.shopName
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '登录失败',
      error: error.message
    });
  }
};

// 获取商户信息
export const getMerchantInfo = async (req: AuthRequest, res: Response) => {
  try {
    const merchantId = req.userId!;
    const merchant = await Merchant.findByPk(merchantId, {
      attributes: { exclude: ['password'] }
    });

    if (!merchant) {
      return res.status(404).json({
        success: false,
        message: '商户不存在'
      });
    }

    res.json({
      success: true,
      data: merchant
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '获取商户信息失败',
      error: error.message
    });
  }
};

// 更新商户信息
export const updateMerchantInfo = async (req: AuthRequest, res: Response) => {
  try {
    const merchantId = req.userId!;
    const { nickname, shopName, shopAddress, mainBusiness } = req.body;

    const merchant = await Merchant.findByPk(merchantId);
    if (!merchant) {
      return res.status(404).json({
        success: false,
        message: '商户不存在'
      });
    }

    const updateData: any = {};
    if (nickname !== undefined) updateData.nickname = nickname;
    if (shopName !== undefined) updateData.shopName = shopName;
    if (shopAddress !== undefined) updateData.shopAddress = shopAddress;
    if (mainBusiness !== undefined) updateData.mainBusiness = mainBusiness;

    await merchant.update(updateData);

    const updatedMerchant = await Merchant.findByPk(merchantId, {
      attributes: { exclude: ['password'] }
    });

    res.json({
      success: true,
      message: '信息更新成功',
      data: updatedMerchant
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: '信息更新失败',
      error: error.message
    });
  }
};

