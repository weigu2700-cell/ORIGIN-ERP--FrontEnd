<template>
  <div class="fold">
    <el-button text :aria-label="appStore.isFold ? '展开侧栏' : '折叠侧栏'" @click="toggleCollapse">
      <el-icon>
        <Fold v-if="!appStore.isFold" />
        <Expand v-else />
      </el-icon>
    </el-button>
  </div>
</template>

<script setup lang="ts">
import { Fold, Expand } from '@element-plus/icons-vue'
import useAppStore from '@/stores/app.ts'

const appStore = useAppStore()

const toggleCollapse = () => {
  appStore.toggleCollapse()
}
</script>

<style scoped>
.fold {
  width: 100%;
  height: 56px;
  flex: 0 0 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 0 4px;
}

.fold .el-button {
  width: 100%;
  height: 34px;
  border-radius: var(--radius-control);
  background: var(--surface-soft);
  color: var(--text-secondary);
}

.fold .el-button:hover {
  background: var(--button-hover);
  color: var(--text-primary);
}
</style>
