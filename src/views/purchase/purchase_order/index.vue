<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowRight, Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import ProPageHeader, { type ProPageHeaderCard } from '@/components/ProPageHeader.vue'
import ProToolbar from '@/components/ProToolbar.vue'
import ProTable, { type ProColumn } from '@/components/ProTable.vue'
import Selector from './components/selector.vue'
import SaveDialog from './components/save.vue'
import DetailDialog from './components/detail.vue'
import { createPurchaseOrder, getPagePurchaseOrder, updatePurchaseOrder } from '@/api/purchase/purchaseOrder'
import type {
  PurchaseOrderAdd,
  PurchaseOrderQuery,
  PurchaseOrderVo,
  PurchaseOrderUpdate,
} from '@/types/purchase/purchaseOrder'
import type { PageResult } from '@/types/common'
import { runBatchWorkflow } from '@/api/batchWorkflow'
import { formatDate, formatDecimal } from '@/composables/useFormat'
import { PurchaseOrderStatus } from '@/constants/enumCode'
import { isPurchaseDeliveryOverdue, purchaseOrderTagType, summarizePurchaseOrderPage } from './orderPresentation'

const { purchaseOrderNo, status } = useRoute().query
const queryData = reactive<PurchaseOrderQuery>({
  pageNum: 1,
  pageSize: 10,
  purchaseOrderNo: typeof purchaseOrderNo === 'string' ? purchaseOrderNo : '',
  materialId: '',
  supplierId: '',
  status: PurchaseOrderStatus.options.find((option) => String(option.value) === status)?.value ?? '',
})
const tableData = ref<PageResult<PurchaseOrderVo>>()
const loading = ref(false)
const loadFailed = ref(false)
let requestVersion = 0
const selectedRow = ref<PurchaseOrderVo | null>(null)
const selectedRows = ref<PurchaseOrderVo[]>([])
const saveVisible = ref(false)
const saveMode = ref<'add' | 'edit'>('add')
const detailVisible = ref(false)
const detailId = ref<string>()

const statusOptions: ProPageHeaderCard[] = [{ label: '全部订单', value: '' }, ...PurchaseOrderStatus.options]
const orders = computed(() => tableData.value?.records ?? [])
const refreshedAt = ref(new Date())
const today = computed(() => formatDate.custom(refreshedAt.value, 'YYYY-MM-DD'))
const overview = computed(() => summarizePurchaseOrderPage(orders.value, refreshedAt.value))
const workflowMap: Partial<Record<number, { label: string; next: number }>> = {
  [PurchaseOrderStatus.DRAFT]: { label: '审批订单', next: PurchaseOrderStatus.APPROVED },
  [PurchaseOrderStatus.APPROVED]: { label: '确认发货', next: PurchaseOrderStatus.SHIPPED },
  [PurchaseOrderStatus.SHIPPED]: { label: '确认收货', next: PurchaseOrderStatus.RECEIVED },
  [PurchaseOrderStatus.RECEIVED]: { label: '关闭订单', next: PurchaseOrderStatus.CLOSED },
}
const workflow = computed(() => {
  const rows = selectedRows.value
  return rows.length && rows.every((row) => row.status === rows[0]?.status)
    ? (workflowMap[rows[0]!.status] ?? null)
    : null
})
const columns: ProColumn<PurchaseOrderVo>[] = [
  { label: '采购订单号', prop: 'purchaseOrderNo', minWidth: 160, slot: 'order' },
  { label: '供应商', prop: 'supplierName', minWidth: 155, slot: 'supplier' },
  { label: '物料', prop: 'materialName', minWidth: 140, slot: 'material' },
  { label: '到货 / 计划', prop: 'completeQuantity', width: 110, align: 'right', slot: 'quantity' },
  { label: '订单金额', prop: 'totalAmount', width: 138, align: 'right', slot: 'totalAmount' },
  { label: '预计交货', prop: 'expectedDeliveryDate', width: 120, slot: 'expectedDeliveryDate' },
  { label: '状态', prop: 'status', minWidth: 88, slot: 'status' },
]

const loadData = async () => {
  const version = ++requestVersion
  selectedRow.value = null
  selectedRows.value = []
  loading.value = true
  loadFailed.value = false
  try {
    const result = await getPagePurchaseOrder({ ...queryData })
    if (version === requestVersion) {
      refreshedAt.value = new Date()
      tableData.value = result
    }
  } catch {
    if (version === requestVersion) {
      tableData.value = undefined
      loadFailed.value = true
    }
  } finally {
    if (version === requestVersion) loading.value = false
  }
}

