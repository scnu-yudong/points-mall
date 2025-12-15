-- 简单添加商品脚本 - 逐步执行
-- 在 SSMS 中，确保选择了 points_mall 数据库

USE points_mall;
GO

-- 步骤1：先创建一个商户（如果还没有）
IF NOT EXISTS (SELECT * FROM merchants WHERE phone = '13900139001')
BEGIN
    INSERT INTO merchants (phone, password, shop_name, shop_address, main_business)
    VALUES ('13900139001', 'test123', '测试店铺', '北京市', '电子产品');
    PRINT '商户创建成功';
END
ELSE
BEGIN
    PRINT '商户已存在';
END
GO

-- 步骤2：获取商户ID
DECLARE @merchant_id INT;
SELECT @merchant_id = id FROM merchants WHERE phone = '13900139001';
PRINT '商户ID: ' + CAST(@merchant_id AS VARCHAR(10));
GO

-- 步骤3：添加商品（使用获取到的商户ID）
DECLARE @merchant_id INT;
SELECT @merchant_id = id FROM merchants WHERE phone = '13900139001';

-- 如果商户不存在，先创建
IF @merchant_id IS NULL
BEGIN
    INSERT INTO merchants (phone, password, shop_name, shop_address, main_business)
    VALUES ('13900139001', 'test123', '测试店铺', '北京市', '电子产品');
    SELECT @merchant_id = id FROM merchants WHERE phone = '13900139001';
END

-- 添加商品
INSERT INTO products (merchant_id, name, description, price, stock, sales_count, status, ship_address, image_url) VALUES
(@merchant_id, 'iPhone 15 Pro', '最新款苹果手机，256GB存储', 50000, 20, 15, 'on_shelf', '北京市', 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400'),
(@merchant_id, 'MacBook Pro', 'M3芯片，16GB内存，512GB SSD', 80000, 10, 8, 'on_shelf', '北京市', 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=400'),
(@merchant_id, 'AirPods Pro', '主动降噪，空间音频', 2000, 50, 35, 'on_shelf', '北京市', 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=400'),
(@merchant_id, 'iPad Air', 'M1芯片，10.9英寸，64GB', 35000, 15, 12, 'on_shelf', '北京市', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400'),
(@merchant_id, 'Apple Watch', '45mm，GPS+蜂窝网络', 3500, 30, 20, 'on_shelf', '北京市', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'),
(@merchant_id, '牛仔裤', '100%纯棉，修身版型', 800, 100, 65, 'on_shelf', '北京市', 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400'),
(@merchant_id, 'T恤', '舒适透气，多色可选', 500, 200, 120, 'on_shelf', '北京市', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400'),
(@merchant_id, '运动鞋', '轻便舒适，防滑耐磨', 1200, 80, 45, 'on_shelf', '北京市', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'),
(@merchant_id, '保温杯', '304不锈钢，24小时保温', 200, 150, 88, 'on_shelf', '北京市', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400'),
(@merchant_id, '蓝牙音箱', '360度环绕音效，防水设计', 800, 80, 45, 'on_shelf', '北京市', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400');

PRINT '商品添加完成！';
GO

-- 步骤4：检查结果
SELECT COUNT(*) as 商品总数 FROM products;
SELECT COUNT(*) as 上架商品数 FROM products WHERE status = 'on_shelf';
SELECT TOP 5 id, name, price, status FROM products;
GO



