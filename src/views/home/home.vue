<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import type { LocationQueryRaw } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import { graphic, type EChartsCoreOption } from 'echarts/core'
import {
  ArrowRight,
  Box,
  Calendar,
  DataAnalysis,
  Goods,
  Grid,
  Histogram,
  List,
  Refresh,
  Sell,
  ShoppingCart,
  Tickets,
  Van,
} from '@element-plus/icons-vue'
import BaseChart from '@/components/BaseChart.vue'
import { getDashboardOverview, type DashboardOverview } from '@/api/dashboard'
import { formatDate } from '@/composables/useFormat'
import useAppStore from '@/stores/app'
import {
  ProductionDemandStatus,
  ProductionOrderStatus,
  PurchaseOrderStatus,
  SalesOrderStatus,
} from '@/constants/enumCode'

defineOptions({ name: 'BusinessDashboard' })

const menuRoutes = useRouter().getRoutes()
const views = {
  productionDemand: 'product/production_demand/index',
  productionOrder: 'product/production_order/index',
  purchaseOrder: 'purchase/purchase_order/index',
  salesOrder: 'sales/sales_order/index',
  inventoryTransaction: 'inventory/transaction/index',
}

// The same view can have a different path in each organization's menu.
const menuLink = (view: string, query?: LocationQueryRaw) => {
  const name = menuRoutes.find((route) => route.meta.view === view)?.name
  return name ? { name, query } : undefined
}

const appStore = useAppStore()
const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
const loading = ref(false)
const loadError = ref(false)
const overview = ref<DashboardOverview>({
  pendingProductionDemandCount: 0,
  productionOrderStatusCount: {},
  draftPurchaseOrderCount: 0,
  shippedPurchaseOrderCount: 0,
  confirmedSalesOrderCount: 0,
  recentProductionOrders: [],
  recentPurchaseOrders: [],
  recentSalesOrders: [],
})

const today = computed(() =>
  new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(new Date()),
)

const statusLabels: Record<string, string> = {
  '0': '草稿',
  '1': '已下达',
  '2': '生产中',
  '3': '已完成',
  '4': '已取消',
}

const metrics = computed(() => [
  {
    label: '待生产需求',
    value: overview.value.pendingProductionDemandCount,
    note: '等待安排生产',
    icon: DataAnalysis,
    tone: 'blue',
    to: menuLink(views.productionDemand, { status: ProductionDemandStatus.PENDING }),
  },
  {
    label: '生产中订单',
    value: overview.value.productionOrderStatusCount['2'] ?? 0,
    note: `另有 ${overview.value.productionOrderStatusCount['0'] ?? 0} 张草稿`,
    icon: Box,
    tone: 'violet',
    to: menuLink(views.productionOrder, { status: ProductionOrderStatus.IN_PROGRESS }),
  },
  {
    label: '采购在途',
    value: overview.value.shippedPurchaseOrderCount,
    note: `${overview.value.draftPurchaseOrderCount} 张待审批`,
    icon: Van,
    tone: 'orange',
    to: menuLink(views.purchaseOrder, { status: PurchaseOrderStatus.SHIPPED }),
  },
  {
    label: '销售待发货',
    value: overview.value.confirmedSalesOrderCount,
    note: '已确认销售订单',
    icon: ShoppingCart,
    tone: 'green',
    to: menuLink(views.salesOrder, { status: SalesOrderStatus.CONFIRMED }),
  },
])

const taskCounts = computed(() => [
  { name: '待生产需求', value: overview.value.pendingProductionDemandCount },
  { name: '生产中', value: overview.value.productionOrderStatusCount['2'] ?? 0 },
  { name: '生产草稿', value: overview.value.productionOrderStatusCount['0'] ?? 0 },
  { name: '采购在途', value: overview.value.shippedPurchaseOrderCount },
  { name: '采购待审批', value: overview.value.draftPurchaseOrderCount },
  { name: '销售待发货', value: overview.value.confirmedSalesOrderCount },
])

