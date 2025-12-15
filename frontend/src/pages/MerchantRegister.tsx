import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerMerchant } from '../services/auth';
import { useAuthStore } from '../store/authStore';
import './Auth.css';

export default function MerchantRegister() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('两次密码输入不一致');
      return;
    }

    try {
      const response = await registerMerchant(phone, password, confirmPassword, shopName);
      if (response.success) {
        setAuth(response.data.token, response.data.merchant, 'merchant');
        navigate('/merchant');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || '注册失败');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>商户注册</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>手机号</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              placeholder="请输入手机号"
            />
          </div>
          <div className="form-group">
            <label>店铺名称</label>
            <input
              type="text"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              required
              placeholder="请输入店铺名称"
            />
          </div>
          <div className="form-group">
            <label>密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="请输入密码"
            />
          </div>
          <div className="form-group">
            <label>确认密码</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="请再次输入密码"
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            注册
          </button>
        </form>
        <div className="auth-links">
          <Link to="/merchant/login">已有账号？立即登录</Link>
        </div>
      </div>
    </div>
  );
}