const query = () => {
  queryData.pageNum = 1
  loadData()
}

const reset = () => {
  Object.assign(queryData, { pageNum: 1, purchaseOrderNo: '', materialId: '', supplierId: '', status: '' })
  loadData()
}

const changeStatusFilter = (status: string | number) => {
  queryData.status = PurchaseOrderStatus.options.find((option) => String(option.value) === String(status))?.value ?? ''
  query()
}

const openAdd = () => {
  saveMode.value = 'add'
  saveVisible.value = true
}

const openEdit = () => {
  if (!selectedRow.value) return void ElMessage.warning('请选择一条采购订单')
  if (selectedRow.value.status !== PurchaseOrderStatus.DRAFT) return void ElMessage.warning('仅草稿采购订单可编辑')
  saveMode.value = 'edit'
  saveVisible.value = true
}

const openDetail = (row: PurchaseOrderVo) => {
  detailId.value = row.id
  detailVisible.value = true
}

const submit = async (data: PurchaseOrderAdd | PurchaseOrderUpdate) => {
  if (saveMode.value === 'edit' && selectedRow.value)
    await updatePurchaseOrder(selectedRow.value.id, data as PurchaseOrderUpdate)
  else await createPurchaseOrder(data as PurchaseOrderAdd)
  ElMessage.success(saveMode.value === 'edit' ? '采购订单更新成功' : '采购订单创建成功')
  saveVisible.value = false
  loadData()
}

const advanceWorkflow = async () => {
  if (!selectedRows.value.length || !workflow.value) return void ElMessage.warning('请选择相同状态的采购订单')
  const action = workflow.value
  try {
    const operation =
      action.next === PurchaseOrderStatus.APPROVED
        ? 'approve'
        : action.next === PurchaseOrderStatus.SHIPPED
          ? 'ship'
          : action.next === PurchaseOrderStatus.RECEIVED
            ? 'receive'
            : 'close'
    await runBatchWorkflow(
      'purchase-order',
      operation,
      action.label,
      selectedRows.value.map((row) => ({ id: row.id, number: row.purchaseOrderNo })),
    )
    loadData()
  } catch {
    /* 用户取消或请求失败 */
  }
}

onMounted(loadData)
onBeforeUnmount(() => {
  requestVersion++
})
</script>

