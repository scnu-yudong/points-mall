-- 测试数据脚本
-- 在初始化数据库后运行此脚本添加测试数据

USE points_mall;

-- 插入测试用户（密码都是 123456）
-- 密码哈希: $2a$10$rOzJqJqJqJqJqJqJqJqJqO (bcrypt hash of "123456")
INSERT INTO users (phone, password, nickname, points) VALUES
('13800138001', '$2a$10$rOzJqJqJqJqJqJqJqJqJqO', '测试用户1', 10000),
('13800138002', '$2a$10$rOzJqJqJqJqJqJqJqJqJqO', '测试用户2', 5000);

-- 插入测试商户（密码都是 123456）
INSERT INTO merchants (phone, password, shop_name, shop_address, main_business) VALUES
('13900139001', '$2a$10$rOzJqJqJqJqJqJqJqJqJqO', '测试店铺1', '北京市朝阳区', '电子产品'),
('13900139002', '$2a$10$rOzJqJqJqJqJqJqJqJqJqO', '测试店铺2', '上海市浦东新区', '服装配饰');

-- 注意：实际密码需要使用bcrypt加密，这里只是示例
-- 实际使用时，应该通过注册接口创建用户，或者使用以下方式生成正确的哈希：
-- 在Node.js中: const bcrypt = require('bcryptjs'); const hash = await bcrypt.hash('123456', 10);

-- 插入测试商品
INSERT INTO products (merchant_id, name, description, price, stock, sales_count, status, ship_address) VALUES
(1, 'iPhone 15 Pro', '最新款苹果手机', 50000, 10, 5, 'on_shelf', '北京市朝阳区'),
(1, 'MacBook Pro', '高性能笔记本电脑', 80000, 5, 2, 'on_shelf', '北京市朝阳区'),
(1, 'AirPods Pro', '无线降噪耳机', 2000, 20, 10, 'on_shelf', '北京市朝阳区'),
(2, '时尚T恤', '纯棉舒适T恤', 500, 50, 30, 'on_shelf', '上海市浦东新区'),
(2, '牛仔裤', '经典款牛仔裤', 800, 30, 15, 'on_shelf', '上海市浦东新区'),
(2, '运动鞋', '舒适运动鞋', 1200, 25, 8, 'on_shelf', '上海市浦东新区');

-- 插入测试收货地址
INSERT INTO addresses (user_id, receiver_name, receiver_phone, province, city, district, detail_address, is_default) VALUES
(1, '张三', '13800138001', '北京市', '北京市', '朝阳区', '某某街道123号', TRUE),
(1, '李四', '13800138001', '上海市', '上海市', '浦东新区', '某某路456号', FALSE);

