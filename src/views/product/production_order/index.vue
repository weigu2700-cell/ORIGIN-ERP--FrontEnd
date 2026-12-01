<script setup lang="ts">
import ProTable, { type ProColumn } from '@/components/ProTable.vue'
import { computed, onMounted, ref, reactive } from 'vue'
import { useRoute } from 'vue-router'
import { getPageProductionOrder, createProductionOrder, cancelProductionOrder } from '@/api/product/productionOrder'
import type { ProductionOrderVo, ProductionOrderQuery, ProductionOrderAdd } from '@/types/product/productionOrder'
import type { PageResult } from '@/types/common'
import ProToolbar from '@/components/ProToolbar.vue'
import Selector from './components/selector.vue'
import SaveDialog from './components/saveDialog.vue'
import DetailDialog from './components/detailDialog.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { formatDate, formatDecimal } from '@/composables/useFormat'
import ProPageHeader, { type ProPageHeaderCard } from '@/components/ProPageHeader.vue'
import { ProductionOrderStatus } from '@/constants/enumCode'
import { runBatchWorkflow } from '@/api/batchWorkflow'

defineOptions({ name: 'ProductionOrderPage' })

const { productionOrderNo, status } = useRoute().query
const queryData = reactive<ProductionOrderQuery>({
  pageNum: 1,
  pageSize: 10,
  productionOrderNo: typeof productionOrderNo === 'string' ? productionOrderNo : '',
  productionDemandNo: '',
  materialId: '',
  status: ProductionOrderStatus.options.find((option) => String(option.value) === status)?.value,
  plannedStartTime: '',
  plannedEndTime: '',
})

const tableData = ref<PageResult<ProductionOrderVo>>()
const selectedRowId = ref<string>()
const selectedRows = ref<ProductionOrderVo[]>([])
const visible = ref<boolean>(false)
const detailVisible = ref<boolean>(false)
const currentDetailId = ref<string>()
const model = ref<'add' | 'edit'>('add')
const selectedRow = computed(
  () => tableData.value?.records?.find((item) => String(item.id) === String(selectedRowId.value)) ?? null,
)
const workflow = computed(() => {
  const rows = selectedRows.value
  if (!rows.length || !rows.every((row) => row.status === rows[0]?.status)) return null
  return (
    (
      {
        [ProductionOrderStatus.DRAFT]: { label: '下达生产', action: 'release' },
        [ProductionOrderStatus.RELEASED]: { label: '开始生产', action: 'start' },
        [ProductionOrderStatus.IN_PROGRESS]: { label: '完成生产', action: 'complete' },
      } as const
    )[rows[0]!.status as 0 | 1 | 2] ?? null
  )
})

const handleSelectionChange = (rows: ProductionOrderVo[]) => {
  selectedRows.value = rows
  selectedRowId.value = rows.length === 1 ? String(rows[0]!.id) : undefined
}

const formatOptionalDate = (value?: string | null) => (value ? formatDate.DateTime(value) : '-')

const loadData = async () => {
  selectedRows.value = []
  selectedRowId.value = undefined
  tableData.value = await getPageProductionOrder(queryData)
}

const columns = ref<ProColumn<ProductionOrderVo>[]>([
  { label: '状态', prop: 'status', width: 100, slot: 'status' },
  { label: '生产订单号', prop: 'productionOrderNo', width: 180 },
  { label: '需求单号', prop: 'productionDemandNo', width: 180 },
  { label: '物料编码', prop: 'materialCode', width: 150 },
  { label: '物料名称', prop: 'materialName', width: 180 },
  { label: '计划数量', prop: 'plannedQuantity', width: 100, slot: 'plannedQuantity' },
  { label: '完工数量', prop: 'completedQuantity', width: 100, slot: 'completedQuantity' },
  { label: '计划开始时间', prop: 'plannedStartTime', width: 180, slot: 'plannedStartTime' },
  { label: '计划结束时间', prop: 'plannedEndTime', width: 180, slot: 'plannedEndTime' },
  { label: '实际开始时间', prop: 'actualStartTime', width: 180, slot: 'actualStartTime' },
  { label: '实际结束时间', prop: 'actualEndTime', width: 180, slot: 'actualEndTime' },
  { label: '备注', prop: 'remark', minWidth: 150 },
])