const productionStatus = computed(() =>
  Object.entries(overview.value.productionOrderStatusCount).map(([code, value]) => ({
    name: statusLabels[code] ?? code,
    value,
  })),
)

const purchaseAmountFormat = new Intl.NumberFormat('zh-CN', {
  style: 'currency',
  currency: 'CNY',
})
const compactPurchaseAmountFormat = new Intl.NumberFormat('zh-CN', {
  style: 'currency',
  currency: 'CNY',
  notation: 'compact',
  maximumFractionDigits: 1,
})

function countChart(
  items: { name: string; value: number }[],
  emphasize = false,
  formatValue = (value: number) => `${value.toLocaleString()} 张`,
  formatLabel = (value: number) => value.toLocaleString(),
): EChartsCoreOption {
  const dark = appStore.themeMode === 'dark'
  const captionColor = dark ? '#b1bfce' : '#526377'
  const barColor = emphasize ? (dark ? '#7da9cd' : '#315e82') : dark ? '#8196aa' : '#778a9d'

  return {
    animation: !reduceMotion.value,
    grid: { left: 4, right: 51, top: 5, bottom: 6, containLabel: true },
    tooltip: {
      trigger: 'item',
      renderMode: 'richText',
      formatter: (params: { name: string; value: unknown } | { name: string; value: unknown }[]) => {
        const item = Array.isArray(params) ? params[0] : params
        return item ? `${item.name}：${formatValue(Number(item.value))}` : ''
      },
      borderWidth: 0,
      backgroundColor: dark ? '#303b47' : '#f3f6fa',
      textStyle: { color: dark ? '#edf2f7' : '#202a36' },
      extraCssText: 'box-shadow: none;',
    },
    xAxis: { type: 'value', show: false },
    yAxis: {
      type: 'category',
      inverse: true,
      data: items.map(({ name }) => name),
      axisTick: { show: false },
      axisLine: { show: false },
      axisLabel: { color: captionColor },
    },
    series: [
      {
        type: 'bar',
        barWidth: 14,
        itemStyle: {
          borderRadius: [0, 4, 4, 0],
          color: emphasize
            ? new graphic.LinearGradient(0, 0, 1, 0, [
                { offset: 0, color: barColor },
                { offset: 1, color: dark ? '#a9cbe2' : '#5c8ba0' },
              ])
            : barColor,
        },
        label: {
          show: true,
          position: 'right',
          color: captionColor,
          formatter: (params: { value: unknown }) => formatLabel(Number(params.value)),
        },
        data: items.map(({ value }) => value),
      },
    ],
  }
}

function chartSummary(items: { name: string; value: number }[]) {
  return items.map(({ name, value }) => `${name} ${value.toLocaleString()} 张`).join('，')
}

const taskOption = computed(() => countChart(taskCounts.value, true))
const productionOption = computed(() => countChart(productionStatus.value))

const productionEmpty = computed(() => productionStatus.value.every((item) => item.value === 0))

