<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import ReferPicker from '@/components/ReferPicker.vue'
import { getPagePurchaseDemand } from '@/api/purchase/purchaseDemand'
import type { PurchaseDemandQuery } from '@/types/purchase/purchaseDemand'
import { PurchaseDemandStatus } from '@/constants/enumCode'

defineProps<{ modelValue?: string | number | null; displayText?: string }>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number | null): void
  (e: 'change', row: Record<string, any> | null): void
}>()
const columns = [
  { prop: 'purchaseDemandNo', label: '采购需求单号', width: 180 },
  { prop: 'materialDisplay', label: '物料', minWidth: 150 },
  { prop: 'purchaseQuantity', label: '采购数量', width: 110 },
  { prop: 'status', label: '状态', width: 100 },
]
const fetcher = async (params: Record<string, any>) => {
  const page = await getPagePurchaseDemand(params as PurchaseDemandQuery)
  return {
    ...page,
    records: page.records.map((row) => ({
      ...row,
      materialDisplay: row.materialName || row.materialCode || '—',
    })),
  }
}
</script>

<template>
  <ReferPicker
    :model-value="modelValue"
    :display-text="displayText"
    title="采购需求参照"
    placeholder="请选择采购需求"
    search-field="sourceNo"
    search-placeholder="请输入来源单号"
    value-key="id"
    label-key="purchaseDemandNo"
    :extra-params="{ status: PurchaseDemandStatus.APPROVED }"
    :columns="columns"
    :fetcher="fetcher"
    @update:model-value="(value) => emit('update:modelValue', value)"
    @change="(row) => emit('change', row)"
  />
</template>