const statusMap: Record<number, { label: string; type: 'info' | 'success' | 'warning' | 'danger' }> = {
  [ProductionOrderStatus.DRAFT]: {
    label: ProductionOrderStatus.labelOf(ProductionOrderStatus.DRAFT),
    type: 'info',
  },
  [ProductionOrderStatus.RELEASED]: {
    label: ProductionOrderStatus.labelOf(ProductionOrderStatus.RELEASED),
    type: 'success',
  },
  [ProductionOrderStatus.IN_PROGRESS]: {
    label: ProductionOrderStatus.labelOf(ProductionOrderStatus.IN_PROGRESS),
    type: 'warning',
  },
  [ProductionOrderStatus.COMPLETED]: {
    label: ProductionOrderStatus.labelOf(ProductionOrderStatus.COMPLETED),
    type: 'success',
  },
  [ProductionOrderStatus.CANCELLED]: {
    label: ProductionOrderStatus.labelOf(ProductionOrderStatus.CANCELLED),
    type: 'danger',
  },
}

const quickStatusOptions = [
  {
    label: ProductionOrderStatus.labelOf(ProductionOrderStatus.DRAFT),
    value: ProductionOrderStatus.DRAFT,
    tone: 'info',
  },
  {
    label: ProductionOrderStatus.labelOf(ProductionOrderStatus.RELEASED),
    value: ProductionOrderStatus.RELEASED,
    tone: 'success',
  },
  {
    label: ProductionOrderStatus.labelOf(ProductionOrderStatus.IN_PROGRESS),
    value: ProductionOrderStatus.IN_PROGRESS,
    tone: 'warning',
  },
  {
    label: ProductionOrderStatus.labelOf(ProductionOrderStatus.COMPLETED),
    value: ProductionOrderStatus.COMPLETED,
    tone: 'success',
  },
  {
    label: ProductionOrderStatus.labelOf(ProductionOrderStatus.CANCELLED),
    value: ProductionOrderStatus.CANCELLED,
    tone: 'danger',
  },
] as const

const statusCards = computed<ProPageHeaderCard[]>(() => {
  const counts = new Map<number, number>()
  for (const record of tableData.value?.records ?? []) {
    counts.set(record.status, (counts.get(record.status) ?? 0) + 1)
  }
  return quickStatusOptions.map((option) => ({
    ...option,
    count: counts.get(option.value) ?? 0,
    hint: '条 · 当前页',
  }))
})

const handleQuery = () => {
  queryData.pageNum = 1
  loadData()
}

const handleQuickStatus = (status: string | number | null) => {
  queryData.status = ProductionOrderStatus.options.find((option) => option.value === Number(status))?.value
  handleQuery()
}

const handleReset = () => {
  queryData.productionOrderNo = ''
  queryData.productionDemandNo = ''
  queryData.materialId = ''
  queryData.status = undefined
  queryData.plannedStartTime = ''
  queryData.plannedEndTime = ''
  queryData.pageNum = 1
  loadData()
}

const handleAdd = () => {
  visible.value = true
  model.value = 'add'
}

const advanceWorkflow = async () => {
  if (!selectedRows.value.length || !workflow.value) {
    ElMessage.warning('请选择可流转的生产订单')
    return
  }
  const action = workflow.value
  try {
    await runBatchWorkflow(
      'production-order',
      action.action,
      action.label,
      selectedRows.value.map((row) => ({ id: row.id, number: row.productionOrderNo })),
    )
    loadData()
  } catch {
    // 用户取消或请求失败
  }
}