const recentPurchaseAmounts = computed(() =>
  (overview.value.recentPurchaseOrders ?? [])
    .filter(({ totalAmount }) => totalAmount != null && Number.isFinite(Number(totalAmount)))
    .map(({ purchaseOrderNo, totalAmount }) => ({ name: purchaseOrderNo, value: Number(totalAmount) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6),
)

const purchaseAmountOption = computed(() =>
  countChart(
    recentPurchaseAmounts.value,
    false,
    (value) => purchaseAmountFormat.format(value),
    (value) => compactPurchaseAmountFormat.format(value),
  ),
)
const purchaseAmountSummary = computed(() =>
  recentPurchaseAmounts.value.map(({ name, value }) => `${name} ${purchaseAmountFormat.format(value)}`).join('，'),
)

const productionCompletion = computed(() => {
  const counts = overview.value.productionOrderStatusCount
  const total = Object.values(counts).reduce((sum, value) => sum + value, 0)
  const completed = counts['3'] ?? 0
  return { total, completed, rate: total ? Math.round((completed / total) * 100) : 0 }
})

const progressOption = computed<EChartsCoreOption>(() => {
  const dark = appStore.themeMode === 'dark'
  return {
    animation: !reduceMotion.value,
    tooltip: {
      trigger: 'item',
      formatter: `已完成 ${productionCompletion.value.completed} 张，共 ${productionCompletion.value.total} 张生产订单`,
      borderWidth: 0,
      backgroundColor: dark ? '#303b47' : '#f3f6fa',
      textStyle: { color: dark ? '#edf2f7' : '#202a36' },
      extraCssText: 'box-shadow: none;',
    },
    series: [
      {
        type: 'gauge',
        startAngle: 210,
        endAngle: -30,
        min: 0,
        max: 100,
        radius: '92%',
        center: ['50%', '56%'],
        progress: { show: true, width: 12, roundCap: true, itemStyle: { color: '#245b78' } },
        axisLine: { roundCap: true, lineStyle: { width: 12, color: [[1, dark ? '#2e3845' : '#e6f1f4']] } },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        pointer: { show: false },
        anchor: { show: false },
        title: { show: true, offsetCenter: [0, '38%'], color: '#6f7f89', fontSize: 11 },
        detail: {
          valueAnimation: !reduceMotion.value,
          offsetCenter: [0, '2%'],
          color: dark ? '#ececec' : '#162631',
          fontSize: 26,
          fontWeight: 700,
          formatter: '{value}%',
        },
        data: [
          {
            value: productionCompletion.value.rate,
            name: `已完成 ${productionCompletion.value.completed} / 共 ${productionCompletion.value.total} 张`,
          },
        ],
      },
    ],
  }
})

const syncStatus = computed(() => {
  if (loadError.value) return '同步异常'
  return '数据连接正常'
})

const quickLinks = [
  {
    title: '生产需求',
    description: '安排待生产任务',
    view: views.productionDemand,
    icon: DataAnalysis,
  },
  {
    title: '生产订单',
    description: '跟踪生产执行',
    view: views.productionOrder,
    icon: Box,
  },
  {
    title: '采购订单',
    description: '处理采购进度',
    view: views.purchaseOrder,
    icon: ShoppingCart,
  },
  {
    title: '库存流水',
    description: '追踪库存变化',
    view: views.inventoryTransaction,
    icon: Goods,
  },
].flatMap((link) => {
  const to = menuLink(link.view)
  return to ? [{ ...link, to }] : []
})

const loadData = async () => {
  loading.value = true
  loadError.value = false
  try {
    overview.value = await getDashboardOverview()
  } catch {
    loadError.value = true
  } finally {
    loading.value = false
  }
}

const recentOrders = computed(() =>
  [
    ...(overview.value.recentProductionOrders ?? []).map((row) => ({
      id: `production-${row.id}`,
      title: row.productionOrderNo,
      detail: `${row.materialName ?? '未知物料'} · 计划 ${row.plannedQuantity ?? 0}`,
      time: row.plannedStartTime ?? '',
      to: menuLink(views.productionOrder, { productionOrderNo: row.productionOrderNo }),
      tone: 'production',
      kind: '生产',
      icon: Box,
    })),
    ...(overview.value.recentPurchaseOrders ?? []).map((row) => ({
      id: `purchase-${row.id}`,
      title: row.purchaseOrderNo,
      detail: `${row.supplierName ?? '供应商待补充'} · ${row.materialName ?? '未知物料'}`,
      time: row.orderDate ?? '',
      to: menuLink(views.purchaseOrder, { purchaseOrderNo: row.purchaseOrderNo }),
      tone: 'purchase',
      kind: '采购',
      icon: ShoppingCart,
    })),
    ...(overview.value.recentSalesOrders ?? []).map((row) => ({
      id: `sales-${row.id}`,
      title: row.orderNo,
      detail: `${row.customerName ?? '客户待补充'}`,
      time: (row.orderDate as unknown as string) ?? '',
      to: menuLink(views.salesOrder, { orderNo: row.orderNo }),
      tone: 'sales',
      kind: '销售',
      icon: Sell,
    })),
  ]
    .sort((a, b) => b.time.localeCompare(a.time))
    .slice(0, 6),
)

onMounted(loadData)
</script>

<template>
  <div class="home-container" v-loading="loading">
    <section class="welcome-panel">
      <div>
        <h1>今日业务概览</h1>
        <p class="welcome-date">
          <el-icon aria-hidden="true"><Calendar /></el-icon>
          {{ today }}
        </p>
      </div>
      <div class="welcome-actions">
        <span class="sync-status">
          <i :class="{ 'is-warning': loadError }" aria-hidden="true" />
          {{ syncStatus }}
        </span>
        <el-button :icon="Refresh" :loading="loading" @click="loadData">刷新数据</el-button>
      </div>
    </section>

    <el-alert
      v-if="loadError"
      title="工作台数据暂时无法加载，请检查后端服务"
      type="warning"
      show-icon
      :closable="false"
    />

    <section class="metric-grid" aria-label="核心待办">
      <component
        v-for="metric in metrics"
        :is="metric.to ? RouterLink : 'div'"
        :key="metric.label"
        :to="metric.to"
        class="metric-card"
        :class="{ 'is-actionable': metric.value > 0 }"
      >
        <span class="metric-icon" :class="`metric-icon--${metric.tone}`" aria-hidden="true">
          <component :is="metric.icon" />
        </span>
        <span class="metric-content">
          <small>{{ metric.label }}</small>
          <strong>{{ metric.value.toLocaleString() }}</strong>
          <em>{{ metric.note }}</em>
        </span>
        <el-icon v-if="metric.to" class="metric-card-arrow" aria-hidden="true">
          <ArrowRight />
        </el-icon>
      </component>
    </section>

    <section class="chart-grid">
      <el-card class="dashboard-card" shadow="never">
        <template #header>
          <div class="card-heading">
            <span class="dashboard-icon" aria-hidden="true"><List /></span>
            <div>
              <h2>核心业务待办</h2>
              <p>需要继续处理的生产、采购与销售单据</p>
            </div>
          </div>
        </template>
        <BaseChart role="img" :aria-label="chartSummary(taskCounts)" :option="taskOption" :loading="loading" />
      </el-card>
      <el-card class="dashboard-card" shadow="never">
        <template #header>
          <div class="card-heading">
            <span class="dashboard-icon" aria-hidden="true"><Histogram /></span>
            <div>
              <h2>生产订单状态</h2>
              <p>全部生产订单的流程分布</p>
            </div>
          </div>
        </template>
        <BaseChart
          role="img"
          :aria-label="productionEmpty ? '暂无生产订单' : chartSummary(productionStatus)"
          :option="productionOption"
          :loading="loading"
          :empty="productionEmpty && !loading"
          empty-text="暂无生产订单"
        />
      </el-card>
    </section>

    <section class="chart-grid">
      <el-card class="dashboard-card" shadow="never">
        <template #header>
          <div class="card-heading">
            <span class="dashboard-icon" aria-hidden="true"><Sell /></span>
            <div>
              <h2>近期采购订单金额</h2>
              <p>近期单据中金额最高的 6 张 · 人民币</p>
            </div>
          </div>
        </template>
        <BaseChart
          role="img"
          :aria-label="purchaseAmountSummary || '暂无近期采购订单金额'"
          :option="purchaseAmountOption"
          :loading="loading"
          :empty="!recentPurchaseAmounts.length && !loading"
          empty-text="暂无近期采购订单金额"
        />
      </el-card>
      <el-card class="dashboard-card" shadow="never">
        <template #header>
          <div class="card-heading">
            <span class="dashboard-icon" aria-hidden="true"><Calendar /></span>
            <div>
              <h2>生产订单完成率</h2>
              <p>已完成订单占全部生产订单的比例（含已取消）</p>
            </div>
          </div>
        </template>
        <BaseChart
          role="img"
          :aria-label="
            productionCompletion.total
              ? `生产订单完成率 ${productionCompletion.rate}%，已完成 ${productionCompletion.completed} 张，共 ${productionCompletion.total} 张`
              : '暂无生产订单'
          "
          :option="progressOption"
          :loading="loading"
          :empty="!productionCompletion.total && !loading"
          empty-text="暂无生产订单"
        />
      </el-card>
    </section>

    <section class="lower-grid">
      <el-card class="dashboard-card" shadow="never">
        <template #header>
          <div class="card-heading">
            <span class="dashboard-icon" aria-hidden="true"><Tickets /></span>
            <div>
              <h2>最近业务单据</h2>
              <p>近期生产、采购和销售订单</p>
            </div>
          </div>
        </template>
        <div v-if="recentOrders.length" class="order-list">
          <component
            v-for="item in recentOrders"
            :is="item.to ? RouterLink : 'div'"
            :key="item.id"
            :to="item.to"
            class="order-item"
          >
            <span class="dashboard-icon order-icon" :data-tone="item.tone" aria-hidden="true">
              <component :is="item.icon" />
            </span>
            <span class="order-copy">
              <strong>{{ item.title }}</strong>
              <small>{{ item.kind }} · {{ item.detail }}</small>
            </span>
            <time>{{ formatDate.DateTime(item.time) }}</time>
          </component>
        </div>
        <el-empty v-else description="暂无业务单据" :image-size="64" />
      </el-card>
      <el-card class="dashboard-card" shadow="never">
        <template #header>
          <div class="card-heading">
            <span class="dashboard-icon" aria-hidden="true"><Grid /></span>
            <div>
              <h2>常用入口</h2>
              <p>进入日常业务处理页面</p>
            </div>
          </div>
        </template>
        <div v-if="quickLinks.length" class="quick-links">
          <RouterLink v-for="link in quickLinks" :key="link.title" :to="link.to" class="quick-link">
            <span aria-hidden="true">
              <component :is="link.icon" />
            </span>
            <div>
              <strong>{{ link.title }}</strong>
              <small>{{ link.description }}</small>
            </div>
          </RouterLink>
        </div>
        <el-empty v-else description="暂无可用入口" :image-size="64" />
      </el-card>
    </section>
  </div>
</template>

<style scoped>
.home-container {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--workspace-gap);
}

.welcome-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 8px 1px 5px;
}