<template>
  <div class="purchase-orders">
    <ProPageHeader
      title="采购订单"
      :cards="statusOptions"
      :model-value="queryData.status"
      filter-style="segmented"
      @change="changeStatusFilter"
    >
      <template #actions>
        <el-button type="primary" :icon="Plus" @click="openAdd">新建订单</el-button>
      </template>
      <template #overview>
        <section class="order-overview" aria-label="当前页订单概览">
          <div class="order-metric workspace-panel">
            <span>本页订单总额</span>
            <strong>¥ {{ formatDecimal.thousand(overview.amount, 2) }}</strong>
          </div>
          <button
            type="button"
            class="order-metric workspace-panel metric-filter"
            :aria-pressed="queryData.status === PurchaseOrderStatus.SHIPPED"
            @click="changeStatusFilter(PurchaseOrderStatus.SHIPPED)"
          >
            <span>
              本页待收货
              <el-icon aria-hidden="true"><ArrowRight /></el-icon>
            </span>
            <strong>
              {{ overview.shipped }}
              <small>条</small>
            </strong>
          </button>
          <div class="order-metric workspace-panel">
            <span>本页逾期待收货</span>
            <strong :class="{ overdue: overview.overdue > 0 }">
              {{ overview.overdue }}
              <small>条</small>
            </strong>
          </div>
        </section>
      </template>
      <template #search>
        <Selector
          :query-data="queryData"
          @update="(filters) => Object.assign(queryData, filters)"
          @query="query"
          @reset="reset"
        />
      </template>
      <template #toolbar>
        <ProToolbar
          :show-add="false"
          :show-delete="false"
          :show-export="false"
          :show-status="!!workflow"
          :status-label="workflow?.label"
          @edit="openEdit"
          @status="advanceWorkflow"
          @refresh="loadData"
        />
      </template>
    </ProPageHeader>
    <section class="order-table" aria-label="采购订单列表">
      <div v-if="loadFailed" class="load-error workspace-panel" role="status">
        <span>采购订单加载失败。</span>
        <el-button link type="primary" @click="loadData">重试</el-button>
      </div>
      <ProTable
        :data="orders"
        :columns="columns"
        :total="tableData?.total ?? 0"
        :page="queryData.pageNum"
        :page-size="queryData.pageSize"
        :loading="loading"
        label="采购订单数据"
        @update:page="
          (page: number) => {
            queryData.pageNum = page
            loadData()
          }
        "
        @update:page-size="
          (size: number) => {
            queryData.pageSize = size
            queryData.pageNum = 1
            loadData()
          }
        "
        @selection-change="
          (rows: PurchaseOrderVo[]) => {
            selectedRows = rows
            selectedRow = rows.length === 1 ? rows[0]! : null
          }
        "
        @row-dblclick="openDetail"
      >
        <template #status="{ row }">
          <el-tag class="workspace-status" :type="purchaseOrderTagType(row.status)" size="small" round>
            {{ PurchaseOrderStatus.labelOf(row.status) }}
          </el-tag>
        </template>
        <template #order="{ row }">
          <button type="button" class="order-link" @click.stop="openDetail(row)">{{ row.purchaseOrderNo }}</button>
          <small class="table-secondary">{{ row.purchaseDemandNo || '—' }}</small>
        </template>
        <template #supplier="{ row }">{{ row.supplierName || '待选择供应商' }}</template>
        <template #material="{ row }">
          <div>{{ row.materialName }}</div>
          <small class="table-secondary">{{ row.materialCode }}</small>
        </template>
        <template #quantity="{ row }">
          <div class="tabular">{{ formatDecimal.default(row.completeQuantity, 4) }}</div>
          <small class="table-secondary">{{ formatDecimal.default(row.plannedQuantity, 4) }}</small>
        </template>
        <template #totalAmount="{ row }">
          <strong class="tabular">¥ {{ formatDecimal.thousand(row.totalAmount, 2) }}</strong>
        </template>
        <template #expectedDeliveryDate="{ row }">
          <time
            class="tabular"
            :datetime="row.expectedDeliveryDate"
            :title="formatDate.DateTime(row.expectedDeliveryDate)"
          >
            {{ formatDate.custom(row.expectedDeliveryDate, 'YYYY-MM-DD') }}
          </time>
          <small v-if="isPurchaseDeliveryOverdue(row, today)" class="table-secondary overdue">已逾期</small>
        </template>
      </ProTable>
    </section>
  </div>
  <SaveDialog
    :visible="saveVisible"
    :mode="saveMode"
    :row="selectedRow"
    @cancel="saveVisible = false"
    @submit="submit"
  />
  <DetailDialog :visible="detailVisible" :order-id="detailId" @cancel="detailVisible = false" />
</template>

<style scoped>
.purchase-orders {
  width: 100%;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--workspace-gap);
}

.order-table {
  flex: 1 0 380px;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.order-overview {
  display: grid;
  grid-template-columns: 1.2fr repeat(2, minmax(0, 1fr));
  gap: var(--workspace-gap);
}

.order-metric {
  display: grid;
  gap: 5px;
  min-width: 0;
  padding: 13px 16px;
  border: 0;
  text-align: left;
}

.order-metric > span {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  color: var(--text-secondary);
  font-size: 12px;
}

.order-metric strong {
  font-size: clamp(1.15rem, 1rem + 0.7vw, 1.7rem);
  font-variant-numeric: tabular-nums;
}

.order-metric small {
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 500;
}

.metric-filter {
  cursor: pointer;
}

.metric-filter:hover,
.metric-filter[aria-pressed='true'] {
  background: var(--button-hover);
}

.metric-filter:focus-visible,
.order-link:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}

.order-link {
  padding: 0;
  border: 0;
  border-radius: 3px;
  background: transparent;
  color: var(--el-color-primary);
  font: inherit;
  font-weight: 650;
  cursor: pointer;
}

:global(html.dark) .order-link {
  color: var(--el-color-primary-light-5);
}

.order-link:hover {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.table-secondary {
  display: block;
  color: var(--text-secondary);
  font-size: 11px;
  line-height: 1.3;
  font-variant-numeric: tabular-nums;
}

.tabular {
  font-variant-numeric: tabular-nums;
}

.overdue {
  color: var(--status-danger-text);
}

.load-error {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 12px;
}

@media (max-width: 560px) {
  .order-overview {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .order-metric:first-child {
    grid-column: 1 / -1;
  }
}
</style>