const handleDelete = async () => {
  if (!selectedRowId.value) {
    ElMessage.warning('请选择一条数据进行删除')
    return
  }

  try {
    if (selectedRow.value?.status !== 0) {
      ElMessage.warning('仅草稿生产订单可取消')
      return
    }
    await ElMessageBox.confirm('取消后将无法继续下达，确定取消该生产订单吗？', '取消订单', {
      type: 'warning',
    })
    await cancelProductionOrder(selectedRowId.value)
    ElMessage.success('取消成功')
    await loadData()
  } catch {
    // 用户取消或请求失败
  }
}

const handleRefresh = () => {
  loadData()
}

const handleRowDblclick = (row: ProductionOrderVo) => {
  currentDetailId.value = String(row.id)
  detailVisible.value = true
}

const handleSubmit = async (data: ProductionOrderAdd) => {
  try {
    await createProductionOrder(data)
    ElMessage.success(model.value === 'edit' ? '修改成功' : '新增成功')
    visible.value = false
    await loadData()
  } catch {
    ElMessage.error('保存失败')
  }
}

const handleCancel = () => {
  visible.value = false
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="container">
    <ProPageHeader
      title="生产订单"
      description="安排生产计划，跟踪订单执行与完工进度"
      :summary="`符合筛选条件 ${(tableData?.total ?? 0).toLocaleString()} 条`"
      :cards="statusCards"
      :model-value="queryData.status"
      @change="handleQuickStatus"
    >
      <template #search>
        <Selector :queryData="queryData" @query="handleQuery" @reset="handleReset" />
      </template>
      <template #toolbar>
        <ProToolbar
          :show-edit="false"
          :show-delete="selectedRow?.status === 0"
          delete-label="取消订单"
          :show-export="false"
          :show-status="!!workflow"
          :status-label="workflow?.label"
          @add="handleAdd"
          @delete="handleDelete"
          @status="advanceWorkflow"
          @refresh="handleRefresh"
        />
      </template>
    </ProPageHeader>
    <section class="table">
      <ProTable
        :data="tableData?.records ?? []"
        :columns="columns"
        :total="tableData?.total ?? 0"
        :page="queryData.pageNum"
        :page-size="queryData.pageSize"
        @update:page="
          (p: number) => {
            queryData.pageNum = p
            loadData()
          }
        "
        @update:pageSize="
          (s: number) => {
            queryData.pageSize = s
            queryData.pageNum = 1
            loadData()
          }
        "
        @selectionChange="handleSelectionChange"
        @rowDblclick="handleRowDblclick"
      >
        <template #plannedQuantity="{ row }">
          {{ formatDecimal.default(row.plannedQuantity, 0) }}
        </template>
        <template #completedQuantity="{ row }">{{ formatDecimal.default(row.completedQuantity, 0) }}</template>
        <template #plannedStartTime="{ row }">{{ formatDate.DateTime(row.plannedStartTime) }}</template>
        <template #plannedEndTime="{ row }">{{ formatDate.DateTime(row.plannedEndTime) }}</template>
        <template #actualStartTime="{ row }">{{ formatOptionalDate(row.actualStartTime) }}</template>
        <template #actualEndTime="{ row }">{{ formatOptionalDate(row.actualEndTime) }}</template>
        <template #status="{ row }">
          <el-tag :type="statusMap[row.status]?.type ?? 'info'">
            {{ statusMap[row.status]?.label ?? row.status }}
          </el-tag>
        </template>
      </ProTable>
    </section>
  </div>
  <SaveDialog :visible="visible" :mode="model" :row="selectedRow" @cancel="handleCancel" @submit="handleSubmit" />

  <DetailDialog :visible="detailVisible" :order-id="currentDetailId" @cancel="detailVisible = false" />
</template>

<style scoped lang="scss">
.container {
  width: 100%;
  height: 100%;
  display: flex;
  gap: 10px;
  flex-direction: column;

  .table {
    flex: 1;
    overflow: auto;
  }
}
</style>
