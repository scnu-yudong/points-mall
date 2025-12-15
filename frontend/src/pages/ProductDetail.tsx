import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProductDetail } from '../services/product';
import { addToCart } from '../services/cart';
import { useAuthStore } from '../store/authStore';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const [product, setProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      const response = await getProductDetail(Number(id));
      if (response.success) {
        setProduct(response.data);
      }
    } catch (error) {
      console.error('加载商品失败', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const response = await addToCart(product.id, quantity);
      if (response.success) {
        setMessage('已添加到购物车');
        setTimeout(() => setMessage(''), 2000);
      }
    } catch (error: any) {
      setMessage(error.response?.data?.message || '添加失败');
      setTimeout(() => setMessage(''), 2000);
    }
  };

  if (loading) return <div className="container text-center">加载中...</div>;
  if (!product) return <div className="container text-center">商品不存在</div>;

  return (
    <div className="container">
      <div className="product-detail">
        <div className="product-detail-image">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} />
          ) : (
            <div className="placeholder-image">暂无图片</div>
          )}
        </div>
        <div className="product-detail-info">
          <h1>{product.name}</h1>
          <div className="product-price">{product.price} 积分</div>
          <div className="product-meta">
            <span>库存: {product.stock}</span>
            <span>销量: {product.salesCount}</span>
            <span>店铺: {product.merchant?.shopName}</span>
          </div>
          {product.description && (
            <div className="product-description">
              <h3>商品描述</h3>
              <p>{product.description}</p>
            </div>
          )}
          <div className="product-actions">
            <div className="quantity-control">
              <label>数量：</label>
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                min="1"
                max={product.stock}
              />
              <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button>
            </div>
            {message && <div className="message">{message}</div>}
            <button
              onClick={handleAddToCart}
              className="btn btn-primary"
              disabled={product.stock === 0}
            >
              {product.stock === 0 ? '库存不足' : '加入购物车'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}



