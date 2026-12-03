<script setup lang="ts">
import { computed } from 'vue'
import { ArrowLeft, ArrowRight } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = withDefaults(
  defineProps<{
    total: number
    page: number
    pageSize: number
    pageSizes?: number[]
  }>(),
  {
    pageSizes: () => [10, 20, 50, 100],
  },
)

const emit = defineEmits<{
  (e: 'update:page', page: number): void
  (e: 'update:pageSize', size: number): void
}>()

// 手写分页条（el-pagination 在本项目环境中渲染空白，改用原生实现，完全可控）
const pageCount = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))

const pageList = computed<(number | '...')[]>(() => {
  const count = pageCount.value
  const current = props.page
  if (count <= 7) {
    return Array.from({ length: count }, (_, i) => i + 1)
  }
  const pages: (number | '...')[] = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(count - 1, current + 1)
  if (start > 2) pages.push('...')
  for (let p = start; p <= end; p++) pages.push(p)
  if (end < count - 1) pages.push('...')
  pages.push(count)
  return pages
})

const onPageChange = (page: number) => {
  if (page < 1 || page > pageCount.value || page === props.page) return
  emit('update:page', page)
}

const onSizeChange = (e: Event) => {
  emit('update:pageSize', Number((e.target as HTMLSelectElement).value))
}
</script>

<template>
  <nav class="pro-pagination" :aria-label="t('pagination.listLabel')">
    <span class="pg-total">{{ t('pagination.total', { total: props.total }) }}</span>
    <div class="pg-controls">
      <select
        class="pg-size"
        :aria-label="t('pagination.pageSizeLabel')"
        :value="props.pageSize"
        @change="onSizeChange"
      >
        <option v-for="size in props.pageSizes" :key="size" :value="size">
          {{ t('pagination.perPage', { size }) }}
        </option>
      </select>
      <button
        class="pg-btn"
        type="button"
        :aria-label="t('pagination.prev')"
        :disabled="props.page <= 1"
        @click="onPageChange(props.page - 1)"
      >
        <ArrowLeft aria-hidden="true" />
      </button>
      <template v-for="(p, index) in pageList" :key="typeof p === 'number' ? p : 'ellipsis-' + index">
        <span v-if="p === '...'" class="pg-ellipsis" aria-hidden="true">…</span>
        <button
          v-else
          class="pg-btn"
          type="button"
          :aria-current="p === props.page ? 'page' : undefined"
          :aria-label="t('pagination.page', { page: p })"
          @click="onPageChange(p)"
        >
          {{ p }}
        </button>
      </template>
      <button
        class="pg-btn"
        type="button"
        :aria-label="t('pagination.next')"
        :disabled="props.page >= pageCount"
        @click="onPageChange(props.page + 1)"
      >
        <ArrowRight aria-hidden="true" />
      </button>
    </div>
  </nav>
</template>

<style scoped>
.pro-pagination,
.pg-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.pro-pagination {
  flex-shrink: 0;
  justify-content: space-between;
  min-height: 46px;
  padding: 6px;
  color: var(--text-secondary);
  font-size: 12px;
}

.pg-size,
.pg-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 29px;
  padding: 0 7px;
  border: 0;
  border-radius: 7px;
  color: var(--text-secondary);
  background: var(--surface-soft);
  font: inherit;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}

.pg-btn svg {
  width: 13px;
  height: 13px;
}

.pg-size:focus-visible,
.pg-btn:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}

.pg-btn:hover:not(:disabled) {
  color: var(--text-primary);
  background: var(--button-hover);
}

.pg-btn:disabled {
  opacity: 0.48;
  cursor: default;
}

.pg-btn[aria-current='page'] {
  color: #fff;
  background: var(--el-color-primary);
}

.pg-ellipsis {
  padding-inline: 2px;
}
</style>
