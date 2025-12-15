import { Router } from 'express';
import {
  getUserOrders,
  getOrderDetail,
  updateOrderAddress,
  updateOrderStatus,
  getMerchantOrders,
  getMerchantStats
} from './controller';
import { authenticateUser, authenticateMerchant } from '../../middleware/auth';

const router = Router();

// 客户端用户路由
router.get('/user/orders', authenticateUser, getUserOrders);
router.get('/user/orders/:id', authenticateUser, getOrderDetail);
router.put('/user/orders/:id/address', authenticateUser, updateOrderAddress);

// 商户路由
router.get('/merchant/orders', authenticateMerchant, getMerchantOrders);
router.patch('/merchant/orders/:id/status', authenticateMerchant, updateOrderStatus);
router.get('/merchant/stats', authenticateMerchant, getMerchantStats);

export default router;

