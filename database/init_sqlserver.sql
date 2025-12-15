-- 积分商城系统数据库初始化脚本 (SQL Server版本)

-- 创建数据库
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'points_mall')
BEGIN
    CREATE DATABASE points_mall;
END
GO

USE points_mall;
GO

-- 用户表（客户端用户）
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'users')
BEGIN
    CREATE TABLE users (
        id INT PRIMARY KEY IDENTITY(1,1),
        phone NVARCHAR(11) UNIQUE NOT NULL,
        password NVARCHAR(255) NOT NULL,
        nickname NVARCHAR(50) NULL,
        gender NVARCHAR(10) DEFAULT 'other' CHECK (gender IN ('male', 'female', 'other')),
        birthday DATE NULL,
        signature NVARCHAR(200) NULL,
        points INT DEFAULT 0,
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE()
    );
    CREATE INDEX idx_phone ON users(phone);
END
GO

-- 商户表
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'merchants')
BEGIN
    CREATE TABLE merchants (
        id INT PRIMARY KEY IDENTITY(1,1),
        phone NVARCHAR(11) UNIQUE NOT NULL,
        password NVARCHAR(255) NOT NULL,
        nickname NVARCHAR(50) NULL,
        shop_name NVARCHAR(100) NOT NULL,
        shop_address NVARCHAR(200) NULL,
        main_business NVARCHAR(200) NULL,
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE()
    );
    CREATE INDEX idx_phone ON merchants(phone);
END
GO

-- 收货地址表
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'addresses')
BEGIN
    CREATE TABLE addresses (
        id INT PRIMARY KEY IDENTITY(1,1),
        user_id INT NOT NULL,
        receiver_name NVARCHAR(50) NOT NULL,
        receiver_phone NVARCHAR(11) NOT NULL,
        province NVARCHAR(50) NOT NULL,
        city NVARCHAR(50) NOT NULL,
        district NVARCHAR(50) NOT NULL,
        detail_address NVARCHAR(200) NOT NULL,
        is_default BIT DEFAULT 0,
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX idx_user_id ON addresses(user_id);
END
GO

-- 商品表
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'products')
BEGIN
    CREATE TABLE products (
        id INT PRIMARY KEY IDENTITY(1,1),
        merchant_id INT NOT NULL,
        name NVARCHAR(100) NOT NULL,
        description NVARCHAR(MAX) NULL,
        attributes NVARCHAR(MAX) NULL,
        price INT NOT NULL,
        stock INT NOT NULL DEFAULT 0,
        sales_count INT DEFAULT 0,
        status NVARCHAR(20) DEFAULT 'off_shelf' CHECK (status IN ('on_shelf', 'off_shelf')),
        ship_address NVARCHAR(200) NULL,
        image_url NVARCHAR(500) NULL,
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (merchant_id) REFERENCES merchants(id) ON DELETE CASCADE
    );
    CREATE INDEX idx_merchant_id ON products(merchant_id);
    CREATE INDEX idx_status ON products(status);
    CREATE INDEX idx_created_at ON products(created_at);
    CREATE INDEX idx_sales_count ON products(sales_count);
    CREATE INDEX idx_price ON products(price);
END
GO

-- 积分记录表
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'point_records')
BEGIN
    CREATE TABLE point_records (
        id INT PRIMARY KEY IDENTITY(1,1),
        user_id INT NOT NULL,
        amount INT NOT NULL,
        type NVARCHAR(20) NOT NULL CHECK (type IN ('recharge', 'consume', 'refund')),
        description NVARCHAR(200) NULL,
        related_order_id INT NULL,
        created_at DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX idx_user_id ON point_records(user_id);
    CREATE INDEX idx_created_at ON point_records(created_at);
END
GO

-- 购物车表
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'cart_items')
BEGIN
    CREATE TABLE cart_items (
        id INT PRIMARY KEY IDENTITY(1,1),
        user_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        UNIQUE (user_id, product_id)
    );
    CREATE INDEX idx_user_id ON cart_items(user_id);
END
GO

-- 订单表
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'orders')
BEGIN
    CREATE TABLE orders (
        id INT PRIMARY KEY IDENTITY(1,1),
        order_no NVARCHAR(32) UNIQUE NOT NULL,
        user_id INT NOT NULL,
        address_id INT NOT NULL,
        total_points INT NOT NULL,
        status NVARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'shipped', 'completed', 'cancelled')),
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE(),
        paid_at DATETIME2 NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (address_id) REFERENCES addresses(id)
    );
    CREATE INDEX idx_user_id ON orders(user_id);
    CREATE INDEX idx_order_no ON orders(order_no);
    CREATE INDEX idx_status ON orders(status);
END
GO

-- 订单详情表
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'order_items')
BEGIN
    CREATE TABLE order_items (
        id INT PRIMARY KEY IDENTITY(1,1),
        order_id INT NOT NULL,
        product_id INT NOT NULL,
        product_name NVARCHAR(100) NOT NULL,
        product_price INT NOT NULL,
        quantity INT NOT NULL,
        subtotal INT NOT NULL,
        created_at DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id)
    );
    CREATE INDEX idx_order_id ON order_items(order_id);
END
GO

