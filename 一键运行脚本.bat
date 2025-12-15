@echo off
chcp 65001 >nul
title 积分商城系统 - 一键启动脚本

echo.
echo ===============================================
echo       🎯 积分商城系统 - 一键启动脚本
echo ===============================================
echo.
echo 📋 此脚本将自动完成以下操作：
echo    ✅ 检查系统环境 (Node.js, SQL Server)
echo    ✅ 安装项目依赖
echo    ✅ 创建数据库和表结构
echo    ✅ 添加测试数据
echo    ⚠️  提示配置环境变量
echo    🚀 启动前后端服务
echo.
echo ===============================================
echo.

:: 检查是否在项目根目录
if not exist "backend" (
    echo ❌ 错误：请在项目根目录运行此脚本
    echo    脚本应该放在 fanzhan/ 目录下
    pause
    exit /b 1
)

if not exist "frontend" (
    echo ❌ 错误：前端目录不存在，请确保项目完整
    pause
    exit /b 1
)

echo ✅ 项目结构检查通过
echo.

:: ============================================================================
:: 步骤1: 检查Node.js
:: ============================================================================
echo [1/7] 🔍 检查Node.js...
node -v >nul 2>&1
if errorlevel 1 (
    echo ❌ 未检测到Node.js！
    echo.
    echo 📥 请按以下步骤安装：
    echo    1. 打开浏览器访问：https://nodejs.org/
    echo    2. 下载 "18.x.x LTS" 版本
    echo    3. 双击安装，全部默认设置
    echo    4. 安装完成后重新运行此脚本
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo ✅ Node.js 已安装: %NODE_VERSION%
echo.

:: ============================================================================
:: 步骤2: 检查npm
:: ============================================================================
echo [2/7] 🔍 检查npm...
npm -v >nul 2>&1
if errorlevel 1 (
    echo ❌ 未检测到npm！
    echo    npm通常随Node.js一起安装，请重新安装Node.js
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('npm -v') do set NPM_VERSION=%%i
echo ✅ npm 已安装: %NPM_VERSION%
echo.

:: ============================================================================
:: 步骤3: 检查SQL Server
:: ============================================================================
echo [3/7] 🔍 检查SQL Server...
sqlcmd -? >nul 2>&1
if errorlevel 1 (
    echo ❌ 未检测到SQL Server命令行工具！
    echo.
    echo 📥 请按以下步骤安装：
    echo    1. 下载SQL Server：https://www.microsoft.com/sql-server
    echo    2. 选择 "SQL Server 2019 Developer" 版本
    echo    3. 安装时选择 "Basic" 类型
    echo    4. 额外安装 SSMS：https://docs.microsoft.com/sql/ssms
    echo.
    echo ⚠️  安装完成后，请确保：
    echo    - SQL Server服务正在运行
    echo    - TCP/IP协议已启用 (SQL Server配置管理器)
    echo    - 记住sa用户的密码
    echo.
    pause
    exit /b 1
)
echo ✅ SQL Server 命令行工具已安装
echo.

:: ============================================================================
:: 步骤4: 安装后端依赖
:: ============================================================================
echo [4/7] 📦 安装后端依赖...
cd backend

if exist "node_modules" (
    echo ℹ️  后端依赖已存在，跳过安装
) else (
    echo 📥 正在安装后端依赖（可能需要几分钟）...
    echo    如果安装失败，请检查网络连接
    call npm install
    if errorlevel 1 (
        echo ❌ 后端依赖安装失败！
        echo    请检查网络连接后重试
        cd ..
        pause
        exit /b 1
    )
    echo ✅ 后端依赖安装成功
)

cd ..
echo.

:: ============================================================================
:: 步骤5: 安装前端依赖
:: ============================================================================
echo [5/7] 📦 安装前端依赖...
cd frontend

if exist "node_modules" (
    echo ℹ️  前端依赖已存在，跳过安装
) else (
    echo 📥 正在安装前端依赖（可能需要几分钟）...
    echo    如果安装失败，请检查网络连接
    call npm install
    if errorlevel 1 (
        echo ❌ 前端依赖安装失败！
        echo    请检查网络连接后重试
        cd ..
        pause
        exit /b 1
    )
    echo ✅ 前端依赖安装成功
)

cd ..
echo.

:: ============================================================================
:: 步骤6: 数据库初始化
:: ============================================================================
echo [6/7] 🗄️ 初始化数据库...

:: 检查.env文件
if not exist "backend\.env" (
    echo ⚠️  未找到环境配置文件
    echo 📝 正在创建环境配置模板...
    cd backend
    copy env.example .env
    cd ..
    echo ✅ 已创建 backend/.env 文件
)

echo 🗃️  正在创建数据库和表结构...
echo    如果失败，请检查SQL Server连接信息
echo.

:: 执行数据库初始化
sqlcmd -S localhost -U sa -P "" -Q "IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'points_mall') CREATE DATABASE points_mall;" 2>nul
if errorlevel 1 (
    echo ❌ 数据库创建失败！
    echo    请手动检查SQL Server连接
    goto :config_prompt
)

echo ✅ 数据库创建成功

:: 初始化表结构
sqlcmd -S localhost -U sa -P "" -d points_mall -i database\init_sqlserver.sql 2>nul
if errorlevel 1 (
    echo ❌ 数据库表结构初始化失败！
    goto :config_prompt
)

echo ✅ 数据库表结构初始化成功

:: 添加测试数据
sqlcmd -S localhost -U sa -P "" -d points_mall -i database\test_products_sqlserver.sql 2>nul
if errorlevel 1 (
    echo ❌ 测试数据添加失败！
    echo    基础功能仍可使用，但没有测试商品
) else (
    echo ✅ 测试数据添加成功
)

echo.

:: ============================================================================
:: 步骤7: 环境配置检查
:: ============================================================================
:config_prompt
echo [7/7] ⚙️ 环境配置检查...
echo.

if not exist "backend\.env" (
    echo ❌ 未找到 backend/.env 文件！
    echo 📝 请手动创建此文件
    goto :final_steps
)

echo ✅ 环境配置文件存在
echo.

:: 检查.env文件内容
findstr /C:"DB_PASSWORD=" backend\.env >nul
if errorlevel 1 (
    echo ⚠️  .env文件中缺少数据库密码配置
    goto :password_config
)

echo ✅ 数据库配置检查完成
goto :final_steps

:password_config
echo.
echo ⚠️  重要：需要配置数据库密码！
echo.
echo 📝 请按以下步骤操作：
echo    1. 打开 backend\.env 文件
echo    2. 找到 "DB_PASSWORD=your_password" 这一行
echo    3. 将 "your_password" 替换为你的SQL Server sa密码
echo    4. 保存文件
echo.
echo 💡 例如：
echo    DB_PASSWORD=123456
echo    或
echo    DB_PASSWORD=sa123456
echo.
set /p user_input="输入 'y' 确认已配置完成，然后按回车继续: "
if /i not "%user_input%"=="y" (
    echo 取消启动，请先配置数据库密码
    pause
    exit /b 1
)

:final_steps
echo.
echo ===============================================
echo 🎉 环境配置完成！准备启动服务
echo ===============================================
echo.
echo 🚀 正在启动积分商城系统...
echo.

:: 启动后端服务
echo 📡 启动后端服务 (端口3000)...
start "积分商城-后端" cmd /k "cd backend && npm run dev"

:: 等待后端启动
timeout /t 5 /nobreak >nul

:: 启动前端服务
echo 🌐 启动前端服务 (端口5173)...
start "积分商城-前端" cmd /k "cd frontend && npm run dev"

echo.
echo ===============================================
echo ✅ 启动完成！请按以下步骤访问：
echo ===============================================
echo.
echo 🌐 前端界面: http://localhost:5173
echo 📡 后端API:   http://localhost:3000
echo 💚 健康检查: http://localhost:3000/health
echo.
echo 📋 测试账号：
echo    用户: 13800138001 / 123456
echo    商户: 13900139001 / 123456
echo.
echo 💡 如果页面无法访问，请等待10-20秒让服务完全启动
echo.
echo ===============================================
echo 🎯 祝你使用愉快！
echo ===============================================
echo.
pause