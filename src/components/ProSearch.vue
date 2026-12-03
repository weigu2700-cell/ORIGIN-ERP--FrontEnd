<script setup lang="ts">
import { Refresh, Search } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const emit = defineEmits<{
  (e: 'search'): void
  (e: 'reset'): void
}>()
</script>

<template>
  <div class="pro-search round">
    <div class="pro-search__form">
      <slot />
    </div>
    <div class="pro-search__actions">
      <el-button type="primary" plain @click="emit('search')">
        <template #icon>
          <Search />
        </template>
        {{ t('common.search') }}
      </el-button>
      <el-button @click="emit('reset')">
        <template #icon>
          <Refresh />
        </template>
        {{ t('common.reset') }}
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.pro-search {
  width: 100%;
  min-height: 56px;
  padding: 10px 14px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  background: var(--panel-background);
  border-radius: var(--radius-panel);
  box-shadow: var(--shadow-panel);
  box-sizing: border-box;

  .pro-search__form {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }

  .pro-search__actions {
    flex-shrink: 0;
    display: flex;
    gap: 5px;
  }
}
</style>