h1 {
  color: var(--text-primary);
  font-size: clamp(1.35rem, 1.2rem + 0.8vw, 2rem);
  font-weight: 700;
}

.welcome-date {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 4px;
  color: var(--text-secondary);
  font-size: 12px;
}

.welcome-actions,
.sync-status {
  display: flex;
  align-items: center;
  gap: 9px;
}

.sync-status {
  padding: 5px 8px;
  border-radius: 999px;
  color: var(--text-secondary);
  background: var(--surface-soft);
  font-size: 12px;
}

.sync-status i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--el-color-success);
}

.sync-status i.is-warning {
  background: var(--el-color-warning);
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--workspace-gap);
}

.metric-card {
  position: relative;
  min-width: 0;
  min-height: 98px;
  padding: 17px 18px;
  display: flex;
  align-items: center;
  gap: 12px;
  border: 0;
  border-radius: var(--radius-panel);
  background: var(--panel-background);
  color: inherit;
  text-decoration: none;
  box-shadow: var(--shadow-panel);
}

.metric-card:hover {
  background: color-mix(in srgb, var(--panel-background) 70%, var(--surface-soft));
}

.metric-card-arrow {
  position: absolute;
  top: 16px;
  right: 16px;
  color: var(--text-secondary);
  font-size: 14px;
}

