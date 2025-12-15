import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCart, updateCartItem, removeFromCart, clearCart, createOrder } from '../services/cart';
import { getAddresses } from '../services/auth';
import './Cart.css';

export default function Cart() {
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [cartResponse, addressResponse] = await Promise.all([
        getCart(),
        getAddresses(),
      ]);
      if (cartResponse.success) {
        setCartItems(cartResponse.data.items);
        setSelectedItems(cartResponse.data.items.map((item: any) => item.id));
      }
      if (addressResponse.success) {
        setAddresses(addressResponse.data);
        const defaultAddr = addressResponse.data.find((a: any) => a.isDefault);
        if (defaultAddr) setSelectedAddress(defaultAddr.id);
      }
    } catch (error) {
      console.error('加载失败', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = async (id: number, quantity: number) => {
    try {
      await updateCartItem(id, quantity);
      loadData();
    } catch (error) {
      console.error('更新失败', error);
    }
  };

  const handleRemove = async (id: number) => {
    if (confirm('确定要删除吗？')) {
      try {
        await removeFromCart(id);
        loadData();
      } catch (error) {
        console.error('删除失败', error);
      }
    }
  };

  const handleCreateOrder = async () => {
    if (!selectedAddress) {
      alert('请选择收货地址');
      return;
    }
    if (selectedItems.length === 0) {
      alert('请选择要购买的商品');
      return;
    }

    try {
      const response = await createOrder(selectedItems, selectedAddress);
      if (response.success) {
        navigate(`/orders/${response.data.order.id}`);
      }
    } catch (error: any) {
      alert(error.response?.data?.message || '创建订单失败');
    }
  };

  const totalPoints = cartItems
    .filter((item) => selectedItems.includes(item.id))
    .reduce((sum, item) => sum + item.quantity * item.product.price, 0);

  if (loading) return <div className="container text-center">加载中...</div>;

  return (
    <div className="container">
      <h1>购物车</h1>
      {cartItems.length === 0 ? (
        <div className="text-center">购物车为空</div>
      ) : (
        <>
          <div className="cart-items">
            {cartItems.map((item) => (
              <div key={item.id} className="cart-item">
                <input
                  type="checkbox"
                  checked={selectedItems.includes(item.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedItems([...selectedItems, item.id]);
                    } else {
                      setSelectedItems(selectedItems.filter((id) => id !== item.id));
                    }
                  }}
                />
                <div className="cart-item-info">
                  <h3>{item.product.name}</h3>
                  <div className="cart-item-price">{item.product.price} 积分</div>
                </div>
                <div className="cart-item-quantity">
                  <button onClick={() => handleQuantityChange(item.id, item.quantity - 1)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => handleQuantityChange(item.id, item.quantity + 1)}>+</button>
                </div>
                <div className="cart-item-total">
                  {item.quantity * item.product.price} 积分
                </div>
                <button onClick={() => handleRemove(item.id)} className="btn btn-danger">
                  删除
                </button>
              </div>
            ))}
          </div>
          <div className="cart-summary">
            <div className="address-selection">
              <h3>选择收货地址</h3>
              {addresses.length === 0 ? (
                <p>请先添加收货地址</p>
              ) : (
                <select
                  value={selectedAddress || ''}
                  onChange={(e) => setSelectedAddress(Number(e.target.value))}
                >
                  <option value="">请选择地址</option>
                  {addresses.map((addr) => (
                    <option key={addr.id} value={addr.id}>
                      {addr.receiverName} - {addr.province} {addr.city} {addr.district} {addr.detailAddress}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div className="cart-total">
              <div className="total-info">
                <span>总计：</span>
                <span className="total-points">{totalPoints} 积分</span>
              </div>
              <button
                onClick={handleCreateOrder}
                className="btn btn-primary"
                disabled={!selectedAddress || selectedItems.length === 0}
              >
                生成订单
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}



