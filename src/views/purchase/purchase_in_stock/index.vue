<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import ProPageHeader, { type ProPageHeaderCard } from '@/components/ProPageHeader.vue'
import ProToolbar from '@/components/ProToolbar.vue'
import ProTable, { type ProColumn } from '@/components/ProTable.vue'
import SearchDialog from './components/SearchDialog.vue'
import DetailDialog from './components/detail.vue'
import UploadDialog from './components/uploadDialog.vue'
import { getPagePurchaseInStock, uploadPurchaseInStock } from '@/api/purchase/purchaseInStock'
import { runBatchWorkflow } from '@/api/batchWorkflow'
import type { PurchaseInStock, PurchaseInStockQuery, PurchaseInStockUpload } from '@/types/purchase/purchaseInStock'
import type { PageResult } from '@/types/common'
import { formatDate, formatDecimal } from '@/composables/useFormat'
import { PurchaseInStockStatus, PurchaseInStockType } from '@/constants/enumCode'

defineOptions({ name: 'PurchaseInStockPage' })

const selectedId = ref<string>()
const selectedRows = ref<PurchaseInStock[]>([])
const detailVisible = ref(false)
const uploadVisible = ref(false)
const searchVisible = ref(false)
const tableData = ref<PageResult<PurchaseInStock>>({
  records: [],
  total: 0,
  size: 0,
  current: 0,
  pages: 0,
})
const queryData = reactive<PurchaseInStockQuery>({
  pageNum: 1,
  pageSize: 10,
  purchaseInStockNo: '',
  purchaseOrderNo: '',
  materialId: '',
  supplierId: '',
  warehouseId: '',
  storageLocation: '',
  operator: '',
  inType: '',
  productionDate: '',
  deliveryDate: '',
  status: '',
})
const selectedRow = computed(
  () => tableData.value.records.find((row) => String(row.id) === String(selectedId.value)) ?? null,
)

const statusOptions = [
  { label: '草稿', value: PurchaseInStockStatus.DRAFT, tone: 'info' },
  { label: '已审核', value: PurchaseInStockStatus.APPROVED, tone: 'warning' },
  { label: '已上架', value: PurchaseInStockStatus.UPLOADED, tone: 'success' },
] as const
const cards = computed<ProPageHeaderCard[]>(() =>
  statusOptions.map((option) => ({
    ...option,
    count: tableData.value.records.filter((row) => row.status === option.value).length,
    hint: '条 · 当前页',
  })),
)
const statusMap: Record<number, { label: string; type: 'info' | 'warning' | 'success' }> = {
  [PurchaseInStockStatus.DRAFT]: { label: '草稿', type: 'info' },
  [PurchaseInStockStatus.APPROVED]: { label: '已审核', type: 'warning' },
  [PurchaseInStockStatus.UPLOADED]: { label: '已上架', type: 'success' },
}
const inTypeMap: Record<number, string> = {
  [PurchaseInStockType.PURCHASE_NORMAL]: '采购入库',
  [PurchaseInStockType.PURCHASE_RETURN]: '采购退货',
  [PurchaseInStockType.PURCHASE_GIFT]: '赠品入库',
}
const workflow = computed(() => {
  const rows = selectedRows.value
  if (!rows.length || !rows.every((row) => row.status === rows[0]?.status)) return null
  if (rows[0]?.status === PurchaseInStockStatus.DRAFT) return { label: '审核入库单', kind: 'approve' as const }
  if (rows.length === 1 && rows[0]?.status === PurchaseInStockStatus.APPROVED)
    return { label: '上架入库', kind: 'upload' as const }
  return null
})

const columns: ProColumn<PurchaseInStock>[] = [
  { label: '状态', prop: 'status', width: 100, slot: 'status' },
  { label: '入库单号', prop: 'purchaseInStockNo', width: 170 },
  { label: '采购订单号', prop: 'purchaseOrderNo', width: 170 },
  { label: '供应商', prop: 'supplierName', minWidth: 150 },
  { label: '物料编码', prop: 'materialCode', width: 150 },
  { label: '物料名称', prop: 'materialName', minWidth: 150 },
  { label: '仓库', prop: 'warehouseName', width: 130, slot: 'warehouseName' },
  { label: '库位', prop: 'storageLocation', width: 110, slot: 'storageLocation' },
  { label: '入库类型', prop: 'inType', width: 100, slot: 'inType' },
  { label: '入库数量', prop: 'inQuantity', width: 110, align: 'right', slot: 'inQuantity' },
  { label: '总金额', prop: 'totalAmount', width: 125, align: 'right', slot: 'totalAmount' },
  { label: '入库时间', prop: 'inDate', width: 175, slot: 'inDate' },
  { label: '创建时间', prop: 'createTime', width: 175, slot: 'createTime' },
]

