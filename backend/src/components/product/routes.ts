import { Router } from 'express';
import {
  getProducts,
  getProductDetail,
  rechargePoints,
  getPointRecords,
  createProduct,
  getMerchantProducts,
  updateProduct,
  toggleProductStatus,
  deleteProduct,
  getProductStats
} from './controller';
import { authenticateUser, authenticateMerchant } from '../../middleware/auth';

const router = Router();

// 公开路由（游客和用户都可以访问）
router.get('/', getProducts);
router.get('/:id', getProductDetail);

// 客户端用户路由
router.post('/points/recharge', authenticateUser, rechargePoints);
router.get('/points/records', authenticateUser, getPointRecords);

// 商户路由
router.post('/merchant/products', authenticateMerchant, createProduct);
router.get('/merchant/products', authenticateMerchant, getMerchantProducts);
router.put('/merchant/products/:id', authenticateMerchant, updateProduct);
router.patch('/merchant/products/:id/status', authenticateMerchant, toggleProductStatus);
router.delete('/merchant/products/:id', authenticateMerchant, deleteProduct);
router.get('/merchant/stats', authenticateMerchant, getProductStats);

export default router;

