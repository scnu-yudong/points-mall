USE points_mall;
GO

/* =======================
   1. 插入测试商户
   ======================= */
IF NOT EXISTS (SELECT 1 FROM merchants WHERE phone = '13900139001')
BEGIN
    INSERT INTO merchants (phone, password, shop_name, shop_address, main_business)
    VALUES ('13900139001', '$2a$10$rOzJqJqJqJqJqJqJqJqJqO',
            N'精品数码店', N'北京市朝阳区中关村大街1号', N'电子产品、数码配件');
END
GO

IF NOT EXISTS (SELECT 1 FROM merchants WHERE phone = '13900139002')
BEGIN
    INSERT INTO merchants (phone, password, shop_name, shop_address, main_business)
    VALUES ('13900139002', '$2a$10$rOzJqJqJqJqJqJqJqJqJqO',
            N'时尚服装店', N'上海市浦东新区南京路100号', N'服装、配饰、鞋帽');
END
GO

IF NOT EXISTS (SELECT 1 FROM merchants WHERE phone = '13900139003')
BEGIN
    INSERT INTO merchants (phone, password, shop_name, shop_address, main_business)
    VALUES ('13900139003', '$2a$10$rOzJqJqJqJqJqJqJqJqJqO',
            N'生活用品超市', N'广州市天河区天河路200号', N'日用品、家居用品');
END
GO


/* =======================
   2. 获取商户 ID（此处禁止 GO）
   ======================= */
DECLARE @merchant1 INT;
DECLARE @merchant2 INT;
DECLARE @merchant3 INT;

SELECT @merchant1 = id FROM merchants WHERE phone = '13900139001';
SELECT @merchant2 = id FROM merchants WHERE phone = '13900139002';
SELECT @merchant3 = id FROM merchants WHERE phone = '13900139003';

-- 校验
SELECT @merchant1 AS merchant1, @merchant2 AS merchant2, @merchant3 AS merchant3;

-- 清理旧商品
DELETE FROM products
WHERE merchant_id IN (@merchant1, @merchant2, @merchant3);


/* =======================
   3. 插入商品数据
   ======================= */

-- 商户1：数码
INSERT INTO products (merchant_id, name, description, price, stock, sales_count, status, ship_address, image_url) VALUES
(@merchant1, N'iPhone 15 Pro Max', N'最新款苹果手机，256GB存储', 50000, 20, 15, 'on_shelf', N'北京市朝阳区',
 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400'),
(@merchant1, N'MacBook Pro 14英寸', N'M3芯片，16GB内存', 80000, 10, 8, 'on_shelf', N'北京市朝阳区',
 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=400'),
(@merchant1, N'AirPods Pro 2代', N'主动降噪无线耳机', 2000, 50, 35, 'on_shelf', N'北京市朝阳区',
 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=400');

-- 商户2：服装
INSERT INTO products (merchant_id, name, description, price, stock, sales_count, status, ship_address, image_url) VALUES
(@merchant2, N'经典牛仔裤', N'纯棉修身牛仔裤', 800, 100, 65, 'on_shelf', N'上海市浦东新区',
 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400'),
(@merchant2, N'纯棉T恤', N'舒适透气', 500, 200, 120, 'on_shelf', N'上海市浦东新区',
 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400'),
(@merchant2, N'运动鞋', N'轻便防滑', 1200, 80, 45, 'on_shelf', N'上海市浦东新区',
 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400');

-- 商户3：生活用品
INSERT INTO products (merchant_id, name, description, price, stock, sales_count, status, ship_address, image_url) VALUES
(@merchant3, N'保温杯', N'24小时保温', 200, 150, 88, 'on_shelf', N'广州市天河区',
 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400'),
(@merchant3, N'蓝牙音箱', N'防水便携', 800, 80, 45, 'on_shelf', N'广州市天河区',
 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400'),
(@merchant3, N'台灯', N'护眼LED台灯', 350, 120, 70, 'on_shelf', N'广州市天河区',
 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400');


PRINT N'测试商品数据添加完成！';
PRINT N'商品插入成功';
