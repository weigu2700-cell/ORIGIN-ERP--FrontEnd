<script setup lang="ts">
import { computed, nextTick, onUnmounted, reactive, ref, watch } from 'vue'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Box,
  Close,
  Collection,
  Document,
  Goods,
  House,
  Menu,
  Plus,
  Search,
  Setting,
  ShoppingCart,
  Tickets,
} from '@element-plus/icons-vue'
import type { PurchaseOrderVo } from '@/types/purchase/purchaseOrder'
import brandLogo from '../../public/origin-manufacturing-logo.svg'
import {
  currency,
  demoDate,
  demoOrders,
  isOverdue,
  makeOrder,
  materials,
  quantity,
  statuses,
  suppliers,
  workflow,
} from './orders'

type OrderStatus = PurchaseOrderVo['status']
type StatusFilter = OrderStatus | 'all'
type DialogView = 'detail' | 'create' | 'confirm'

const topModules = [
  { label: '工作台', icon: House },
  { label: '销售管理', icon: Tickets },
  { label: '生产管理', icon: Goods },
]
const bottomModules = [
  { label: '库存管理', icon: Box },
  { label: '基础资料', icon: Collection },
  { label: '系统管理', icon: Setting },
]

const orders = ref(demoOrders())
const search = ref('')
const status = ref<StatusFilter>('all')
const supplierId = ref('')
const overdueOnly = ref(false)
const page = ref(1)
const pageSize = ref(8)
const selected = ref<string[]>([])
const announcement = ref('')
const menuOpen = ref(false)

const statusCounts = computed(() => {
  const counts = new Map<StatusFilter, number>([['all', orders.value.length]])
  for (const order of orders.value) {
    counts.set(order.status, (counts.get(order.status) ?? 0) + 1)
  }
  return counts
})
const statusOptions = [{ label: '全部订单', value: 'all' as const }, ...statuses.options]
const orderTotal = computed(() => orders.value.reduce((sum, order) => sum + order.totalAmount, 0))
const overdueCount = computed(() => orders.value.filter(isOverdue).length)

const matchingOrders = computed(() => {
  const keyword = search.value.trim().toLowerCase()

  return orders.value.filter((order) => {
    return (
      (status.value === 'all' || order.status === status.value) &&
      (!supplierId.value || order.supplierId === supplierId.value) &&
      (!overdueOnly.value || isOverdue(order)) &&
      (!keyword ||
        [order.purchaseOrderNo, order.materialCode, order.materialName].some((field) =>
          field.toLowerCase().includes(keyword),
        ))
    )
  })
})
const totalPages = computed(() => Math.max(1, Math.ceil(matchingOrders.value.length / pageSize.value)))
const activeFilters = computed(
  () => status.value !== 'all' || !!search.value || !!supplierId.value || overdueOnly.value,
)
const visibleOrders = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return matchingOrders.value.slice(start, start + pageSize.value)
})
const allSelected = computed(
  () => visibleOrders.value.length > 0 && selected.value.length === visibleOrders.value.length,
)
const selectedOrders = computed(() => visibleOrders.value.filter((order) => selected.value.includes(order.id)))

function actionFor(rows: PurchaseOrderVo[]) {
  const current = rows[0]?.status
  if (current === undefined || rows.some((order) => order.status !== current)) return undefined
  return workflow[current]
}

const selectedAction = computed(() => actionFor(selectedOrders.value))

watch([search, status, supplierId, overdueOnly, pageSize], () => {
  page.value = 1
  selected.value = []
})
watch(page, () => {
  selected.value = []
})

function resetFilters() {
  search.value = ''
  status.value = 'all'
  supplierId.value = ''
  overdueOnly.value = false
}

function filterShipped() {
  resetFilters()
  status.value = statuses.SHIPPED
}

function filterByStatus(value: StatusFilter) {
  status.value = value
  overdueOnly.value = false
}

function clearSelection() {
  selected.value = []
  listHeading.value?.focus()
}

function toggleOverdue() {
  if (overdueOnly.value) {
    overdueOnly.value = false
  } else {
    resetFilters()
    overdueOnly.value = true
  }
}

