[3 tools called]

# 🎯 积分商城系统 (Points Mall System)

> 一个完整的电商积分兑换平台，支持多角色用户管理、商品交易、订单处理等完整功能

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18+-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![SQL Server](https://img.shields.io/badge/SQL%20Server-2019+-red.svg)](https://www.microsoft.com/sql-server)

## ✨ 项目特色

- 🛒 **完整电商流程** - 从注册到下单的完整购物体验
- 👥 **多角色体系** - 游客、普通用户、商户三类角色
- 🔐 **安全认证** - JWT Token认证，密码加密存储
- 📱 **响应式设计** - 支持各种设备访问
- 🎨 **现代化UI** - 基于React的优雅用户界面
- 🚀 **高性能架构** - 前后端分离，RESTful API设计

## 📋 功能特性

### 👤 用户功能
- ✅ 用户注册/登录（手机号+密码）
- ✅ 个人信息管理（昵称、性别、生日、签名）
- ✅ 收货地址管理（增删改查、设置默认）
- ✅ 积分账户管理（余额查询、充值记录）

### 🛍️ 购物功能
- ✅ 商品浏览（分页、排序、搜索）
- ✅ 商品详情查看
- ✅ 购物车管理（添加、修改、删除、清空）
- ✅ 订单生成与支付
- ✅ 订单状态跟踪

### 🏪 商户功能
- ✅ 商户注册/登录
- ✅ 店铺信息管理
- ✅ 商品管理（增删改查、上架下架）
- ✅ 销量统计与库存监控
- ✅ 订单处理与发货管理

### 🔧 技术特性
- ✅ MVC架构设计
- ✅ TypeScript类型安全
- ✅ Sequelize ORM数据访问
- ✅ JWT身份认证
- ✅ 事务数据一致性
- ✅ 错误处理与日志记录

## 🛠️ 技术栈

### 前端技术栈
- **React 18** - 用户界面框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **CSS Modules** - 样式管理
- **React Router** - 路由管理
- **Axios** - HTTP客户端

### 后端技术栈
- **Node.js 18** - JavaScript运行时
- **Express.js** - Web框架
- **TypeScript** - 类型安全
- **Sequelize** - ORM框架
- **JWT** - 身份认证
- **bcryptjs** - 密码加密

### 数据库
- **SQL Server 2019+** - 关系型数据库
- **SSMS** - 数据库管理工具

### 开发工具
- **Git** - 版本控制
- **ESLint** - 代码规范
- **Prettier** - 代码格式化

## 🚀 快速开始

### 📋 环境要求
- **操作系统**: Windows 10/11
- **Node.js**: 18.0+
- **SQL Server**: 2019+
- **内存**: 4GB+
- **磁盘空间**: 5GB+

### ⚡ 一键启动（推荐）

**Windows用户** - 双击运行项目根目录的 `start.bat` 文件

**或手动执行**：
```bash
# 克隆项目（如果还没有）
git clone <your-repo-url> fanzhan
cd fanzhan

# 运行一键启动脚本
./start.bat
```

### 🔧 手动配置步骤

#### 1. 环境准备
```bash
# 安装Node.js (从 https://nodejs.org 下载)
# 安装SQL Server (从 https://www.microsoft.com/sql-server 下载)
# 安装SSMS (SQL Server Management Studio)
```

#### 2. 安装依赖
```bash
# 后端依赖
cd backend
npm install

# 前端依赖
cd ../frontend
npm install
```

#### 3. 数据库配置
```sql
-- 在SSMS中创建数据库
CREATE DATABASE points_mall;
```

#### 4. 初始化数据
```bash
# 运行数据库初始化脚本
sqlcmd -S localhost -U sa -P your_password -d points_mall -i database/init_sqlserver.sql

# 添加测试商品数据
sqlcmd -S localhost -U sa -P your_password -d points_mall -i database/test_products_sqlserver.sql
```

#### 5. 环境变量配置
```bash
# 复制环境配置
cd backend
copy env.example .env

# 编辑.env文件，修改数据库密码
```

#### 6. 启动服务
```bash
# 终端1：启动后端
cd backend
npm run dev

# 终端2：启动前端
cd frontend
npm run dev
```

#### 7. 访问应用
- **前端界面**: http://localhost:5173
- **后端API**: http://localhost:3000
- **健康检查**: http://localhost:3000/health

## 📁 项目结构

```
fanzhan/
├── backend/                    # 后端服务 (Node.js + Express)
│   ├── src/
│   │   ├── components/         # 业务组件
│   │   │   ├── auth/          # 用户认证与个人信息
│   │   │   ├── product/       # 商品与积分管理
│   │   │   ├── cart/          # 购物车与订单交互
│   │   │   └── order/         # 订单与商户运营
│   │   ├── models/            # Sequelize数据模型
│   │   ├── middleware/        # 中间件
│   │   ├── utils/             # 工具函数
│   │   └── app.ts             # 应用入口
│   ├── env.example           # 环境配置模板
│   └── package.json
├── frontend/                   # 前端应用 (React)
│   ├── src/
│   │   ├── components/        # 可复用组件
│   │   ├── pages/            # 页面组件
│   │   ├── services/         # API服务层
│   │   ├── store/            # 状态管理
│   │   └── App.tsx           # 应用入口
│   └── package.json
├── database/                   # 数据库脚本
│   ├── init_sqlserver.sql    # 数据库初始化
│   └── test_products_sqlserver.sql # 测试数据
├── docs/                      # 项目文档
│   ├── API.md                # API接口文档
│   └── DEPLOYMENT.md         # 部署说明
├── start.bat                 # 一键启动脚本
└── README.md                 # 项目说明
```

## 👥 团队分工

### 🧑‍💻 成员1：用户认证与个人信息组件
**负责范围**：
- 用户/商户注册登录系统
- 个人信息管理（昵称、性别、生日等）
- 收货地址管理（增删改查、默认地址）
- 信息同步机制

### 🛍️ 成员2：商品与积分组件
**负责范围**：
- 商品浏览/搜索/排序功能
- 商品详情展示
- 积分充值系统
- 商户商品管理（CRUD、上架下架）
- 库存和销量统计

### 🛒 成员3：购物车与订单交互组件
**负责范围**：
- 购物车管理（添加、修改、删除、清空）
- 订单生成流程
- 支付和取消订单
- 库存和积分联动

### 📊 成员4：订单与商户运营组件
**负责范围**：
- 订单详情查看和管理
- 订单状态流转
- 商户运营数据统计
- 商品销量同步

## 🎮 使用指南

### 测试账号
运行测试数据脚本后，可以使用以下账号：

**普通用户**：
- 手机号：13800138001
- 密码：123456

**商户账号**：
- 手机号：13900139001
- 密码：123456

### 核心功能演示

1. **注册登录** → 访问首页注册新用户
2. **浏览商品** → 查看商品列表和详情
3. **添加购物车** → 在商品详情页点击"加入购物车"
4. **购物车管理** → 查看和修改购物车商品
5. **生成订单** → 选择地址并生成订单
6. **支付订单** → 使用积分支付订单
7. **商户管理** → 登录商户账号管理商品

## 📚 文档资源

- **[需求分析文档](需求分析文档.md)** - 详细的需求分析和功能设计
- **[数据库设计文档](数据库设计文档.md)** - 数据库表结构和关系设计
- **[API接口文档](docs/API.md)** - 完整的API接口说明
- **[部署说明文档](docs/DEPLOYMENT.md)** - 生产环境部署指南
- **[项目介绍](项目介绍.md)** - 项目功能和技术亮点介绍

## 🔧 开发指南

### 代码规范
```bash
# 运行代码检查
npm run lint

# 格式化代码
npm run format
```

### 提交规范
```bash
# 提交前检查
npm run pre-commit

# 提交格式
git commit -m "feat: 添加用户登录功能"
```

### API开发
- 遵循RESTful设计原则
- 使用JWT进行身份认证
- 返回统一格式的响应数据
- 完整的错误处理机制

## 🚀 部署说明

### 生产环境要求
- Node.js 18+
- SQL Server 2019+
- PM2进程管理器
- Nginx反向代理

### 部署步骤
```bash
# 1. 服务器环境配置
# 2. 代码部署
# 3. 数据库迁移
# 4. 环境变量配置
# 5. PM2进程管理
# 6. Nginx配置
```

详见 **[部署说明文档](docs/DEPLOYMENT.md)**

## 🤝 贡献指南

1. Fork项目到自己的仓库
2. 创建功能分支：`git checkout -b feature/新功能`
3. 提交代码：`git commit -m 'feat: 添加新功能'`
4. 推送分支：`git push origin feature/新功能`
5. 创建Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 📞 联系我们

如有问题或建议，请通过以下方式联系：
- 项目Issues
- 团队成员沟通

---

## 🎉 项目展示

这是一个完整的商业级电商积分兑换平台，具备现代Web应用的所有特性：

- ✅ **用户体验** - 流畅的购物流程和优雅的界面设计
- ✅ **技术架构** - 前后端分离、类型安全、模块化设计
- ✅ **业务完整** - 涵盖电商核心功能和运营需求
- ✅ **代码质量** - TypeScript + ESLint + 最佳实践
- ✅ **文档完善** - 需求、设计、API、部署文档齐全

**🚀 快来体验这个强大的积分商城系统吧！**