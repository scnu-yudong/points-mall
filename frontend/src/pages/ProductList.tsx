import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../services/product';
import './ProductList.css';

interface Product {
  id: number;
  name: string;
  price: number;
  imageUrl?: string;
  salesCount: number;
  merchant: {
    shopName: string;
  };
}

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [sort, setSort] = useState('created_at');
  const [order, setOrder] = useState('DESC');

  useEffect(() => {
    loadProducts();
  }, [sort, order, keyword]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await getProducts({
        page: 1,
        pageSize: 20,
        sort,
        order,
        keyword: keyword || undefined,
      });
      if (response.success) {
        setProducts(response.data.products);
      }
    } catch (error) {
      console.error('加载商品失败', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    loadProducts();
  };

  return (
    <div className="container">
      <div className="product-list-header">
        <h1>商品列表</h1>
        <div className="search-bar">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索商品..."
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch} className="btn btn-primary">搜索</button>
        </div>
        <div className="sort-controls">
          <label>排序：</label>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="created_at">发布时间</option>
            <option value="sales_count">销量</option>
            <option value="price">价格</option>
          </select>
          <select value={order} onChange={(e) => setOrder(e.target.value)}>
            <option value="DESC">降序</option>
            <option value="ASC">升序</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center">加载中...</div>
      ) : products.length === 0 ? (
        <div className="text-center">暂无商品</div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <Link key={product.id} to={`/products/${product.id}`} className="product-card">
              <div className="product-image">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} />
                ) : (
                  <div className="placeholder-image">暂无图片</div>
                )}
              </div>
              <div className="product-info">
                <h3>{product.name}</h3>
                <div className="product-meta">
                  <span className="price">{product.price} 积分</span>
                  <span className="sales">销量: {product.salesCount}</span>
                </div>
                <div className="merchant-name">{product.merchant.shopName}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}



