# 患者病历档案管理系统

基于 Vue 3 + Element Plus + Express + MySQL 的病历档案管理系统，适用于课程设计。

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Vue 3.4 + Vite 5 + Element Plus 2.4 + Pinia + Vue Router 4 + Axios |
| 后端 | Express 4 + MySQL 8.0 (mysql2) + JWT |
| 认证 | JWT Token |

## 项目结构

```
medical-record-system/
├── database/
│   └── init.sql
├── backend/
│   ├── app.js
│   ├── package.json
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── login.js
│   │   ├── user.js
│   │   ├── patient.js
│   │   └── medicalRecord.js
│   └── utils/
│       └── response.js
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.js
│       ├── App.vue
│       ├── style.css
│       ├── router/index.js
│       ├── stores/user.js
│       ├── utils/
│       │   ├── auth.js
│       │   └── request.js
│       └── views/
│           ├── Login.vue
│           ├── Layout.vue
│           ├── Dashboard.vue
│           ├── UserManage.vue
│           ├── PatientManage.vue
│           ├── RecordManage.vue
│           └── PatientRecords.vue
└── README.md
```

## 快速开始

### 1. 数据库

执行 `database/init.sql` 创建数据库和表。

测试账号：

| 账号 | 密码 | 角色 |
|------|------|------|
| admin | 123456 | 管理员 |
| doctor | 123456 | 医生 |

### 2. 配置

修改 `backend/config/db.js` 中的数据库连接信息。

### 3. 启动后端

```bash
cd backend
npm install
npm run dev
```

后端运行在 `http://localhost:3000`。

### 4. 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端运行在 `http://localhost:5173`。

## 功能模块

- 登录认证（JWT）
- 账号管理（管理员）：增删账号、重置密码
- 患者管理：增删改查、分页搜索
- 病历管理：增删改查、多条件搜索
- 患者病历详情：左侧患者列表 + 右侧病历记录
- 修改个人密码

## 角色权限

| 功能 | 管理员 | 医生 |
|------|--------|------|
| 首页 | ✓ | ✓ |
| 账号管理 | ✓ | ✗ |
| 患者管理 | ✓ | ✓ |
| 病历管理 | ✓ | ✓ |
| 病历详情 | ✓ | ✓ |
| 修改密码 | ✓ | ✓ |
