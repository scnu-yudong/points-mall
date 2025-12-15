import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import './Layout.css';

export default function Layout() {
  const { token, user, userType, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuth();
    navigate('/');
  };

  return (
    <div className="layout">
      <header className="header">
        <div className="container">
          <div className="header-content">
            <Link to="/" className="logo">
              <h1>积分商城</h1>
            </Link>
            <nav className="nav">
              <Link to="/">商品</Link>
              {token && userType === 'user' && (
                <>
                  <Link to="/cart">购物车</Link>
                  <Link to="/orders">订单</Link>
                  <Link to="/profile">个人中心</Link>
                </>
              )}
              {token && userType === 'merchant' && (
                <Link to="/merchant">商户中心</Link>
              )}
            </nav>
            <div className="user-info">
              {token ? (
                <>
                  {userType === 'user' && user && (
                    <span className="points">积分: {user.points}</span>
                  )}
                  <span className="username">{user?.nickname || user?.phone}</span>
                  <button onClick={handleLogout} className="btn btn-secondary">退出</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-secondary">登录</Link>
                  <Link to="/register" className="btn btn-primary">注册</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}



