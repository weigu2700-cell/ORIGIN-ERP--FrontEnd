<script setup lang="ts">
/* eslint-disable vue/no-mutating-props */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import ProSearch from '@/components/ProSearch.vue'
import type { FactoryListRequest, FactoryStatus } from '@/types/master/factory.ts'
import { EnableStatus } from '@/constants/enumCode'

const { t } = useI18n()

const props = defineProps<{
  queryData: FactoryListRequest
}>()

const statusOptions = computed<{ label: string; value: FactoryStatus }[]>(() => [
  { label: t('common.enable'), value: EnableStatus.ENABLE },
  { label: t('common.disable'), value: EnableStatus.DISABLE },
])

const emit = defineEmits<{
  (e: 'query', params: FactoryListRequest): void
  (e: 'reset'): void
}>()

const handleQuery = () => {
  emit('query', props.queryData)
}

const handleReset = () => {
  emit('reset')
}
</script>

<template>
  <ProSearch @search="handleQuery" @reset="handleReset">
    <div class="search-container">
      <el-input v-model="props.queryData.name" :placeholder="t('factory.namePlaceholder')"></el-input>
      <el-input v-model="props.queryData.code" :placeholder="t('factory.codePlaceholder')"></el-input>
      <el-select v-model="props.queryData.status" :placeholder="t('factory.statusPlaceholder')" clearable>
        <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value"></el-option>
      </el-select>
    </div>
  </ProSearch>
</template>

<style scoped>
.search-container {
  display: flex;
  gap: 10px;
}
</style>