.metric-icon {
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  display: grid;
  place-items: center;
  border-radius: 11px;
  font-size: 18px;
}

.metric-icon--blue {
  color: #245b78;
  background: #e6f1f4;
}

.metric-icon--violet {
  color: #245b78;
  background: #e6f1f4;
}

.metric-icon--orange {
  color: #9a6612;
  background: #fff4de;
}

.metric-icon--green {
  color: #059669;
  background: #ecfdf5;
}

.metric-content {
  min-width: 0;
  padding-right: 18px;
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: baseline;
  gap: 3px 8px;
}

.metric-content small,
.metric-content em {
  color: var(--text-secondary);
  font-size: 11px;
  font-style: normal;
}

.metric-content strong {
  color: var(--text-primary);
  font-size: 23px;
  font-variant-numeric: tabular-nums;
}

.metric-card.is-actionable .metric-content strong {
  color: var(--text-primary);
}

.metric-content em {
  grid-column: 1 / -1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chart-grid,
.lower-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(320px, 0.65fr);
  gap: var(--workspace-gap);
}

.lower-grid {
  grid-template-columns: minmax(0, 1.2fr) minmax(320px, 0.8fr);
}

.dashboard-card {
  border: 0;
  border-radius: var(--radius-panel);
  background: var(--panel-background);
  box-shadow: var(--shadow-panel);
}

