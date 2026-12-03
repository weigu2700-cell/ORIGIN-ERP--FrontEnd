<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

export interface ProPageHeaderCard {
  label: string
  value: string | number
  count?: number | string
  hint?: string
  tone?: 'primary' | 'info' | 'warning' | 'success' | 'danger'
}

const props = withDefaults(
  defineProps<{
    title: string
    description?: string
    summary?: string
    cards?: ProPageHeaderCard[]
    modelValue?: string | number
    filterStyle?: 'cards' | 'segmented'
  }>(),
  {
    description: '',
    summary: '',
    cards: () => [],
    modelValue: '',
    filterStyle: 'cards',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'change', value: string | number): void
}>()

const selectCard = (value: string | number) => {
  const nextValue = props.modelValue === value ? '' : value
  emit('update:modelValue', nextValue)
  emit('change', nextValue)
}

function cardLabel(item: ProPageHeaderCard) {
  const count = item.count === undefined ? '' : `，${item.count} ${item.hint ?? ''}`
  const action =
    props.modelValue === item.value && item.value !== '' ? t('pageHeader.cancelFilter') : t('pageHeader.filter')
  return `${item.label}${count}，${action}`
}
</script>

<template>
  <header class="page-header">
    <div class="heading">
      <div class="heading-content">
        <h1>{{ title }}</h1>
        <p v-if="description">{{ description }}</p>
      </div>
      <span v-if="summary" class="result-count" role="status">{{ summary }}</span>
      <div v-if="$slots.actions" class="header-actions">
        <slot name="actions" />
      </div>
    </div>
    <slot name="overview" />
    <div
      v-if="cards.length || $slots.search || $slots.toolbar"
      class="filters"
      :class="{ 'filters--segmented workspace-panel': filterStyle === 'segmented' }"
    >
      <div v-if="cards.length" class="status-cards" role="group" :aria-label="t('pageHeader.quickFilter', { title })">
        <button
          v-for="item in cards"
          :key="item.value"
          type="button"
          class="status-card"
          :class="[`is-${item.tone ?? 'primary'}`, { 'is-active': modelValue === item.value }]"
          :aria-pressed="modelValue === item.value"
          :aria-label="cardLabel(item)"
          @click="selectCard(item.value)"
        >
          <span class="card-label">
            <i v-if="filterStyle === 'cards'" aria-hidden="true" />
            {{ item.label }}
          </span>
          <span v-if="item.count !== undefined" class="card-value">
            {{ typeof item.count === 'number' ? item.count.toLocaleString() : item.count }}
            <span v-if="item.hint">{{ item.hint }}</span>
          </span>
        </button>
      </div>
      <div v-if="$slots.search || $slots.toolbar" class="control-row workspace-panel">
        <div v-if="$slots.search" class="search-section">
          <slot name="search" />
        </div>
        <div v-if="$slots.toolbar" class="toolbar-section">
          <slot name="toolbar" />
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.page-header,
.filters {
  display: flex;
  flex-direction: column;
  gap: var(--workspace-gap);
  min-width: 0;
}

.heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 9px 14px;
  padding: 5px 1px 3px;
}

.heading-content {
  flex: 1 1 auto;
  min-width: 0;
}

h1 {
  color: var(--text-primary);
  font-size: clamp(1.35rem, 1.2rem + 0.8vw, 2rem);
  font-weight: 700;
  line-height: 1.25;
}

p {
  margin-top: 4px;
  color: var(--text-secondary);
  font-size: 13px;
}

.result-count {
  padding: 4px 8px;
  border-radius: 999px;
  background: var(--surface-soft);
  color: var(--text-secondary);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.header-actions,
.control-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.control-row {
  justify-content: space-between;
  padding: 9px 12px;
}

.search-section,
.toolbar-section {
  min-width: 0;
  max-width: 100%;
}

.search-section {
  flex: 1 1 auto;
}

.search-section :deep(.pro-search),
.toolbar-section :deep(.pro-toolbar-container) {
  min-height: 0;
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
}

.status-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(140px, 100%), 1fr));
  gap: var(--workspace-gap);
}

.status-card {
  --status-color: var(--el-color-primary);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
  min-height: 55px;
  padding: 9px 12px;
  border: 0;
  border-radius: var(--radius-panel);
  background: var(--panel-background);
  color: var(--text-primary);
  box-shadow: var(--shadow-panel);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.is-warning {
  --status-color: var(--el-color-warning);
}

.is-success {
  --status-color: var(--el-color-success);
}

.is-danger {
  --status-color: var(--el-color-danger);
}

.is-info {
  --status-color: var(--text-secondary);
}

.status-card:hover {
  background: var(--button-hover);
}

.status-card.is-active {
  background: color-mix(in srgb, var(--status-color) 10%, var(--panel-background));
  box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--status-color) 42%, var(--panel-background));
}

.status-card:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}

.card-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}

.card-label i {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--status-color);
}

.card-value {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 5px;
  font-size: 18px;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}

.card-value span {
  color: var(--text-secondary);
  font-size: 11px;
  font-weight: 400;
}

.filters--segmented {
  gap: 9px;
  padding: 9px 12px;
}

.filters--segmented .control-row {
  padding: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.filters--segmented .status-cards {
  display: flex;
  align-self: flex-start;
  max-width: 100%;
  gap: 3px;
  padding: 3px;
  overflow-x: auto;
  border-radius: 12px;
  background: var(--surface-soft);
}

.filters--segmented .status-card {
  flex: none;
  min-height: 30px;
  padding: 0 9px;
  border-radius: var(--radius-control);
  background: transparent;
  box-shadow: none;
  white-space: nowrap;
}

.filters--segmented .status-card:hover {
  background: var(--button-hover);
}

.filters--segmented .status-card.is-active {
  background: var(--panel-background);
  box-shadow: var(--shadow-panel);
  font-weight: 650;
}

.filters--segmented .status-card:focus-visible {
  outline-offset: -2px;
}

.filters--segmented .card-value {
  font-size: 12px;
}
</style>
