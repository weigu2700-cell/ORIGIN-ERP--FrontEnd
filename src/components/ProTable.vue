<script lang="ts">
export interface ProColumn<T extends object> {
  label: string
  prop: keyof T | string
  width?: number
  minWidth?: number
  sortable?: boolean
  fixed?: string
  align?: 'left' | 'center' | 'right'
  slot?: string
}
</script>

<script setup lang="ts" generic="T extends object">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import ProPagination from '@/components/ProPagination.vue'

const { t } = useI18n()

const props = withDefaults(
  defineProps<{
    data: T[]
    columns: ProColumn<T>[]
    total: number
    page: number
    pageSize: number
    pageSizes?: number[]
    showSelection?: boolean
    label?: string
    loading?: boolean
  }>(),
  {
    pageSizes: () => [10, 20, 50, 100],
    showSelection: true,
    label: '',
  },
)

const emit = defineEmits<{
  (e: 'update:page', page: number): void
  (e: 'update:pageSize', size: number): void
  (e: 'selectionChange', rows: T[]): void
  (e: 'rowDblclick', row: T): void
}>()

const handleSelectionChange = (rows: T[]) => emit('selectionChange', rows)

// 暴露给父组件：清空表格勾选状态（与外部 selectedRowId 状态保持同步）
const tableRef = ref<{ clearSelection: () => void }>()
defineExpose({
  clearSelection: () => tableRef.value?.clearSelection(),
})

// 把最后一列转为弹性列（min-width），吃掉剩余空间使表格撑满
const tableColumns = computed(() => {
  const cols = props.columns.map((c) => ({ ...c }))
  if (cols.length > 0) {
    const last = cols[cols.length - 1]!
    // 如果最后一列没有 minWidth，则将其 width 转为 minWidth
    if (last.minWidth == null) {
      last.minWidth = last.width ?? 100
      last.width = undefined
    }
  }
  return cols
})

// 分页器可能换行，测量表格区域自身的可用高度。
const regionRef = ref<HTMLElement>()
const tableHeight = ref<number>()

let resizeObserver: ResizeObserver | null = null

const updateTableHeight = () => {
  const availableHeight = regionRef.value?.clientHeight ?? 0
  tableHeight.value = availableHeight > 0 ? availableHeight : undefined
}

onMounted(() => {
  updateTableHeight()
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(updateTableHeight)
    if (regionRef.value) resizeObserver.observe(regionRef.value)
  }
})

onBeforeUnmount(() => resizeObserver?.disconnect())
</script>

<template>
  <div class="pro-table-container workspace-panel">
    <div
      ref="regionRef"
      v-loading="props.loading"
      class="table-region"
      role="region"
      :aria-label="props.label || t('table.label')"
      :aria-busy="props.loading || undefined"
      tabindex="0"
    >
      <el-table
        ref="tableRef"
        :data="props.data"
        :max-height="tableHeight"
        style="width: 100%"
        class="pro-table"
        stripe
        @selection-change="handleSelectionChange"
        @row-dblclick="(row: T) => emit('rowDblclick', row)"
      >
        <el-table-column v-if="props.showSelection" type="selection" width="55" />
        <el-table-column
          v-for="column in tableColumns"
          :key="column.prop"
          :prop="column.prop"
          :label="column.label"
          :width="column.width"
          :min-width="column.minWidth"
          :sortable="column.sortable"
          :fixed="column.fixed"
          :align="column.align"
          show-overflow-tooltip
        >
          <template v-if="column.slot && $slots[column.slot]" #default="{ row }">
            <slot :name="column.slot" :row="row" />
          </template>
        </el-table-column>
      </el-table>
    </div>
    <ProPagination
      :total="props.total"
      :page="props.page"
      :page-size="props.pageSize"
      :page-sizes="props.pageSizes"
      @update:page="(p: number) => emit('update:page', p)"
      @update:pageSize="(s: number) => emit('update:pageSize', s)"
    />
  </div>
</template>

<style scoped>
.pro-table-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 8px 9px 0;
}

.table-region {
  flex: 1;
  min-height: 0;
  overflow: auto;
  border-radius: var(--radius-control);
}

.table-region:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: -2px;
}

.pro-table {
  --el-table-border-color: transparent;
  --el-table-bg-color: var(--panel-background);
  --el-table-tr-bg-color: var(--panel-background);
  --el-table-header-bg-color: var(--surface-soft);
  --el-fill-color-lighter: var(--table-stripe);
}

.pro-table :deep(.el-table__inner-wrapper::before) {
  display: none;
}

.pro-table :deep(.el-table__cell) {
  border-bottom: 0;
}

.pro-table :deep(th.el-table__cell:first-child) {
  border-radius: var(--radius-control) 0 0 var(--radius-control);
}

.pro-table :deep(th.el-table__cell:last-child) {
  border-radius: 0 var(--radius-control) var(--radius-control) 0;
}
</style>
