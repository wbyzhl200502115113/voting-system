# 在线投票系统

## 项目简介

一个功能完整的在线投票系统，包含用户管理、投票项目管理、投票过程控制和结果统计等核心功能模块。

## 技术栈

- 前端：React + Vite + Tailwind CSS
- 后端：Node.js + Express + MongoDB
- 身份验证：JWT
- 图表展示：Chart.js

## 功能特点

1. **用户管理**：注册、登录、身份验证，区分普通用户和管理员
2. **投票项目管理**：创建、编辑、删除投票，支持设置各种参数
3. **投票功能**：浏览投票、查看详情、进行投票，防止重复投票和恶意刷票
4. **结果统计**：实时统计投票数据，以饼图和柱状图展示结果
5. **系统安全**：密码加密、JWT认证、速率限制，确保系统安全

## 快速开始

### 前置条件

- Node.js 16+
- MongoDB 4.0+

### 安装依赖

1. 安装前端依赖：
```bash
npm install
```

2. 安装后端依赖：
```bash
cd backend
npm install
```

### 配置环境变量

1. 在 `backend` 目录下创建 `.env` 文件：
```env
MONGO_URI=mongodb://localhost:27017/voting-system
JWT_SECRET=your-secret-key
PORT=3001
```

### 启动服务

1. 启动后端服务：
```bash
cd backend
npm run dev
```

2. 启动前端服务：
```bash
npm run dev
```

3. 访问系统：
   - 前端：http://localhost:5173
   - 后端 API：http://localhost:3001

## 项目结构

```
├── backend/                # 后端代码
│   ├── models/             # 数据库模型
│   ├── routes/             # API路由
│   ├── middleware/         # 中间件
│   ├── server.js           # 服务器入口
│   └── package.json        # 后端依赖
├── src/                    # 前端代码
│   ├── components/         # 组件
│   ├── context/            # 上下文
│   ├── pages/              # 页面
│   ├── App.jsx             # 应用入口
│   └── main.jsx            # 主入口
├── public/                 # 静态资源
├── index.html              # HTML模板
├── package.json            # 前端依赖
└── vite.config.js          # Vite配置
```

## 核心功能

### 用户管理
- 注册：创建新用户账号
- 登录：使用邮箱和密码登录
- 身份验证：JWT令牌验证

### 投票项目管理
- 创建投票：设置标题、描述、选项、时间等
- 编辑投票：修改投票信息
- 删除投票：删除不需要的投票

### 投票功能
- 浏览投票：查看所有投票项目
- 查看详情：查看投票详细信息
- 进行投票：选择选项并提交
- 防刷票：限制每个用户只能投票一次

### 结果统计
- 实时统计：实时更新投票数据
- 图表展示：饼图和柱状图展示结果
- 详细数据：显示每个选项的得票数和百分比

## 系统安全

- 密码加密：使用bcryptjs加密存储密码
- JWT认证：使用JSON Web Token进行身份验证
- 速率限制：防止暴力攻击和恶意请求
- 权限控制：区分普通用户和管理员权限

## 部署指南

### 生产环境部署

1. 构建前端：
```bash
npm run build
```

2. 启动后端服务：
```bash
cd backend
npm start
```

3. 配置反向代理（如Nginx）：
```nginx
server {
    listen 80;
    server_name example.com;

    location / {
        root /path/to/voting-system/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 测试

### 功能测试

1. **用户注册**：测试创建新用户
2. **用户登录**：测试使用正确和错误的凭证登录
3. **创建投票**：测试创建新的投票项目
4. **投票功能**：测试进行投票，包括单选和多选
5. **结果统计**：测试查看投票结果和图表展示
6. **管理员功能**：测试删除投票等管理功能

### 安全测试

1. **密码加密**：验证密码是否正确加密存储
2. **JWT认证**：测试令牌验证和权限控制
3. **速率限制**：测试连续请求是否被限制
4. **防刷票**：测试重复投票是否被阻止

## 常见问题

1. **MongoDB连接失败**：确保MongoDB服务正在运行，并且连接字符串正确
2. **JWT令牌无效**：检查JWT_SECRET是否配置正确
3. **投票失败**：检查投票是否在有效期内，以及用户是否已经投过票
4. **图表不显示**：确保Chart.js依赖已正确安装

## 许可证

MIT
