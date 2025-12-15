import { Router } from 'express';
import {
  getCartItems,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  createOrder,
  payOrder,
  cancelOrder
} from './controller';
import { authenticateUser } from '../../middleware/auth';

const router = Router();

// 所有路由都需要用户认证
router.use(authenticateUser);

router.get('/', getCartItems);
router.post('/', addToCart);
router.put('/:id', updateCartItem);
router.delete('/:id', removeFromCart);
router.delete('/', clearCart);
router.post('/create-order', createOrder);
router.post('/orders/:id/pay', payOrder);
router.post('/orders/:id/cancel', cancelOrder);

export default router;