function toggleAll() {
  selected.value = allSelected.value ? [] : visibleOrders.value.map((order) => order.id)
}

const dialog = ref<HTMLDialogElement>()
const listHeading = ref<HTMLHeadingElement>()
const searchField = ref<HTMLInputElement>()
const dialogView = ref<DialogView>('detail')
const detail = ref<PurchaseOrderVo>()
const pendingOrders = ref<PurchaseOrderVo[]>([])
const confirmFromDetail = ref(false)
const pendingAction = computed(() => actionFor(pendingOrders.value))
const createForm = reactive({
  demandNumber: '',
  supplierId: '',
  materialId: '',
  quantity: null as number | null,
  price: null as number | null,
  deliveryDate: '',
})
const draftTotal = computed(() => (createForm.quantity ?? 0) * (createForm.price ?? 0))
const createError = ref('')
let nextOrderId = orders.value.length + 1
let announcementTimer: number | undefined

onUnmounted(() => window.clearTimeout(announcementTimer))

function announce(message: string) {
  window.clearTimeout(announcementTimer)
  announcement.value = message
  announcementTimer = window.setTimeout(() => {
    announcement.value = ''
  }, 5500)
}

function clearFilters() {
  resetFilters()
  searchField.value?.focus()
}

function clearOverdue() {
  overdueOnly.value = false
  searchField.value?.focus()
}

async function showDialog(view: DialogView) {
  dialogView.value = view
  await nextTick()
  if (!dialog.value?.open) {
    dialog.value?.showModal()
  } else {
    dialog.value.querySelector<HTMLElement>('[autofocus]')?.focus()
  }
}

function openDetail(order: PurchaseOrderVo) {
  detail.value = order
  void showDialog('detail')
}

function openCreate() {
  Object.assign(createForm, {
    demandNumber: '',
    supplierId: '',
    materialId: '',
    quantity: null,
    price: null,
    deliveryDate: '',
  })
  createError.value = ''
  void showDialog('create')
}

function startWorkflow(rows: PurchaseOrderVo[]) {
  if (!actionFor(rows)) return
  confirmFromDetail.value = !!dialog.value?.open && dialogView.value === 'detail'
  pendingOrders.value = rows
  void showDialog('confirm')
}

function dismissDialog(event?: Event) {
  if (dialogView.value === 'confirm' && confirmFromDetail.value) {
    event?.preventDefault()
    void showDialog('detail')
  } else if (!event) {
    dialog.value?.close()
  }
}

function confirmWorkflow() {
  const action = pendingAction.value
  if (!action) return

  const ids = new Set(pendingOrders.value.map((order) => order.id))
  orders.value = orders.value.map((order) => {
    if (!ids.has(order.id)) return order
    if (action.next === statuses.RECEIVED) {
      return {
        ...order,
        status: action.next,
        completeQuantity: order.plannedQuantity,
        actualDeliveryDate: demoDate,
      }
    }
    return { ...order, status: action.next }
  })
  selected.value = []
  page.value = Math.min(page.value, totalPages.value)
  dialog.value?.close()
  announce(`已对 ${ids.size} 条订单执行「${action.label}」`)
  void nextTick(() => listHeading.value?.focus())
}

function fillMaterialPrice() {
  createForm.price = materials.find((item) => item.id === createForm.materialId)?.price ?? null
}

function createOrder() {
  const supplier = suppliers.find((item) => item.id === createForm.supplierId)
  const material = materials.find((item) => item.id === createForm.materialId)

  if (
    !supplier ||
    !material ||
    !createForm.demandNumber.trim() ||
    typeof createForm.quantity !== 'number' ||
    typeof createForm.price !== 'number'
  ) {
    createError.value = '请填写采购需求单号、供应商、物料、数量和单价。'
    return
  }

  const order = makeOrder({
    id: nextOrderId++,
    supplier,
    material,
    quantity: createForm.quantity,
    price: createForm.price,
    orderDate: demoDate,
    deliveryDate: createForm.deliveryDate,
    demandNumber: createForm.demandNumber.trim(),
    status: statuses.DRAFT,
  })

  orders.value = [order, ...orders.value]
  resetFilters()
  status.value = statuses.DRAFT
  page.value = 1
  selected.value = []
  dialog.value?.close()
  announce(`已新建采购订单 ${order.purchaseOrderNo}`)
  void nextTick(() => listHeading.value?.focus())
}
</script>

