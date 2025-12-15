import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginMerchant } from '../services/auth';
import { useAuthStore } from '../store/authStore';
import './Auth.css';

export default function MerchantLogin() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const response = await loginMerchant(phone, password);
      if (response.success) {
        setAuth(response.data.token, response.data.merchant, 'merchant');
        navigate('/merchant');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || '登录失败');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>商户登录</h2>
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
            <label>密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="请输入密码"
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            登录
          </button>
        </form>
        <div className="auth-links">
          <Link to="/merchant/register">还没有账号？立即注册</Link>
          <Link to="/login">用户登录</Link>
        </div>
      </div>
    </div>
  );
}



