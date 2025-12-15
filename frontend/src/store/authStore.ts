import { create } from 'zustand';

interface User {
  id: number;
  phone: string;
  nickname?: string;
  points: number;
}

interface AuthState {
  token: string | null;
  user: User | null;
  userType: 'user' | 'merchant' | null;
  setAuth: (token: string, user: User, userType: 'user' | 'merchant') => void;
  clearAuth: () => void;
  updateUser: (user: Partial<User>) => void;
}

// 从localStorage加载初始状态
const loadFromStorage = () => {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const userType = localStorage.getItem('userType') as 'user' | 'merchant' | null;
  return {
    token,
    user: userStr ? JSON.parse(userStr) : null,
    userType,
  };
};

export const useAuthStore = create<AuthState>((set) => ({
  ...loadFromStorage(),
  setAuth: (token, user, userType) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('userType', userType);
    set({ token, user, userType });
  },
  clearAuth: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userType');
    set({ token: null, user: null, userType: null });
  },
  updateUser: (updates) => {
    set((state) => {
      const updatedUser = state.user ? { ...state.user, ...updates } : null;
      if (updatedUser) {
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
      return {
        user: updatedUser,
      };
    });
  },
}));

