import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { getMerchantProducts, createProduct, updateProduct, toggleProductStatus, deleteProduct, getProductStats } from '../services/product';
import { getMerchantOrders, updateOrderStatus, getMerchantStats } from '../services/order';
import './MerchantDashboard.css';

function ProductManagement() {
  const [products, setProducts] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    shipAddress: '',
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await getMerchantProducts();
      if (response.success) {
        setProducts(response.data.products);
      }
    } catch (error) {
      console.error('加载失败', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, formData);
      } else {
        await createProduct(formData);
      }
      setShowForm(false);
      setEditingProduct(null);
      setFormData({ name: '', description: '', price: '', stock: '', shipAddress: '' });
      loadProducts();
    } catch (error: any) {
      alert(error.response?.data?.message || '操作失败');
    }
  };

  const handleToggleStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'on_shelf' ? 'off_shelf' : 'on_shelf';
    try {
      await toggleProductStatus(id, newStatus);
      loadProducts();
    } catch (error: any) {
      alert(error.response?.data?.message || '操作失败');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除吗？')) return;
    try {
      await deleteProduct(id);
      loadProducts();
    } catch (error: any) {
      alert(error.response?.data?.message || '删除失败');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h2>商品管理</h2>
        <button onClick={() => { setShowForm(true); setEditingProduct(null); }} className="btn btn-primary">
          添加商品
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '20px' }}>
          <h3>{editingProduct ? '编辑商品' : '添加商品'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>商品名称</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>描述</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>
            <div className="form-group">
              <label>价格（积分）</label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>库存</label>
              <input
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>发货地址</label>
              <input
                type="text"
                value={formData.shipAddress}
                onChange={(e) => setFormData({ ...formData, shipAddress: e.target.value })}
              />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn btn-primary">保存</button>
              <button type="button" onClick={() => { setShowForm(false); setEditingProduct(null); }} className="btn btn-secondary">
                取消
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="products-list">
        {products.map((product) => (
          <div key={product.id} className="card">
            <h3>{product.name}</h3>
            <p>价格: {product.price} 积分 | 库存: {product.stock} | 销量: {product.salesCount}</p>
            <p>状态: {product.status === 'on_shelf' ? '上架' : '下架'}</p>
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button
                onClick={() => handleToggleStatus(product.id, product.status)}
                className="btn btn-primary"
              >
                {product.status === 'on_shelf' ? '下架' : '上架'}
              </button>
              <button
                onClick={() => {
                  setEditingProduct(product);
                  setFormData({
                    name: product.name,
                    description: product.description || '',
                    price: product.price.toString(),
                    stock: product.stock.toString(),
                    shipAddress: product.shipAddress || '',
                  });
                  setShowForm(true);
                }}
                className="btn btn-secondary"
              >
                编辑
              </button>
              {product.salesCount === 0 && (
                <button onClick={() => handleDelete(product.id)} className="btn btn-danger">
                  删除
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OrderManagement() {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const response = await getMerchantOrders();
      if (response.success) {
        setOrders(response.data.orders);
      }
    } catch (error) {
      console.error('加载失败', error);
    }
  };

  const handleUpdateStatus = async (id: number, status: 'shipped' | 'completed') => {
    try {
      await updateOrderStatus(id, status);
      loadOrders();
    } catch (error: any) {
      alert(error.response?.data?.message || '操作失败');
    }
  };

  return (
    <div>
      <h2>订单管理</h2>
      <div className="orders-list">
        {orders.map((order) => (
          <div key={order.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <p><strong>订单号:</strong> {order.orderNo}</p>
                <p><strong>状态:</strong> {order.status}</p>
                <p><strong>总积分:</strong> {order.totalPoints}</p>
              </div>
              <div>
                {order.status === 'paid' && (
                  <button onClick={() => handleUpdateStatus(order.id, 'shipped')} className="btn btn-primary">
                    发货
                  </button>
                )}
                {order.status === 'shipped' && (
                  <button onClick={() => handleUpdateStatus(order.id, 'completed')} className="btn btn-primary">
                    完成
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Statistics() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [productStats, orderStats] = await Promise.all([
        getProductStats(),
        getMerchantStats(),
      ]);
      if (productStats.success) {
        setStats({ ...productStats.data, ...orderStats.data });
      }
    } catch (error) {
      console.error('加载失败', error);
    }
  };

  if (!stats) return <div>加载中...</div>;

  return (
    <div>
      <h2>运营统计</h2>
      <div className="stats-grid">
        <div className="card">
          <h3>商品统计</h3>
          <p>总商品数: {stats.products?.total}</p>
          <p>上架: {stats.products?.onShelf}</p>
          <p>下架: {stats.products?.offShelf}</p>
        </div>
        <div className="card">
          <h3>销售统计</h3>
          <p>总销量: {stats.sales?.totalSales}</p>
          <p>总营收: {stats.sales?.totalRevenue} 积分</p>
          <p>总库存: {stats.sales?.totalStock}</p>
        </div>
      </div>
    </div>
  );
}

export default function MerchantDashboard() {
  const location = useLocation();

  return (
    <div className="container">
      <div className="merchant-layout">
        <aside className="merchant-sidebar">
          <h2>商户中心</h2>
          <nav>
            <Link to="/merchant" className={location.pathname === '/merchant' ? 'active' : ''}>
              商品管理
            </Link>
            <Link to="/merchant/orders" className={location.pathname === '/merchant/orders' ? 'active' : ''}>
              订单管理
            </Link>
            <Link to="/merchant/stats" className={location.pathname === '/merchant/stats' ? 'active' : ''}>
              运营统计
            </Link>
          </nav>
        </aside>
        <main className="merchant-main">
          <Routes>
            <Route index element={<ProductManagement />} />
            <Route path="orders" element={<OrderManagement />} />
            <Route path="stats" element={<Statistics />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}



