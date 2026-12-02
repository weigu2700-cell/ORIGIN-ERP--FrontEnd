<div align="center">

# 原点智造 · ORIGIN ERP Web 管理端

**让销售、生产、采购与仓储，在同一工作区协同。**

A Vue 3 + TypeScript Web client for manufacturing ERP — master data, sales, production, purchasing and inventory in one workspace.

[![Vue 3](https://img.shields.io/badge/Vue-3-4FC08D?logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Element Plus](https://img.shields.io/badge/Element%20Plus-2.14-409EFF)](https://element-plus.org/)
[![Pinia](https://img.shields.io/badge/Pinia-4-59C3C3?logo=pinia&logoColor=white)](https://pinia.vuejs.org/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

[产品介绍](#产品介绍) ·
[核心功能](#核心功能) ·
[技术栈](#技术栈) ·
[技术架构](#技术架构) ·
[快速开始](#快速开始) ·
[二次开发](#二次开发) ·
[AI Friendly Development](#ai-friendly-development) ·
[Keywords](#keywords)

</div>

---

## 产品介绍

原点智造把销售、生产计划、采购、仓储和现场执行的业务单据放进同一个工作区。管理端负责维护资料、跟进订单、处理审批和查看待办；后端统一执行权限校验与状态流转，移动作业端负责扫码、领料、报工及出入库。

销售订单、生产需求、采购订单和库存流水分散在不同环节时，最难的是在变化的业务状态里让它们彼此对齐。原点智造希望把这种协同放进一个界面清晰、权限可控的工作空间，而不是让用户在多个系统之间反复切换。

本项目是配套服务端运行的 **Web 管理端前端**：一套基于 Vue 3 + TypeScript 的单页应用。菜单由服务端下发并动态注册路由，业务权限由后端校验，适合中小企业数字化改造、制造企业流程定制，以及需要 AI 辅助快速二次开发的团队。

[服务端](https://github.com/weigu2700-cell/ORIGIN-ERP-BackEnd) · [移动作业端](https://github.com/weigu2700-cell/ORIGIN-ERP-Moblie) · [Gitee 镜像](https://gitee.com/guwei-max/ORIGIN-ERP--FrontEnd)

ORIGIN ERP Web is a Vue 3 + TypeScript single-page application for manufacturing operations. It brings master data, sales, production, purchasing, inventory, system administration and team collaboration into one workspace. Menus come from the backend and routes are registered dynamically; authorization is enforced server-side.

> [!NOTE]
> 当前业务功能使用后端 single 模式运行。multi 模式已开放组织核验、登录与切换，业务开放范围以服务端 `businessAvailable` 为准。业务助手（AI SSE）需要部署方配置可用的模型服务。

### 界面预览

工作区用独立面板组织指标、筛选和表格；导航与单据抽屉采用轻度半透明样式，业务数据区以实底和浅色隔行呈现。支持浅色、深色和窄屏导航。

**业务工作台**集中展示待办数量、生产订单状态和最近业务单据。

![业务工作台，展示业务待办、生产订单状态、近期采购金额和生产订单完成率](screenshots/workspace-dashboard.webp)

**采购订单**可按状态、单号、物料和供应商查询；概览显示本页金额、待收货和逾期数量。

![新版采购订单列表，展示概览、筛选与订单表格](screenshots/workspace-purchase-orders.webp)

**采购详情**点击订单号打开，在右侧核对当前状态、交期、到货数量和采购金额。

![新版采购订单详情抽屉，展示订单信息和采购明细](screenshots/workspace-purchase-detail.webp)

以上为新版 Web 管理端使用本地示例数据的截图。

---

## 核心功能

### 业务工作台 · Dashboard

集中查看关键业务指标与最近业务单据。

- 待生产需求、生产中订单、采购在途、销售待发货指标。
- 生产订单状态、近期采购订单金额与生产订单完成率图表。
- 最近业务单据与常用入口，按当前账号的菜单授权动态显示。
- 浅色 / 深色主题与窄屏导航。

### 基础资料 · Master Data

维护业务运转所需的主数据。

- 客户、供应商、物料与物料供应商关系。
- 仓库、工厂、车间与产线。
- 统一列表、筛选、详情抽屉与保存弹窗交互。

### 销售与生产 · Sales & Production

把销售需求转化为生产执行。

- 销售订单：创建、确认、发货与出库跟踪。
- 多级 BOM 与生产需求管理。
- 生产订单：下达、领料、报工、完成与取消。
- 生产状态驱动的工作台待办与最近单据。

### 采购与库存 · Purchasing & Inventory

从采购需求到入库上架的完整链路。

- 采购需求与采购订单，按状态、单号、物料和供应商查询。
- 收货、成品入库与上架。
- 库存查询与库存流水。

### 系统设置 · Administration

组织、人员与权限的集中配置。

- 组织、用户、部门与角色管理。
- 菜单与权限树分配，支持一键勾选全部权限。
- 动态菜单：页面入口由服务端配置决定，不代表授权即可操作。

### 协作与助手 · Collaboration

- 消息通知中心：REST 初始化 + WebSocket 增量推送，未读角标与合并提醒。
- 员工聊天：会话、群组与消息记录。
- 小谱业务助手：基于 AI SSE 的流式对话，需服务端配置模型服务。

### 功能状态

| 功能                                    | 当前状态                       |
| --------------------------------------- | ------------------------------ |
| 用户认证与组织会话                      | 已实现                         |
| 动态菜单与路由注册                      | 已实现                         |
| 基础资料维护                            | 已实现                         |
| 销售订单管理                            | 已实现                         |
| 多级 BOM / 生产需求 / 生产订单          | 已实现                         |
| 领料与报工                              | 已实现                         |
| 采购需求 / 采购订单 / 收货入库          | 已实现                         |
| 库存查询与流水                          | 已实现                         |
| 组织 / 用户 / 部门 / 角色 / 菜单 / 权限 | 已实现                         |
| 工作台指标与图表                        | 已实现                         |
| 消息通知与 WebSocket 实时推送           | 已实现                         |
| 员工聊天                                | 已实现                         |
| 业务助手流式对话（AI SSE）              | 开发预览，依赖模型服务         |
| multi 模式业务开放                      | 依赖服务端 `businessAvailable` |
| AI 业务动作写入                         | 依赖服务端开放                 |

---

## 核心设计

### 动态菜单与权限

菜单决定页面入口，后端 Permission 与 Spring Security 决定接口操作权限。前端只根据会话状态加载菜单并注册路由，不硬编码业务入口。

```mermaid
flowchart LR
    A["登录 / 组织会话"] --> B["获取当前用户菜单"]
    B --> C["解析 component 路径"]
    C --> D["动态注册路由"]
    D --> E["业务页面"]
    E --> F["调用 src/api"]
    F --> G["统一请求层 → 后端权限校验"]
```

菜单 `component` 是 views 路径而非 URL，支持 `master/material`、`master/material/index`、`product/Bom/BomManagement/index` 等写法；解析失败时显示“页面组件未找到”提示页，而不是空白。

### 统一请求层与会话隔离

页面只调用 `src/api`，`src/utils/request.ts` 统一处理认证、响应解包、错误提示与会话边界。切换组织时取消旧请求并拦截晚到的响应，避免旧组织数据覆盖当前视图。

```mermaid
flowchart TD
    A["页面调用 src/api"] --> B["request.ts 请求拦截器"]
    B --> B1["Bearer Token"] --> B2["注册 AbortController"]
    B2 --> C["后端"]
    C --> D["响应拦截器"]
    D --> D1{"会话仍一致?"}
    D1 -->|是| D2["解包 code === 200"]
    D1 -->|否| D3["丢弃旧响应"]
    D2 --> E["页面数据"]
    D2 --> F["错误时统一提示 / 401 清理会话"]
```

### 业务对象关系

销售订单、生产需求、生产订单、采购订单与库存流水是独立的业务对象，通过状态流转和单据关联协同，而不是通过删除重建来调整进度。前端按对象组织页面与接口，后端维护状态与数据一致性。

```mermaid
erDiagram
    USER ||--o{ ROLE : assigned
    ROLE ||--o{ PERMISSION : grants
    CUSTOMER ||--o{ SALES_ORDER : places
    SALES_ORDER ||--o{ PRODUCTION_DEMAND : generates
    PRODUCTION_DEMAND ||--o{ PRODUCTION_ORDER : schedules
    PRODUCTION_ORDER ||--o{ BOM : consumes
    SUPPLIER ||--o{ PURCHASE_ORDER : supplies
    PURCHASE_ORDER ||--o{ STOCK_TRANSACTION : receives
```

---

## 技术栈

### Frontend

| Technology     | Purpose                                     |
| -------------- | ------------------------------------------- |
| Vue 3          | Composition API、`<script setup lang="ts">` |
| TypeScript     | 静态类型、DTO / VO 与业务契约               |
| Vite           | 开发服务器与生产构建                        |
| Vue Router     | 静态路由与动态菜单路由                      |
| Pinia          | 用户、权限、应用与通知状态                  |
| Element Plus   | 组件体系与图标                              |
| ECharts        | 工作台数据图表                              |
| Axios          | 通过统一请求层访问 REST API                 |
| Vitest + jsdom | 单元测试与行为回归                          |
| npm            | 依赖管理与脚本入口                          |

### Backend & Infrastructure

| Technology      | Purpose          |
| --------------- | ---------------- |
| Spring Security | 认证与接口权限   |
| WebSocket       | 通知实时推送     |
| AI SSE          | 业务助手流式对话 |

后端实现、数据库与部署拓扑以 [ORIGIN ERP BackEnd](https://github.com/weigu2700-cell/ORIGIN-ERP-BackEnd) 为准。

---

## 技术架构

采用前后端分离架构：前端工作区负责界面与交互，业务接口按领域封装，后端负责权限、事务与业务状态。

```mermaid
flowchart TD
    User["User"] --> Web["Vue 3 Web Client"]

    subgraph Frontend
        Web --> Layout["Workspace Layout"]
        Web --> Views["Feature Views"]
        Views --> Components["Shared Pro Components"]
        Views --> Stores["Pinia Stores"]
        Views --> API["src/api"]
        API --> Request["utils/request.ts"]
        Router["Dynamic Router"] --> Views
        Stores --> Router
    end

    Request --> REST["REST API"]
    Web --> WS["WebSocket /ws/notification"]
    Web --> SSE["AI SSE /ai/assistant/chat/stream"]

    subgraph Backend
        REST --> Services["Business Services"]
        Services --> Security["Spring Security"]
        Services --> DB[("Database")]
        WS --> Notification["Notification Service"]
        SSE --> Assistant["AI Assistant"]
    end
```

### 架构原则

- 按业务职责划分模块，页面、接口与类型按域镜像。
- 页面只调用 `src/api`，不直接创建 Axios 实例。
- 后端 `Long` 主键在前端统一使用字符串，禁止 `Number(id)`。
- 枚举 code 与文案映射集中在 `src/constants/enumCode.ts`。
- 菜单由服务端配置，`component` 指向 views 路径。
- 用户身份、业务权限与数据一致性由可信后端维护。
- 页面复用 `ProPageHeader`、`ProSearch`、`ProToolbar`、`ProTable` 等共享组件。
- 业务状态流转由后端负责，前端只做展示与交互。
- 页面通过 `src/api` 与后端解耦，不直接依赖具体请求实现。
- 避免没有实际业务需求的抽象与基础设施。

---

## 项目结构

```text
origin-erp-client/
├── src/
│   ├── api/          # 按业务域划分的接口封装
│   ├── components/   # 页头、筛选、表格、分页、单据与富文本组件
│   ├── composables/  # 格式化与可复用组合式逻辑
│   ├── constants/    # 枚举 code 与文案映射
│   ├── layout/       # 工作区布局、顶栏、侧栏、通知入口
│   ├── refer/        # 客户、物料、仓库、订单等业务参照
│   ├── router/       # 静态路由、动态菜单解析与守卫
│   ├── stores/       # 用户、权限、应用与通知状态
│   ├── styles/       # 全局样式与主题变量
│   ├── types/        # DTO、VO 与业务类型
│   ├── utils/        # 请求、认证、WebSocket、SSE 与消毒工具
│   ├── views/
│   │   ├── home/      # 工作台
│   │   ├── system/    # 系统管理
│   │   ├── master/    # 基础资料
│   │   ├── product/   # BOM 与生产管理
│   │   ├── purchase/  # 采购管理
│   │   ├── sales/     # 销售管理
│   │   ├── inventory/ # 库存管理
│   │   ├── eip/       # 通知中心与自定义表单
│   │   ├── ai/        # 业务助手
│   │   └── profile/   # 个人中心
│   └── __tests__/    # 单元测试与行为回归
├── docs/             # 集成与部署文档
├── public/           # 静态资源与品牌图标
├── screenshots/      # 界面预览
├── .codebuddy/
│   └── skills/       # 项目级 AI Skill
├── AGENTS.md         # AI 编码入口
├── llms.txt          # 面向语言模型的项目索引
└── README.md
```

### 目录职责

| Module                         | Responsibility                    |
| ------------------------------ | --------------------------------- |
| `src/api`                      | 业务接口封装，统一调用请求层      |
| `src/views`                    | 业务页面与同目录 `components/`    |
| `src/types`                    | 请求参数、VO 与保存 DTO           |
| `src/components` / `src/refer` | 共享组件与业务参照                |
| `src/router` / `src/stores`    | 动态菜单、会话、权限与共享状态    |
| `src/utils`                    | 认证、请求、WebSocket、SSE、消毒  |
| `src/styles` / `src/layout`    | 主题变量与工作区外壳              |
| `src/__tests__`                | 查询、会话、通知、AI 流等回归测试 |
| `docs`                         | 联调、通知与部署契约              |

工程细节见 [开发与集成文档](docs/development.md)。

---

## 快速开始

### 环境要求

- Node.js `^22.18.0 || >=24.12.0`
- npm 10+
- 已初始化数据库的配套服务端

以下命令假设你已经获取完整的 ORIGIN ERP 前端项目，并位于项目根目录。

### 1. 安装依赖

```bash
npm ci
```

### 2. 配置后端地址

创建 `.env.development.local`：

```dotenv
VITE_API_URL=http://localhost:8080
```

通知服务独立部署时可配置 `VITE_WS_URL`；默认使用 `/ws/notification`。`VITE_` 变量会写入浏览器产物，只填写公开配置。

### 3. 启动开发服务器

```bash
npm run dev
```

打开终端显示的地址，通常是 http://localhost:5173。single 模式显示服务端默认组织，使用部署方创建的账号登录；multi 模式需要先核验组织编码。

### 4. 配置协作服务（可选）

业务通知默认连接 `/ws/notification`，独立网关通过 `VITE_WS_URL` 配置。启用员工聊天时，在服务端设置 `IM_ENABLED=true`，并将前端地址加入 `IM_WEB_ORIGIN`。业务助手需要服务端配置可用的模型服务。

> [!IMPORTANT]
> 本项目是开发预览阶段的前端，生产部署需先完成服务端与数据库迁移，并配置 REST、AI SSE、WebSocket 转发。SPA 服务器需将未知路由回退到 `index.html`，否则通知详情等深链会返回 404。

---

## 开发与测试

### 前端检查

```bash
npm run test:unit -- --run    # Vitest 全量单元测试
npm run type-check            # vue-tsc --build
npm run build-only            # Vite 生产构建
npm run build                 # 类型检查 + 生产构建
npm run lint                  # oxlint + eslint --fix
npm run format                # prettier --write
```

### 测试原则

项目重视业务行为而非单纯覆盖率。测试重点包括：

- 查询参数、空数据与失败重试。
- 会话切换时旧请求 200 / 401 的拦截。
- 雪花 ID 字符串透传。
- 通知去重、未读数与 WebSocket 重连。
- AI SSE 分帧解析与会话取消。
- 工作台指标与快捷入口。

涉及数据库约束和事务的测试由服务端负责；前端测试使用 jsdom 与组件挂载。

---

## 开发路线

### Phase 1 — Workspace Foundation

- [x] 工作区布局、主题与响应式导航
- [x] 共享页头、筛选、表格、分页与单据组件
- [x] 基础资料、销售、生产、采购与库存页面
- [x] 动态菜单与路由注册
- [x] 工作台指标与图表

### Phase 2 — Access & Collaboration

- [x] 组织会话与登录
- [x] 用户、部门、角色、菜单与权限分配
- [x] 通知中心与 WebSocket 实时推送
- [x] 员工聊天
- [x] AI SSE 流式对话入口

### Phase 3 — Deeper Integration

- [x] 权限树一键分配
- [x] 统一请求层会话隔离
- [ ] multi 模式业务全面开放（依赖服务端配置）
- [ ] AI 业务动作的前端确认与执行反馈
- [ ] 更多业务报表与可视化

### Phase 4 — Product Refinement

- [ ] 移动端交互优化
- [ ] 更多业务单据模板与参照扩展
- [ ] 生产环境部署与观测性完善
- [ ] 基于真实用户反馈持续迭代

---

## 二次开发

ORIGIN ERP 希望为前端工程师、全栈开发者和 AI 辅助开发工作流提供一个清晰、可理解、可扩展的业务前端基础。

你可以基于现有架构探索：

- ERP Application Development。
- Manufacturing Execution Systems。
- Dynamic Menu & Permission Systems。
- Business Document-oriented Workspaces。
- AI-assisted Frontend Development。
- Agent-friendly Project Documentation。

### 工程文档

开始开发之前，建议阅读以下文档。

| Document                                                 | Description                               |
| -------------------------------------------------------- | ----------------------------------------- |
| [Architecture / Integration](docs/development.md)        | 会话契约、动态菜单、请求层、通知与部署    |
| [AGENTS.md](AGENTS.md)                                   | AI 编码入口：硬性约定、任务路由与验证门禁 |
| [Agent Skill](.codebuddy/skills/origin-erp-dev/SKILL.md) | 项目级 Skill：完整工作流与参考文档        |
| [llms.txt](llms.txt)                                     | 面向语言模型的项目索引                    |

### 新增业务页面

1. 在 `src/types/<域>/` 定义查询参数、VO 与保存 DTO，ID 使用 `string`。
2. 在 `src/api/<域>/` 封装接口，调用统一 `service`。
3. 在 `src/views/<域>/<页面>/` 建立 `index.vue` 与 `components/`，复用 `ProPageHeader`、`ProSearch`、`ProToolbar`、`ProTable`、`ReferPicker`、`BaseSaveDialog`。
4. 在服务端配置菜单的 `path`、`name`、`component`、`visible` 与 `permissionCode`；需要工作台入口时同步 `src/views/home/home.vue` 的 `views` 字符串。
5. 在 `src/__tests__/` 补查询参数、空态与失败重试测试。
6. 执行 `npm run type-check`、`npm run test:unit -- --run`、`npm run build-only`。

### 调整品牌与界面

标志与图标放在 `public/`，主题变量、布局与导航样式在 `src/styles/index.css` 和 `src/layout/`；列表、筛选、分页等交互统一在 `src/components/` 调整，避免逐页复制样式。

### 接入已有后端

接口需返回统一响应（`code === 200` 时取 `data`，错误文案字段为 `msg`）；认证为 `Authorization: Bearer <token>`，token key 为 `smart_erp_token`。组织模式与 `businessAvailable` 由服务端 `/auth/tenant/*` 决定。

### 扩展参照与权限

新增业务参照时复制 `src/refer/MaterialRefer.vue`，用 `ReferPicker` 包装已有接口，`valueKey` 传 ID 字符串，不用 `code` 兜底。权限树中的 `__all__` 等虚拟节点只在前端用于一键勾选，提交前必须过滤。

---

## AI Friendly Development

ORIGIN ERP 提供面向 Coding Agent 和 AI 辅助开发的项目文档。项目不仅希望方便开发者阅读，也希望 AI 能快速理解业务边界、模块职责、易错点和验证方式。

### AGENTS.md

[AGENTS.md](AGENTS.md) 是项目级 Coding Agent 开发入口，包含：

- 技术栈与命令约定。
- 十条硬性规则（ID、请求层、菜单、权限、树节点等）。
- 任务路由表与验证门禁。
- 交付格式与已知历史问题索引。

### llms.txt

[llms.txt](llms.txt) 提供面向语言模型的项目介绍与文档索引，便于快速定位架构、业务规则和开发指南，减少读取无关源码的成本。

### Agent Skill

项目提供 `origin-erp-dev` Skill，帮助支持 Agent Skills 的工具理解并扩展本项目。

```text
.codebuddy/
└── skills/
    └── origin-erp-dev/
        ├── SKILL.md
        └── references/
            ├── project-map.md
            ├── conventions.md
            ├── workflows.md
            ├── runtime-chains.md
            └── verification.md
```

查看 [Origin ERP Development Skill](.codebuddy/skills/origin-erp-dev/SKILL.md)。

Skill 包含：

- 项目架构导航与组件契约。
- 业务页面、接口、参照的扩展流程。
- 会话隔离、动态菜单、AI SSE、WebSocket 运行时链路。
- 高频坑位与代码审查清单。
- 测试惯例与可复制的提示词模板。

在支持 Agent Skills 的 Coding Agent 中，可以通过项目级 Skill 发现机制加载，或明确指定对应的 `SKILL.md` 文件。

例如：

```text
Use the origin-erp-dev skill.

Read AGENTS.md and the relevant development documentation.

Add a "factory archive" list page under src/views/master,
following the existing ProPageHeader + ProTable + saveDialog pattern.

Keep all IDs as strings, call APIs only through src/api,
and configure the backend menu instead of hardcoding it.

Run the relevant tests and report the changes.
```

也可以使用中文描述需求：

```text
使用 origin-erp-dev Skill。

阅读项目 AGENTS.md、架构与约定文档。

在 src/views/master 下新增「工厂档案」列表页，
复用 ProPageHeader、ProSearch、ProToolbar、ProTable 与 saveDialog。

ID 一律使用字符串，接口只走 src/api，菜单由后端配置；
补查询参数、空态和失败重试测试。

完成后运行相关检查，并报告修改内容与验证结果。
```

AI 辅助开发应遵循现有工程规范，而不是自行引入新的架构或改变核心业务语义。

---

## Contributing

欢迎通过 Issue 或 Pull Request 讨论问题、改进功能和完善文档。

提交修改之前，请遵循以下原则：

1. 阅读项目架构与工程约定。
2. 优先复用现有模块与共享组件。
3. 保持文件命名与工程规范一致。
4. 避免不必要的依赖和抽象。
5. 不擅自改变公开 API 契约。
6. 不擅自改变共享组件的 props / emits 契约。
7. 为新增业务行为提供必要的测试。
8. 保持会话隔离、权限边界与数据一致性。
9. 执行相关静态检查与回归测试。
10. 明确说明改动范围、设计选择和已知限制。

对于涉及权限模型、请求层、动态路由或核心业务单据的重大改动，建议先通过 Issue 讨论设计方案。

---

## Security

本项目涉及业务单据、用户身份、组织会话与 AI 模型调用，因此安全性是重要工程约束。

请勿在公开 Issue、Pull Request 或日志中包含：

- 用户密码。
- Session Token。
- API Key。
- 数据库凭证。
- 私人业务单据与个人信息。
- 其他敏感数据。

当前项目处于开发阶段，不建议未经安全审查直接部署为公开生产服务。发现安全问题时，请避免公开可直接利用的敏感细节，并通过仓库维护者提供的适当渠道报告。

---

## License

本仓库采用 [MIT License](LICENSE)。提交 [问题反馈](https://github.com/weigu2700-cell/ORIGIN-ERP--FrontEnd/issues) 时，请提供相关模块、角色、复现步骤与视口尺寸。

---

## Keywords

ERP 系统 · 开源 ERP · Vue3 ERP · 企业资源计划 · MES · 制造执行 ·
生产管理 · 采购管理 · 销售管理 · 进销存 · 库存管理 · 多组织 · 多租户 ·
SaaS · 工作台 · 动态菜单 · 权限管理 · TypeScript · Element Plus ·
Pinia · Vite · Node.js · ERP frontend · manufacturing ERP ·
inventory management · AI Friendly Development

---

<div align="center">

### 原点智造 · ORIGIN ERP Web 管理端

**让业务有序流转，让协同真正发生。**

Make every document count.

如果这个项目对你有帮助，欢迎 Star，关注项目的后续发展。

</div>