.dashboard-card :deep(.el-card__header) {
  padding: 15px 18px 2px;
  border-bottom: 0;
}

.dashboard-card :deep(.el-card__body) {
  padding: 14px 18px;
}

.card-heading {
  display: flex;
  align-items: center;
  gap: 10px;
}

.dashboard-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: var(--radius-control);
  color: var(--text-secondary);
  background: var(--surface-soft);
}

.dashboard-icon > svg {
  width: 17px;
  height: 17px;
}

.card-heading > div {
  min-width: 0;
  display: grid;
  gap: 2px;
}

.card-heading h2 {
  color: var(--text-primary);
  font-size: 15px;
  font-weight: 650;
}

.card-heading p {
  color: var(--text-secondary);
  font-size: 12px;
}

.chart-grid .dashboard-card {
  min-height: 340px;
}

.chart-grid .dashboard-card :deep(.el-card__body) {
  height: 286px;
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.order-item {
  min-height: 58px;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 11px;
  padding-inline: 10px;
  border-radius: var(--radius-control);
  background: var(--surface-soft);
  color: inherit;
  text-decoration: none;
}

.order-item:hover {
  background: var(--button-hover);
}

.order-icon {
  width: 30px;
  height: 30px;
  color: var(--el-color-primary);
  background: color-mix(in srgb, currentColor 12%, var(--panel-background));
}

:global(html.dark .home-container .order-icon[data-tone='production']) {
  color: var(--el-color-primary-light-5);
}

.order-icon[data-tone='purchase'] {
  color: var(--status-warning-text);
}

.order-icon[data-tone='sales'] {
  color: var(--status-success-text);
}

.order-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.order-item strong {
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 600;
}

.order-item small,
.order-item time {
  color: var(--text-secondary);
  font-size: 11px;
}

.quick-links {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}

.quick-link {
  min-height: 76px;
  padding: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  border-radius: var(--radius-control);
  background: var(--surface-soft);
  color: inherit;
  text-decoration: none;
}

.quick-link:hover {
  background: var(--button-hover);
}

.quick-link > span {
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  color: var(--color-primary);
  background: var(--color-primary-soft);
}

.quick-link > div {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.quick-link strong {
  color: var(--text-primary);
  font-size: 12px;
}

.quick-link small {
  color: var(--text-secondary);
  font-size: 10px;
}

@media (max-width: 1100px) {
  .metric-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .chart-grid,
  .lower-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 620px) {
  .metric-grid,
  .quick-links {
    grid-template-columns: 1fr;
  }

  .welcome-panel {
    align-items: flex-start;
    flex-direction: column;
  }

  .order-item {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .order-item time {
    display: none;
  }
}
</style>
