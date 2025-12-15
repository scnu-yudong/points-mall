import api from './api';

// 获取订单列表
export const getOrders = (params?: { page?: number; pageSize?: number; status?: string }) => {
  return api.get('/orders/user/orders', { params });
};

// 获取订单详情
export const getOrderDetail = (id: number) => {
  return api.get(`/orders/user/orders/${id}`);
};

// 修改订单地址
export const updateOrderAddress = (id: number, addressId: number) => {
  return api.put(`/orders/user/orders/${id}/address`, { addressId });
};

// 商户：获取订单列表
export const getMerchantOrders = (params?: any) => {
  return api.get('/orders/merchant/orders', { params });
};

// 商户：更新订单状态
export const updateOrderStatus = (id: number, status: 'shipped' | 'completed') => {
  return api.patch(`/orders/merchant/orders/${id}/status`, { status });
};

// 商户：获取统计
export const getMerchantStats = (params?: any) => {
  return api.get('/orders/merchant/stats', { params });
};



