<script setup lang="ts">
import ProSearch from '@/components/ProSearch.vue'
import MaterialRefer from '@/refer/MaterialRefer.vue'
import SupplierRefer from '@/refer/SupplierRefer.vue'
import type { PurchaseOrderQuery } from '@/types/purchase/purchaseOrder'

type OrderFilters = Pick<PurchaseOrderQuery, 'purchaseOrderNo' | 'materialId' | 'supplierId'>

defineProps<{ queryData: Readonly<OrderFilters> }>()
const emit = defineEmits<{
  (e: 'update', filters: OrderFilters): void
  (e: 'query'): void
  (e: 'reset'): void
}>()

function updateFilter(field: keyof OrderFilters, value: string | number | null) {
  emit('update', { [field]: String(value ?? '') })
}
</script>

<template>
  <ProSearch @search="emit('query')" @reset="emit('reset')">
    <div class="search-container">
      <el-input
        :model-value="queryData.purchaseOrderNo"
        aria-label="采购订单号"
        placeholder="搜索采购订单号"
        clearable
        @update:model-value="updateFilter('purchaseOrderNo', $event)"
      />
      <MaterialRefer :model-value="queryData.materialId" @update:model-value="updateFilter('materialId', $event)" />
      <SupplierRefer :model-value="queryData.supplierId" @update:model-value="updateFilter('supplierId', $event)" />
    </div>
  </ProSearch>
</template>

<style scoped>
.search-container {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.search-container > :deep(.el-input),
.search-container > :deep(.el-select) {
  flex: 0 1 200px;
  min-width: 0;
  width: 200px;
}

@media (max-width: 560px) {
  .search-container {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .search-container > :deep(.el-input) {
    grid-column: 1 / -1;
    width: 100%;
  }
}
</style>
