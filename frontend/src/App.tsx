import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Register from './pages/Register';
import MerchantLogin from './pages/MerchantLogin';
import MerchantRegister from './pages/MerchantRegister';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Profile from './pages/Profile';
import MerchantDashboard from './pages/MerchantDashboard';
import Layout from './components/Layout';

function PrivateRoute({ children, requireUserType }: { children: JSX.Element; requireUserType?: 'user' | 'merchant' }) {
  const { token, userType } = useAuthStore();
  
  if (!token) {
    return <Navigate to="/login" />;
  }
  
  if (requireUserType && userType !== requireUserType) {
    return <Navigate to="/" />;
  }
  
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/merchant/login" element={<MerchantLogin />} />
        <Route path="/merchant/register" element={<MerchantRegister />} />
        
        <Route path="/" element={<Layout />}>
          <Route index element={<ProductList />} />
          <Route path="products/:id" element={<ProductDetail />} />
          
          <Route path="cart" element={
            <PrivateRoute requireUserType="user">
              <Cart />
            </PrivateRoute>
          } />
          
          <Route path="orders" element={
            <PrivateRoute requireUserType="user">
              <Orders />
            </PrivateRoute>
          } />
          
          <Route path="orders/:id" element={
            <PrivateRoute requireUserType="user">
              <OrderDetail />
            </PrivateRoute>
          } />
          
          <Route path="profile" element={
            <PrivateRoute requireUserType="user">
              <Profile />
            </PrivateRoute>
          } />
          
          <Route path="merchant/*" element={
            <PrivateRoute requireUserType="merchant">
              <MerchantDashboard />
            </PrivateRoute>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;