const loadData = async () => {
  selectedId.value = undefined
  selectedRows.value = []
  const res = await getPagePurchaseInStock(queryData)
  tableData.value = { ...res, pages: res.pages ?? Math.ceil(res.total / Math.max(res.size, 1)) }
}

const search = (params: PurchaseInStockQuery) => {
  Object.assign(queryData, params, { pageNum: 1 })
  loadData()
}

const reset = () => {
  Object.assign(queryData, {
    pageNum: 1,
    pageSize: 10,
    purchaseInStockNo: '',
    purchaseOrderNo: '',
    materialId: '',
    supplierId: '',
    warehouseId: '',
    storageLocation: '',
    operator: '',
    inType: '',
    productionDate: '',
    deliveryDate: '',
    status: '',
  })
  loadData()
}

const changeStatus = (status: string | number) => {
  queryData.status = Number(status) as PurchaseInStockQuery['status']
  queryData.pageNum = 1
  loadData()
}

const openDetail = (row: PurchaseInStock) => {
  selectedId.value = row.id
  detailVisible.value = true
}

const advanceWorkflow = async () => {
  if (!selectedRows.value.length || !workflow.value) return void ElMessage.warning('请选择相同状态的入库单')
  if (workflow.value.kind === 'upload') {
    uploadVisible.value = true
    return
  }
  try {
    await runBatchWorkflow(
      'purchase-stock',
      'approve',
      '审核入库单',
      selectedRows.value.map((row) => ({ id: row.id, number: row.purchaseInStockNo })),
    )
    loadData()
  } catch {
    /* 用户取消或请求失败 */
  }
}

const submitUpload = async (data: PurchaseInStockUpload) => {
  if (!selectedRow.value) return
  await uploadPurchaseInStock(selectedRow.value.id, data)
  ElMessage.success('上架成功，库存已更新')
  uploadVisible.value = false
  loadData()
}

onMounted(loadData)
</script>

<template>
  <div class="purchase-in-stock-container">
    <ProPageHeader
      title="采购入库"
      description="审核采购到货并完成仓库上架"
      :summary="`符合筛选条件 ${tableData.total.toLocaleString()} 条`"
      :cards="cards"
      :model-value="queryData.status"
      @change="changeStatus"
    >
      <template #search>
        <div class="search-bar">
          <el-button type="primary" @click="searchVisible = true">
            <template #icon>
              <el-icon>
                <Search />
              </el-icon>
            </template>
            高级查询
          </el-button>
          <span class="search-summary">{{ tableData.total.toLocaleString() }} 条记录</span>
        </div>
      </template>
      <template #toolbar>
        <ProToolbar
          :show-add="false"
          :show-edit="false"
          :show-delete="false"
          :show-export="false"
          :show-status="!!workflow"
          :status-label="workflow?.label"
          @status="advanceWorkflow"
          @refresh="loadData"
        />
      </template>
    </ProPageHeader>
    <section class="table-panel">
      <ProTable
        :data="tableData.records"
        :columns="columns"
        :total="tableData.total"
        :page="queryData.pageNum"
        :page-size="queryData.pageSize"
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
          (rows: PurchaseInStock[]) => {
            selectedRows = rows
            selectedId = rows.length === 1 ? rows[0]?.id : undefined
          }
        "
        @row-dblclick="openDetail"
      >
        <template #status="{ row }">
          <el-tag :type="statusMap[row.status]?.type ?? 'info'">
            {{ statusMap[row.status]?.label ?? row.status }}
          </el-tag>
        </template>
        <template #warehouseName="{ row }">{{ row.warehouseName || '待指定' }}</template>
        <template #storageLocation="{ row }">{{ row.storageLocation || '待指定' }}</template>
        <template #inType="{ row }">{{ inTypeMap[row.inType] ?? row.inType }}</template>
        <template #inQuantity="{ row }">{{ formatDecimal.default(row.inQuantity, 4) }}</template>
        <template #totalAmount="{ row }">¥ {{ formatDecimal.thousand(row.totalAmount, 2) }}</template>
        <template #inDate="{ row }">{{ row.inDate ? formatDate.DateTime(row.inDate) : '-' }}</template>
        <template #createTime="{ row }">{{ row.createTime ? formatDate.DateTime(row.createTime) : '-' }}</template>
      </ProTable>
    </section>
  </div>
  <DetailDialog :visible="detailVisible" :record-id="selectedId" @cancel="detailVisible = false" />
  <UploadDialog :visible="uploadVisible" :row="selectedRow" @cancel="uploadVisible = false" @submit="submitUpload" />
  <SearchDialog v-model:visible="searchVisible" :query-data="queryData" @search="search" @reset="reset" />
</template>

<style scoped>
.purchase-in-stock-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.table-panel {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 14px;
}

.search-summary {
  color: var(--text-secondary);
  font-size: 13px;
}
</style>