<template>
  <a class="skip-link" href="#order-list">跳到采购订单列表</a>
  <div class="workspace">
    <header class="topbar glass-surface">
      <button
        class="icon-button mobile-menu"
        type="button"
        aria-label="业务导航"
        aria-controls="module-sidebar"
        :aria-expanded="menuOpen"
        @click="menuOpen = !menuOpen"
      >
        <Menu aria-hidden="true" />
      </button>
      <nav class="breadcrumbs" aria-label="当前位置">
        <span>采购管理</span>
        <ArrowRight aria-hidden="true" />
        <span aria-current="page">采购订单</span>
      </nav>
      <div class="topbar-meta">
        <span class="preview-tag">原型预览</span>
        <span class="user-avatar" aria-hidden="true">采</span>
        <span class="user-role">采购员</span>
      </div>
    </header>

    <aside id="module-sidebar" class="sidebar glass-surface" :class="{ 'mobile-open': menuOpen }">
      <div class="brand">
        <img :src="brandLogo" alt="" width="36" height="36" />
        <div>
          <strong>原点智造</strong>
          <span>ORIGIN ERP</span>
        </div>
      </div>

      <nav class="module-nav" aria-label="业务导航">
        <p class="nav-label">业务模块</p>
        <ul>
          <li v-for="item in topModules" :key="item.label" class="nav-row" aria-disabled="true">
            <component :is="item.icon" aria-hidden="true" />
            {{ item.label }}
          </li>
          <li>
            <details class="nav-group" open>
              <summary class="nav-row">
                <ShoppingCart aria-hidden="true" />
                <span>采购管理</span>
                <ArrowDown class="nav-arrow" aria-hidden="true" />
              </summary>
              <ul class="nav-children">
                <li aria-disabled="true"><span>采购需求</span></li>
                <li>
                  <a href="#order-list" aria-current="page" @click="menuOpen = false">采购订单</a>
                </li>
                <li aria-disabled="true"><span>采购入库</span></li>
              </ul>
            </details>
          </li>
          <li v-for="item in bottomModules" :key="item.label" class="nav-row" aria-disabled="true">
            <component :is="item.icon" aria-hidden="true" />
            {{ item.label }}
          </li>
        </ul>
      </nav>

      <div class="sidebar-footer">
        <span class="organization-icon"><House aria-hidden="true" /></span>
        <div>
          <strong>示例组织</strong>
          <span>采购工作区</span>
        </div>
      </div>
    </aside>

    <main class="main-content">
      <div class="main-inner">
        <div class="page-header">
          <h1>采购订单</h1>
          <button class="button button-primary" type="button" @click="openCreate">
            <Plus aria-hidden="true" />
            新建订单
          </button>
        </div>

        <section class="summary-strip" aria-label="采购订单概览">
          <div class="summary-item">
            <span class="summary-label">
              订单总额
              <span class="summary-unit">CNY</span>
            </span>
            <strong class="metric-value">{{ currency.format(orderTotal) }}</strong>
            <span class="summary-caption">汇总全部 {{ orders.length }} 条订单</span>
          </div>
          <button
            type="button"
            class="summary-item summary-button"
            :aria-pressed="status === statuses.SHIPPED && !overdueOnly && !search && !supplierId"
            @click="filterShipped"
          >
            <span class="summary-label">
              待收货
              <ArrowRight aria-hidden="true" />
            </span>
            <strong class="metric-value">
              {{ statusCounts.get(statuses.SHIPPED) ?? 0 }}
              <small>条</small>
            </strong>
            <span class="summary-caption">已发货，等待收货确认</span>
          </button>
          <button type="button" class="summary-item summary-button" :aria-pressed="overdueOnly" @click="toggleOverdue">
            <span class="summary-label">
              逾期待收货
              <ArrowRight aria-hidden="true" />
            </span>
            <strong class="metric-value" :class="{ 'overdue-text': overdueCount }">
              {{ overdueCount }}
              <small>条</small>
            </strong>
            <span class="summary-caption">截至 {{ demoDate }}</span>
          </button>
        </section>

        <section class="order-panel" aria-labelledby="order-list">
          <h2 id="order-list" ref="listHeading" class="visually-hidden list-heading" tabindex="-1">采购订单列表</h2>

          <div class="filter-island">
            <div class="status-filters" role="group" aria-label="按订单状态筛选">
              <button
                v-for="option in statusOptions"
                :key="option.value"
                type="button"
                :aria-pressed="status === option.value && !overdueOnly"
                @click="filterByStatus(option.value)"
              >
                {{ option.label }}
                <span class="filter-count">{{ statusCounts.get(option.value) ?? 0 }}</span>
              </button>
            </div>

            <div class="toolbar">
              <div class="toolbar-filters">
                <div class="search-field">
                  <Search aria-hidden="true" />
                  <label class="visually-hidden" for="order-search">搜索订单号、物料名称或编码</label>
                  <input
                    id="order-search"
                    ref="searchField"
                    v-model="search"
                    type="search"
                    placeholder="搜索订单号或物料"
                  />
                </div>
                <div class="select-field">
                  <label class="visually-hidden" for="supplier-filter">按供应商筛选</label>
                  <select id="supplier-filter" v-model="supplierId">
                    <option value="">全部供应商</option>
                    <option v-for="supplier in suppliers" :key="supplier.id" :value="supplier.id">
                      {{ supplier.name }}
                    </option>
                  </select>
                  <ArrowDown aria-hidden="true" />
                </div>
                <button v-if="overdueOnly" type="button" class="filter-token" @click="clearOverdue">
                  <span class="visually-hidden">清除筛选：</span>
                  逾期待收货
                  <Close aria-hidden="true" />
                </button>
                <button v-if="activeFilters" type="button" class="text-button" @click="clearFilters">重置</button>
              </div>
            </div>
            <div v-if="selected.length" class="selection-bar">
              <div class="toolbar-selection">
                <span>已选 {{ selected.length }} 条</span>
                <button
                  v-if="selectedAction"
                  type="button"
                  class="button button-secondary batch-button"
                  @click="startWorkflow(selectedOrders)"
                >
                  {{ selectedAction.label }}
                </button>
                <span v-else-if="selected.length > 1" class="selection-hint">可批量处理同状态订单</span>
                <button type="button" class="text-button" @click="clearSelection">取消选择</button>
              </div>
            </div>
          </div>

          <div class="table-island">
            <div class="table-region" role="region" aria-labelledby="order-list" tabindex="0">
              <table>
                <thead>
                  <tr>
                    <th scope="col" class="checkbox-cell">
                      <label class="checkbox-target">
                        <input
                          type="checkbox"
                          aria-label="选择当前页全部订单"
                          :checked="allSelected"
                          :indeterminate="selected.length > 0 && !allSelected"
                          :disabled="!visibleOrders.length"
                          @change="toggleAll"
                        />
                      </label>
                    </th>
                    <th scope="col">采购订单号</th>
                    <th scope="col">供应商</th>
                    <th scope="col">物料</th>
                    <th scope="col" class="number-cell">订单金额</th>
                    <th scope="col">预计交货</th>
                    <th scope="col">状态</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="order in visibleOrders"
                    :key="order.id"
                    :class="{ 'row-selected': selected.includes(order.id) }"
                  >
                    <td class="checkbox-cell">
                      <label class="checkbox-target">
                        <input
                          v-model="selected"
                          type="checkbox"
                          :value="order.id"
                          :aria-label="`选择订单 ${order.purchaseOrderNo}`"
                        />
                      </label>
                    </td>
                    <th scope="row">
                      <button class="order-link mono" type="button" @click="openDetail(order)">
                        {{ order.purchaseOrderNo }}
                      </button>
                      <span class="cell-secondary mono">{{ order.purchaseDemandNo }}</span>
                    </th>
                    <td>{{ order.supplierName }}</td>
                    <td>
                      {{ order.materialName }}
                      <span class="cell-secondary mono">{{ order.materialCode }}</span>
                    </td>
                    <td class="number-cell">{{ currency.format(order.totalAmount) }}</td>
                    <td>
                      <time class="mono" :datetime="order.expectedDeliveryDate">{{ order.expectedDeliveryDate }}</time>
                      <span v-if="isOverdue(order)" class="cell-secondary overdue-text">已逾期</span>
                    </td>
                    <td>
                      <span class="state-tag" :data-status="order.status">{{ statuses.labelOf(order.status) }}</span>
                    </td>
                  </tr>
                  <tr v-if="!visibleOrders.length">
                    <td colspan="7" class="empty-cell">
                      <Document aria-hidden="true" />
                      <strong>没有符合条件的订单</strong>
                      <button type="button" class="text-button" @click="clearFilters">清除筛选</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="panel-footer">
              <p aria-live="polite">共 {{ matchingOrders.length }} 条订单</p>
              <div class="pagination" role="group" aria-label="订单列表分页">
                <div class="select-field page-size">
                  <label class="visually-hidden" for="page-size">每页订单数</label>
                  <select id="page-size" v-model.number="pageSize">
                    <option :value="8">8 条 / 页</option>
                    <option :value="16">16 条 / 页</option>
                    <option :value="24">24 条 / 页</option>
                  </select>
                  <ArrowDown aria-hidden="true" />
                </div>
                <button
                  type="button"
                  class="icon-button page-button"
                  aria-label="上一页"
                  :disabled="page === 1"
                  @click="page--"
                >
                  <ArrowLeft aria-hidden="true" />
                </button>
                <span class="pagination-position">{{ page }} / {{ totalPages }}</span>
                <button
                  type="button"
                  class="icon-button page-button"
                  aria-label="下一页"
                  :disabled="page === totalPages"
                  @click="page++"
                >
                  <ArrowRight aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
        <p class="action-feedback" role="status">{{ announcement }}</p>
      </div>
    </main>
  </div>

  <dialog
    ref="dialog"
    class="order-dialog glass-surface"
    :class="{ 'confirmation-dialog': dialogView === 'confirm' }"
    aria-labelledby="dialog-title"
    @cancel="dismissDialog"
  >
    <div class="dialog-content">
      <header class="dialog-header">
        <div v-if="dialogView === 'detail' && detail">
          <h2 id="dialog-title">采购订单详情</h2>
          <p class="mono">{{ detail.purchaseOrderNo }}</p>
        </div>
        <div v-else>
          <h2 id="dialog-title">{{ dialogView === 'create' ? '新建采购订单' : pendingAction?.label }}</h2>
          <p v-if="dialogView === 'create'">新订单将保存为草稿</p>
        </div>
        <button
          class="icon-button"
          type="button"
          aria-label="关闭弹窗"
          :autofocus="dialogView === 'detail'"
          @click="dismissDialog()"
        >
          <Close aria-hidden="true" />
        </button>
      </header>

      <template v-if="dialogView === 'detail' && detail">
        <div class="dialog-body">
          <ol class="progress-steps" aria-label="订单进度">
            <li
              v-for="step in statuses.options"
              :key="step.value"
              :aria-current="step.value === detail.status ? 'step' : undefined"
              :class="{ 'step-reached': step.value <= detail.status }"
            >
              <span>{{ step.label }}</span>
            </li>
          </ol>
          <section class="detail-section" aria-labelledby="detail-basic">
            <h3 id="detail-basic">订单信息</h3>
            <dl class="detail-grid">
              <div>
                <dt>供应商</dt>
                <dd>{{ detail.supplierName }}</dd>
              </div>
              <div>
                <dt>采购需求单号</dt>
                <dd class="mono">{{ detail.purchaseDemandNo }}</dd>
              </div>
              <div>
                <dt>订单日期</dt>
                <dd class="mono">{{ detail.orderDate }}</dd>
              </div>
              <div>
                <dt>预计交货</dt>
                <dd class="mono">
                  {{ detail.expectedDeliveryDate }}
                  <span v-if="isOverdue(detail)" class="overdue-text">已逾期</span>
                </dd>
              </div>
              <div>
                <dt>实际到货</dt>
                <dd class="mono">{{ detail.actualDeliveryDate ?? '—' }}</dd>
              </div>
            </dl>
          </section>

          <section class="detail-section" aria-labelledby="detail-material">
            <h3 id="detail-material">物料明细</h3>
            <p>
              {{ detail.materialName }}
              <span class="inline-secondary mono">{{ detail.materialCode }}</span>
            </p>
            <dl class="detail-grid detail-numbers">
              <div>
                <dt>计划数量</dt>
                <dd>{{ quantity.format(detail.plannedQuantity) }}</dd>
              </div>
              <div>
                <dt>到货数量</dt>
                <dd>{{ quantity.format(detail.completeQuantity) }}</dd>
              </div>
              <div>
                <dt>采购单价</dt>
                <dd>{{ currency.format(detail.unitPrice) }}</dd>
              </div>
              <div>
                <dt>订单金额</dt>
                <dd>{{ currency.format(detail.totalAmount) }}</dd>
              </div>
            </dl>
          </section>
        </div>
        <footer class="dialog-footer">
          <button type="button" class="button button-secondary" @click="dialog?.close()">关闭</button>
          <button
            v-if="workflow[detail.status]"
            type="button"
            class="button button-primary"
            @click="startWorkflow([detail])"
          >
            {{ workflow[detail.status]?.label }}
          </button>
        </footer>
      </template>

      <form v-else-if="dialogView === 'create'" class="dialog-form" @submit.prevent="createOrder">
        <div class="dialog-body form-grid">
          <label class="form-field">
            采购需求单号
            <input
              v-model="createForm.demandNumber"
              required
              maxlength="40"
              placeholder="例如 PR-202612-001"
              autofocus
            />
          </label>
          <label class="form-field">
            供应商
            <select v-model="createForm.supplierId" required>
              <option disabled value="">选择供应商</option>
              <option v-for="supplier in suppliers" :key="supplier.id" :value="supplier.id">{{ supplier.name }}</option>
            </select>
          </label>
          <label class="form-field">
            物料
            <select v-model="createForm.materialId" required @change="fillMaterialPrice">
              <option disabled value="">选择物料</option>
              <option v-for="material in materials" :key="material.id" :value="material.id">{{ material.name }}</option>
            </select>
          </label>
          <label class="form-field">
            预计交货
            <input v-model="createForm.deliveryDate" type="date" :min="demoDate" required />
          </label>
          <label class="form-field">
            计划数量
            <input
              v-model.number="createForm.quantity"
              type="number"
              min="0.0001"
              max="1000000"
              step="0.0001"
              required
            />
          </label>
          <label class="form-field">
            采购单价（元）
            <input v-model.number="createForm.price" type="number" min="0.01" max="1000000" step="0.01" required />
          </label>
          <p v-if="createError" class="form-error" role="alert">{{ createError }}</p>
          <p class="form-total">
            订单金额
            <strong>{{ currency.format(draftTotal) }}</strong>
          </p>
        </div>
        <footer class="dialog-footer">
          <button type="button" class="button button-secondary" @click="dialog?.close()">取消</button>
          <button type="submit" class="button button-primary">保存草稿</button>
        </footer>
      </form>

      <template v-else-if="dialogView === 'confirm' && pendingAction">
        <div class="dialog-body">
          <p>将 {{ pendingOrders.length }} 条订单的状态更新为「{{ statuses.labelOf(pendingAction.next) }}」。</p>
        </div>
        <footer class="dialog-footer">
          <button type="button" class="button button-secondary" autofocus @click="dismissDialog()">取消</button>
          <button type="button" class="button button-primary" @click="confirmWorkflow">确认</button>
        </footer>
      </template>
    </div>
  </dialog>
</template>
