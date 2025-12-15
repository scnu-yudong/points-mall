import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getOrderDetail } from '../services/order';
import { payOrder, cancelOrder } from '../services/cart';
import { useAuthStore } from '../store/authStore';
import './OrderDetail.css';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { updateUser } = useAuthStore();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    try {
      const response = await getOrderDetail(Number(id));
      if (response.success) {
        setOrder(response.data);
      }
    } catch (error) {
      console.error('加载订单失败', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async () => {
    if (!confirm('确定要支付吗？')) return;

    try {
      const response = await payOrder(Number(id));
      if (response.success) {
        updateUser({ points: response.data.remainingPoints });
        loadOrder();
        alert('支付成功！');
      }
    } catch (error: any) {
      alert(error.response?.data?.message || '支付失败');
    }
  };

  const handleCancel = async () => {
    if (!confirm('确定要取消订单吗？')) return;

    try {
      const response = await cancelOrder(Number(id));
      if (response.success) {
        alert('订单已取消');
        navigate('/orders');
      }
    } catch (error: any) {
      alert(error.response?.data?.message || '取消失败');
    }
  };

  if (loading) return <div className="container text-center">加载中...</div>;
  if (!order) return <div className="container text-center">订单不存在</div>;

  return (
    <div className="container">
      <div className="order-detail">
        <div className="order-header">
          <h1>订单详情</h1>
          <span className={`status status-${order.status}`}>
            {order.status === 'pending' && '待支付'}
            {order.status === 'paid' && '已支付'}
            {order.status === 'shipped' && '已发货'}
            {order.status === 'completed' && '已完成'}
            {order.status === 'cancelled' && '已取消'}
          </span>
        </div>
        <div className="order-info">
          <p>订单号: {order.orderNo}</p>
          <p>总积分: <strong>{order.totalPoints}</strong></p>
          <p>创建时间: {new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <div className="order-items">
          <h3>商品列表</h3>
          {order.orderItems?.map((item: any) => (
            <div key={item.id} className="order-item">
              <span>{item.productName}</span>
              <span>数量: {item.quantity}</span>
              <span>{item.subtotal} 积分</span>
            </div>
          ))}
        </div>
        {order.address && (
          <div className="order-address">
            <h3>收货地址</h3>
            <p>
              {order.address.receiverName} {order.address.receiverPhone}
              <br />
              {order.address.province} {order.address.city} {order.address.district} {order.address.detailAddress}
            </p>
          </div>
        )}
        <div className="order-actions">
          {order.status === 'pending' && (
            <>
              <button onClick={handlePay} className="btn btn-primary">支付</button>
              <button onClick={handleCancel} className="btn btn-danger">取消订单</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

