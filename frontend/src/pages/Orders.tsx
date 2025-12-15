import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getOrders } from '../services/order';
import './Orders.css';

export default function Orders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const response = await getOrders();
      if (response.success) {
        setOrders(response.data.orders);
      }
    } catch (error) {
      console.error('加载订单失败', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusText = (status: string) => {
    const statusMap: any = {
      pending: '待支付',
      paid: '已支付',
      shipped: '已发货',
      completed: '已完成',
      cancelled: '已取消',
    };
    return statusMap[status] || status;
  };

  if (loading) return <div className="container text-center">加载中...</div>;

  return (
    <div className="container">
      <h1>我的订单</h1>
      {orders.length === 0 ? (
        <div className="text-center">暂无订单</div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <Link key={order.id} to={`/orders/${order.id}`} className="order-card">
              <div className="order-header">
                <span>订单号: {order.orderNo}</span>
                <span className={`status status-${order.status}`}>
                  {getStatusText(order.status)}
                </span>
              </div>
              <div className="order-info">
                <span>总积分: {order.totalPoints}</span>
                <span>创建时间: {new Date(order.createdAt).toLocaleString()}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}



