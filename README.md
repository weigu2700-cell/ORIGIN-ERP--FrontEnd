# 原点智造 · ORIGIN ERP Web 管理端

> **关键词 / Keywords**：ERP 系统、开源 ERP、Vue3 ERP、企业资源计划、MES、制造执行、生产管理、采购管理、销售管理、进销存、库存管理、多组织、多租户、SaaS、TypeScript、Element Plus、Pinia、Vite、Node.js、ERP frontend、manufacturing ERP、inventory management

原点智造把销售、生产计划、采购、仓储和现场执行的业务单据放进同一个工作区。管理端负责维护资料、跟进订单、处理审批和查看待办。后端统一执行权限校验与状态流转，移动作业端负责扫码、领料、报工及出入库。

本项目是配套服务端运行的 **Web 管理端前端**：一套基于 Vue 3 + TypeScript 的单页应用，覆盖基础资料、销售、生产、采购、库存、系统设置与协作消息；菜单由服务端下发并动态注册路由，业务权限由后端校验。适合中小企业数字化改造、制造企业流程定制，以及需要 AI 辅助快速二次开发的团队。

[服务端](https://github.com/weigu2700-cell/ORIGIN-ERP-BackEnd) · [移动作业端](https://github.com/weigu2700-cell/ORIGIN-ERP-Moblie) · [开发与集成文档](docs/development.md) · [**AI Friendly Document**](#ai-friendly-document) · [Gitee 镜像](https://gitee.com/guwei-max/ORIGIN-ERP--FrontEnd)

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

## 技术栈

| 层次   | 选型                                                             |
| ------ | ---------------------------------------------------------------- |
| 框架   | Vue 3（`<script setup lang="ts">`）、Vue Router、Pinia           |
| 构建   | Vite、TypeScript、vue-tsc、Vitest + jsdom                        |
| UI     | Element Plus、Element Plus Icons、ECharts、WangEditor、DOMPurify |
| 通信   | Axios（统一请求层）、WebSocket 通知、AI SSE 流式对话             |
| 工程化 | ESLint、Oxlint、Prettier、Husky、lint-staged                     |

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

项目使用 Vue 3、TypeScript、Vite、Element Plus、Vue Router 和 Pinia。列表、筛选与文档容器通过共享组件复用，业务接口按模块维护。使用编码助手前请阅读下方的 [AI Friendly Document](#ai-friendly-document)。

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

## 二次开发

前端按业务域镜像组织：`src/views/<域>` 页面、`src/api/<域>` 接口、`src/types/<域>` 类型。菜单与操作权限由服务端配置，前端不硬编码业务入口。

### 新增一个业务页面

1. 在 `src/types/<域>/` 定义查询参数、VO 与保存 DTO，后端 `Long` 主键在前端一律写 `string`。
2. 在 `src/api/<域>/` 增加接口封装，调用统一的 `service`（`src/utils/request.ts`），不要在页面里直接 `axios`。
3. 在 `src/views/<域>/<页面>/` 建 `index.vue` 与 `components/`，复用 `ProPageHeader`、`ProSearch`、`ProToolbar`、`ProTable`、`ReferPicker`、`BaseSaveDialog`。可参考 `src/views/master/factory/index.vue` 与 `src/views/purchase/purchase_order/index.vue`。
4. 在服务端配置菜单的 `path`、`name`、`component`（指向 views 路径，如 `master/material/index`）、`visible` 与 `permissionCode`；需要工作台快捷入口时同步 `src/views/home/home.vue` 的 `views` 字符串。
5. 在 `src/__tests__/` 补查询参数、空态与失败重试测试，然后执行 `npm run type-check`、`npm run test:unit -- --run`、`npm run build-only`。

### 改动环境变量

复制 `.env.development` 中的配置到 `.env.development.local`，设置 `VITE_API_URL`；通知服务独立部署时再设置 `VITE_WS_URL`。`VITE_` 变量会写入浏览器产物，不要放任何密钥。

### 调整品牌与界面

标志与图标放在 `public/`，主题变量、布局与导航样式在 `src/styles/index.css` 和 `src/layout/`；列表、筛选、分页等交互统一在 `src/components/` 调整，避免逐页复制样式。

### 接入已有后端

接口需返回统一响应（`code === 200` 时取 `data`，错误文案字段为 `msg`）；认证为 `Authorization: Bearer <token>`，token key 为 `smart_erp_token`。组织模式（single/multi）与 `businessAvailable` 由服务端 `/auth/tenant/*` 决定。完整契约见 [开发与集成文档](docs/development.md)。

## AI Friendly Document

本项目提供一套 **AI Friendly Document**，供 CodeBuddy、Claude Code、Cursor、GitHub Copilot 等编码助手直接读取，把项目约定、易错点和任务流程写成机器可解析的入口与分层参考文档。

| 文档                                                                                            | 用途                                                                  |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [`AGENTS.md`](AGENTS.md)                                                                        | 通用 AI 入口：frontmatter 元数据、硬性约定表、任务路由与验证门禁      |
| [`.codebuddy/skills/origin-erp-dev/SKILL.md`](.codebuddy/skills/origin-erp-dev/SKILL.md)        | CodeBuddy 项目级 Skill：完整工作流、决策树、命令与 Bundled References |
| [`references/project-map.md`](.codebuddy/skills/origin-erp-dev/references/project-map.md)       | 目录地图、关键文件、组件 props/emits 契约                             |
| [`references/conventions.md`](.codebuddy/skills/origin-erp-dev/references/conventions.md)       | 十条硬性约定的失败模式、代码审查清单                                  |
| [`references/workflows.md`](.codebuddy/skills/origin-erp-dev/references/workflows.md)           | 新增页面/接口/参照的分步配方、测试惯例、可复制的提示词模板            |
| [`references/runtime-chains.md`](.codebuddy/skills/origin-erp-dev/references/runtime-chains.md) | 会话、动态菜单、AI SSE、WebSocket、富文本消毒的运行时链路             |
| [`references/verification.md`](.codebuddy/skills/origin-erp-dev/references/verification.md)     | 验证命令、提交钩子、已知历史问题与交付格式                            |
| [`docs/development.md`](docs/development.md)                                                    | 面向人类的联调、通知与部署契约                                        |

**快速开始**：打开 [AGENTS.md](AGENTS.md) 作为 AI 协作约定；CodeBuddy 会自动识别项目 Skill，其他助手可让它先读取 `SKILL.md`。随后按任务类型加载对应 `references/`，避免一次性塞入全部文档。文档中已覆盖雪花 ID 字符串化、统一请求层、菜单 `component` 路径、`meta.view` 同步、虚拟 `__all__` 节点、AI SSE 分帧解析、WebSocket 重连与富文本消毒等高频坑位。

## 许可与反馈

本仓库采用 [MIT License](LICENSE)。提交 [问题反馈](https://github.com/weigu2700-cell/ORIGIN-ERP--FrontEnd/issues) 时，提供相关模块、角色、复现步骤与视口尺寸。
