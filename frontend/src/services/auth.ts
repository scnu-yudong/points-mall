import api from './api';

export interface User {
  id: number;
  phone: string;
  nickname?: string;
  points: number;
}

export interface LoginResponse {
  success: boolean;
  data: {
    token: string;
    user: User;
  };
}

// 用户注册
export const registerUser = (phone: string, password: string, confirmPassword: string) => {
  return api.post('/auth/user/register', { phone, password, confirmPassword });
};

// 用户登录
export const loginUser = (phone: string, password: string): Promise<LoginResponse> => {
  return api.post('/auth/user/login', { phone, password });
};

// 商户注册
export const registerMerchant = (phone: string, password: string, confirmPassword: string, shopName: string) => {
  return api.post('/auth/merchant/register', { phone, password, confirmPassword, shopName });
};

// 商户登录
export const loginMerchant = (phone: string, password: string) => {
  return api.post('/auth/merchant/login', { phone, password });
};

// 获取用户信息
export const getUserInfo = () => {
  return api.get('/auth/user/info');
};

// 更新用户信息
export const updateUserInfo = (data: any) => {
  return api.put('/auth/user/info', data);
};

// 获取地址列表
export const getAddresses = () => {
  return api.get('/auth/user/addresses');
};

// 添加地址
export const addAddress = (data: any) => {
  return api.post('/auth/user/addresses', data);
};

// 更新地址
export const updateAddress = (id: number, data: any) => {
  return api.put(`/auth/user/addresses/${id}`, data);
};

// 删除地址
export const deleteAddress = (id: number) => {
  return api.delete(`/auth/user/addresses/${id}`);
};



