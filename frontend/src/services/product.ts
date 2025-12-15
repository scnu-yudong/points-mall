import api from './api';

// 获取商品列表
export const getProducts = (params?: {
  page?: number;
  pageSize?: number;
  sort?: string;
  order?: string;
  keyword?: string;
}) => {
  return api.get('/products', { params });
};

// 获取商品详情
export const getProductDetail = (id: number) => {
  return api.get(`/products/${id}`);
};

// 积分充值
export const rechargePoints = (amount: number, type: 'fixed' | 'custom', fixedIndex?: number) => {
  return api.post('/products/points/recharge', { amount, type, fixedIndex });
};

// 获取积分记录
export const getPointRecords = (page = 1, pageSize = 20) => {
  return api.get('/products/points/records', { params: { page, pageSize } });
};

// 商户：创建商品
export const createProduct = (data: any) => {
  return api.post('/products/merchant/products', data);
};

// 商户：获取商品列表
export const getMerchantProducts = (params?: any) => {
  return api.get('/products/merchant/products', { params });
};

// 商户：更新商品
export const updateProduct = (id: number, data: any) => {
  return api.put(`/products/merchant/products/${id}`, data);
};

// 商户：商品上架/下架
export const toggleProductStatus = (id: number, status: 'on_shelf' | 'off_shelf') => {
  return api.patch(`/products/merchant/products/${id}/status`, { status });
};

// 商户：删除商品
export const deleteProduct = (id: number) => {
  return api.delete(`/products/merchant/products/${id}`);
};

// 商户：获取统计
export const getProductStats = () => {
  return api.get('/products/merchant/stats');
};



