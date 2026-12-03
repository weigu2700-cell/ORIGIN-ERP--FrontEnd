<script setup lang="ts">
import Selector from '@/views/master/factory/components/selector.vue'
import ProToolbar from '@/components/ProToolbar.vue'
import ProTable, { type ProColumn } from '@/components/ProTable.vue'
import { computed, onMounted, ref, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { addFactory, changeFactoryStatus, getPageFactoryList, updateFactory } from '@/api/master/factory.ts'
import type {
  FactoryAdd,
  FactoryUpdate,
  FactoryListRequest,
  FactoryListResponse,
  FactoryVO,
} from '@/types/master/factory.ts'
import SaveDialog from '@/views/master/factory/components/saveDialog.vue'
import DetailDialog from '@/views/master/factory/components/detailDialog.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageHeader from '@/components/PageHeader.vue'
import { EnableStatus } from '@/constants/enumCode'

const { t } = useI18n()

const queryData = reactive<FactoryListRequest>({
  page: 1,
  pageSize: 10,
  name: null,
  code: null,
  status: null,
})

const tableData = ref<FactoryListResponse>()
const visible = ref(false)
const detailVisible = ref(false)
const model = ref<'add' | 'edit'>('add')
const selectedRowId = ref<string>()
const tableRef = ref<{ clearSelection: () => void }>()

const handleSelectionChange = (rows: FactoryVO[]) => {
  // 后端 id 可能是数字（Java Long），统一转字符串存储，避免 === 比较失败
  selectedRowId.value = rows[0] ? String(rows[0].id) : undefined
}

const loadData = async () => {
  tableData.value = await getPageFactoryList(queryData)
}

const columns = computed<ProColumn<FactoryVO>[]>(() => [
  { label: t('factory.status'), prop: 'status', width: 90, slot: 'status' },
  { label: t('factory.name'), prop: 'name', minWidth: 140 },
  { label: t('factory.code'), prop: 'code', width: 240 },
  { label: t('factory.shortName'), prop: 'shortName', width: 120 },
  { label: t('factory.address'), prop: 'address', minWidth: 220 },
  { label: t('factory.remark'), prop: 'remark', minWidth: 160 },
])

const handleQuery = (params: FactoryListRequest) => {
  Object.assign(queryData, params, { page: 1 })
  loadData()
}

const handleReset = () => {
  queryData.name = null
  queryData.code = null
  queryData.status = null

  queryData.page = 1
  handleQuery(queryData)
}

onMounted(() => {
  loadData()
})

const handleAdd = () => {
  model.value = 'add'
  visible.value = true
}

const handleEdit = () => {
  const row = tableData.value?.records?.find((item) => String(item.id) === selectedRowId.value)
  if (!row) {
    ElMessage.warning(t('factory.selectToEdit'))
    return
  }
  model.value = 'edit'
  visible.value = true
}

const handleStatus = async () => {
  const row = tableData.value?.records?.find((item) => String(item.id) === selectedRowId.value)
  if (!row) {
    ElMessage.warning(t('factory.selectToSwitchStatus'))
    return
  }
  const target = row.status === EnableStatus.ENABLE ? EnableStatus.DISABLE : EnableStatus.ENABLE
  const enable = target === EnableStatus.ENABLE
  try {
    await ElMessageBox.confirm(
      enable ? t('factory.confirmEnable', { name: row.name }) : t('factory.confirmDisable', { name: row.name }),
      t('factory.statusConfirmTitle'),
      {
        type: 'warning',
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
      },
    )
  } catch {
    return // 用户取消
  }
  try {
    await changeFactoryStatus({ id: row.id, status: target })
    ElMessage.success(enable ? t('factory.enableSuccess') : t('factory.disableSuccess'))
    tableRef.value?.clearSelection()
    selectedRowId.value = undefined
    await loadData()
  } catch {
    ElMessage.error(enable ? t('factory.enableFail') : t('factory.disableFail'))
  }
}

const handleRefresh = () => {
  loadData()
}

const handleRowDblclick = (row: FactoryVO) => {
  detailVisible.value = true
  selectedRowId.value = String(row.id)
}

const handleSubmit = async (form: FactoryAdd | FactoryUpdate) => {
  try {
    if (model.value === 'edit' && selectedRowId.value) {
      await updateFactory(selectedRowId.value, form as FactoryUpdate)
    } else {
      await addFactory(form as FactoryAdd)
    }
    ElMessage.success(t('factory.saveSuccess'))
    visible.value = false
    tableRef.value?.clearSelection()
    selectedRowId.value = undefined
    await loadData()
  } catch {
    ElMessage.error(t('factory.saveFail'))
  }
}

const handleCancel = () => {
  visible.value = false
}
</script>

<template>
  <div class="factory-container round">
    <PageHeader :title="t('factory.title')" :description="t('factory.description')">
      <template #search>
        <Selector :queryData="queryData" @query="handleQuery" @reset="handleReset" />
      </template>
      <template #toolbar>
        <ProToolbar :show-delete="false" show-status @add="handleAdd" @edit="handleEdit" @status="handleStatus"
          @refresh="handleRefresh" />
      </template>
    </PageHeader>
    <div class="table round">
      <ProTable ref="tableRef" :data="tableData?.records ?? []" :columns="columns" :total="tableData?.total ?? 0"
        :page="queryData.page" :page-size="queryData.pageSize" @update:page="
          (p: number) => {
            queryData.page = p
            loadData()
          }
        " @update:pageSize="
          (s: number) => {
            queryData.pageSize = s
            queryData.page = 1
            loadData()
          }
        " @selectionChange="handleSelectionChange" @rowDblclick="handleRowDblclick">
        <template #status="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
            {{ row.status === 1 ? t('common.enable') : t('common.disable') }}
          </el-tag>
        </template>
      </ProTable>
    </div>
  </div>

  <SaveDialog :visible="visible" :title="model === 'add' ? t('factory.addTitle') : t('factory.editTitle')" :mode="model"
    :row="tableData?.records?.find((item) => String(item.id) === String(selectedRowId))" @cancel="handleCancel"
    @submit="handleSubmit" />
  <DetailDialog :visible="detailVisible"
    :row="tableData?.records?.find((item) => String(item.id) === String(selectedRowId))"
    @cancel="detailVisible = false" />
</template>

<style scoped>
.factory-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.factory-container .selector {
  width: 100%;
  background: #ffffff;
}

.factory-container .toolbar {
  width: 100%;
  background: #ffffff;
}

.factory-container .table {
  width: 100%;
  flex: 1;
  min-height: 0;
}
</style>