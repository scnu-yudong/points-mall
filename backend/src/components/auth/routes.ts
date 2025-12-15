import { Router } from 'express';
import {
  registerUser,
  loginUser,
  changePassword,
  getUserInfo,
  updateUserInfo,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  registerMerchant,
  loginMerchant,
  getMerchantInfo,
  updateMerchantInfo
} from './controller';
import { authenticateUser, authenticateMerchant } from '../../middleware/auth';

const router = Router();

// 客户端用户路由
router.post('/user/register', registerUser);
router.post('/user/login', loginUser);
router.post('/user/change-password', authenticateUser, changePassword);
router.get('/user/info', authenticateUser, getUserInfo);
router.put('/user/info', authenticateUser, updateUserInfo);

// 收货地址路由
router.get('/user/addresses', authenticateUser, getAddresses);
router.post('/user/addresses', authenticateUser, addAddress);
router.put('/user/addresses/:id', authenticateUser, updateAddress);
router.delete('/user/addresses/:id', authenticateUser, deleteAddress);

// 商户路由
router.post('/merchant/register', registerMerchant);
router.post('/merchant/login', loginMerchant);
router.get('/merchant/info', authenticateMerchant, getMerchantInfo);
router.put('/merchant/info', authenticateMerchant, updateMerchantInfo);

export default router;

