# 原点智造 · ORIGIN ERP Web 管理端

原点智造把销售、生产计划、采购、仓储和现场执行的业务单据放进同一个工作区。管理端负责维护资料、跟进订单、处理审批和查看待办。后端统一执行权限校验与状态流转，移动作业端负责扫码、领料、报工及出入库。

[服务端](https://github.com/weigu2700-cell/ORIGIN-ERP-BackEnd) · [移动作业端](https://github.com/weigu2700-cell/ORIGIN-ERP-Moblie) · [开发与集成文档](docs/development.md)

## 界面预览

工作区用独立面板组织指标、筛选和表格。导航与单据抽屉采用轻度半透明样式，业务数据区以实底和浅色隔行呈现。支持浅色、深色和窄屏导航。

**采购订单**可按状态、单号、物料和供应商查询。概览显示本页金额、待收货和逾期数量，分页栏显示匹配的订单总数。

![新版采购订单列表，展示概览、筛选与订单表格](screenshots/workspace-purchase-orders.webp)

**采购详情**点击订单号打开，在右侧核对当前状态、交期、到货数量和采购金额。

![新版采购订单详情抽屉，展示订单信息和采购明细](screenshots/workspace-purchase-detail.webp)

**业务工作台**集中展示待办数量、生产订单状态和最近业务单据。

![新版业务工作台，展示待办指标、横向条形图和常用入口](screenshots/workspace-dashboard.webp)

以上为新版 Web 管理端使用本地示例数据的截图。

## 业务范围

| 模块       | 可完成的事                                               |
| ---------- | -------------------------------------------------------- |
| 基础资料   | 维护客户、供应商、物料、仓库、工厂、车间和产线           |
| 销售       | 维护销售订单，跟踪确认、发货与出库                       |
| 生产       | 管理多级 BOM、生产需求、生产订单、领料和报工             |
| 采购与库存 | 跟进采购需求、订单、收货、入库和上架，查询库存与流水     |
| 协作       | 查看业务待办和实时通知，使用员工聊天、通知模板与业务助手 |
| 系统设置   | 配置组织、用户、部门、角色、菜单和权限                   |

菜单和可执行的动作取决于账号授权。当前业务功能使用后端 single 模式运行。multi 模式已开放组织核验、登录与切换，业务开放范围以服务端配置为准。业务助手需要部署方配置可用的模型服务。

## 本地运行

需要 Node.js `^22.18.0 || >=24.12.0`、npm 10+，以及已初始化数据库的配套服务端。克隆仓库后进入前端目录。

```bash
npm ci
```

创建 `.env.development.local`，填入本机服务端地址。

```dotenv
VITE_API_URL=http://localhost:8080
```

```bash
npm run dev
```

打开终端显示的地址，通常是 [localhost:5173](http://localhost:5173)。single 模式显示服务端默认组织，使用部署方创建的账号登录。multi 模式需要先核验组织编码。

业务通知使用 `/ws/notification`，独立网关可通过 `VITE_WS_URL` 配置。启用员工聊天时，在服务端设置 `IM_ENABLED=true`，并将前端地址加入 `IM_WEB_ORIGIN`。`VITE_` 变量会写入浏览器产物，应填写公开的部署配置。

## 开发与验证

项目使用 Vue 3、TypeScript、Vite、Element Plus、Vue Router 和 Pinia。列表、筛选与文档容器通过共享组件复用，业务接口按模块维护。

| 目录                                | 职责                                       |
| ----------------------------------- | ------------------------------------------ |
| `src/layout`、`src/styles`          | 工作区布局、导航、主题与样式变量           |
| `src/components`、`src/refer`       | 页头、筛选、表格、分页、单据容器与业务参照 |
| `src/views`、`src/api`、`src/types` | 业务页面、请求契约与领域类型               |
| `src/router`、`src/stores`          | 动态菜单、组织会话、权限与共享状态         |
| `src/__tests__`                     | 单元测试与前端行为回归                     |

新增业务页面时复用 `ProPageHeader`、`ProSearch`、`ProTable` 和 `ReferPicker`。按业务接口约定保留字符串 ID；菜单和操作权限通过服务端配置。提交前检查查询、空数据、失败重试和单据操作，并验证需要支持的视口。

```bash
npm run test:unit -- --run
npm run type-check
npm run build
```

`npm run build` 同时执行 TypeScript 检查和生产构建。生产文件输出到 `dist/`。静态服务器需让前端路由回退到 `index.html`，网关按部署拓扑转发 REST、AI SSE 和 WebSocket。详见 [部署说明](docs/development.md#部署说明)。

## 许可与反馈

本仓库采用 [MIT License](LICENSE)。提交 [问题反馈](https://github.com/weigu2700-cell/ORIGIN-ERP--FrontEnd/issues) 时，提供相关模块、角色、复现步骤与视口尺寸。
