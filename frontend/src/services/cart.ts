import api from './api';

// 获取购物车
export const getCart = () => {
  return api.get('/cart');
};

// 添加到购物车
export const addToCart = (productId: number, quantity: number) => {
  return api.post('/cart', { productId, quantity });
};

// 更新购物车商品数量
export const updateCartItem = (id: number, quantity: number) => {
  return api.put(`/cart/${id}`, { quantity });
};

// 删除购物车商品
export const removeFromCart = (id: number) => {
  return api.delete(`/cart/${id}`);
};

// 清空购物车
export const clearCart = () => {
  return api.delete('/cart');
};

// 生成订单
export const createOrder = (cartItemIds: number[], addressId: number) => {
  return api.post('/cart/create-order', { cartItemIds, addressId });
};

// 支付订单
export const payOrder = (id: number) => {
  return api.post(`/cart/orders/${id}/pay`);
};

// 取消订单
export const cancelOrder = (id: number) => {
  return api.post(`/cart/orders/${id}/cancel`);
};



