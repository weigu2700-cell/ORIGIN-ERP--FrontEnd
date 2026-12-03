<script setup lang="ts">
import { Delete, Download, Edit, Plus, Refresh, Switch, Upload } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = withDefaults(
  defineProps<{
    showAdd?: boolean
    showEdit?: boolean
    showDelete?: boolean
    deleteLabel?: string
    showStatus?: boolean
    statusLabel?: string
    showImport?: boolean
    showExport?: boolean
    showRefresh?: boolean
  }>(),
  {
    showAdd: true,
    showEdit: true,
    showDelete: true,
    deleteLabel: '',
    showStatus: false,
    statusLabel: '',
    showImport: false,
    showExport: true,
    showRefresh: true,
  },
)

const emit = defineEmits<{
  (e: 'add'): void
  (e: 'edit'): void
  (e: 'delete'): void
  (e: 'status'): void
  (e: 'import'): void
  (e: 'export'): void
  (e: 'refresh'): void
}>()
</script>

<template>
  <div class="pro-toolbar-container">
    <div class="pro-toolbar-main">
      <el-button v-if="props.showAdd" type="primary" class="pro-toolbar-btn pro-toolbar-btn--add" @click="emit('add')">
        <template #icon>
          <Plus />
        </template>
        {{ t('common.add') }}
      </el-button>
    </div>
    <div class="pro-toolbar-secondary">
      <el-button v-if="props.showEdit" text class="pro-toolbar-btn" @click="emit('edit')">
        <template #icon>
          <Edit />
        </template>
        {{ t('common.edit') }}
      </el-button>
      <el-button v-if="props.showDelete" text class="pro-toolbar-btn pro-toolbar-btn--delete" @click="emit('delete')">
        <template #icon>
          <Delete />
        </template>
        {{ props.deleteLabel || t('common.delete') }}
      </el-button>
      <el-button v-if="props.showStatus" text class="pro-toolbar-btn pro-toolbar-btn--status" @click="emit('status')">
        <template #icon>
          <Switch />
        </template>
        {{ props.statusLabel || t('toolbar.switchStatus') }}
      </el-button>
      <el-button v-if="props.showImport" text class="pro-toolbar-btn" @click="emit('import')">
        <template #icon>
          <Upload />
        </template>
        {{ t('common.import') }}
      </el-button>
      <el-button v-if="props.showExport" text class="pro-toolbar-btn" @click="emit('export')">
        <template #icon>
          <Download />
        </template>
        {{ t('common.export') }}
      </el-button>
      <el-tooltip v-if="props.showRefresh" :content="t('common.refresh')" placement="top">
        <el-button
          text
          circle
          class="pro-toolbar-btn pro-toolbar-btn--icon"
          :aria-label="t('common.refresh')"
          @click="emit('refresh')"
        >
          <el-icon>
            <Refresh />
          </el-icon>
        </el-button>
      </el-tooltip>
    </div>
    <div v-if="$slots.default" class="pro-toolbar-extra">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.pro-toolbar-container {
  width: 100%;
  min-height: 48px;
  height: auto;
  padding: 6px 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--panel-background);
  border-radius: var(--radius-panel);
  box-shadow: var(--shadow-panel);
  box-sizing: border-box;
}

.pro-toolbar-container .pro-toolbar-btn {
  height: 32px;
  padding: 0 10px;
  border-radius: var(--radius-control);
  font-weight: 500;
  border: 0;
  background: transparent;
  color: var(--text-primary);
}

.pro-toolbar-container .pro-toolbar-btn:hover,
.pro-toolbar-container .pro-toolbar-btn:focus-visible {
  background: var(--button-hover);
  color: var(--text-primary);
}

.pro-toolbar-container .pro-toolbar-btn .el-icon {
  font-size: 15px;
  margin-right: 2px;
}

.pro-toolbar-main,
.pro-toolbar-secondary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
}

/* 只保留一个主操作，避免工具栏出现多色竞争 */
.pro-toolbar-container .pro-toolbar-btn.pro-toolbar-btn--add {
  min-width: 76px;
  background: var(--el-color-primary);
  color: #fff;
  box-shadow: none;
}

.pro-toolbar-container .pro-toolbar-btn.pro-toolbar-btn--add:hover,
.pro-toolbar-container .pro-toolbar-btn.pro-toolbar-btn--add:focus {
  background: var(--el-color-primary-dark-2);
}

.pro-toolbar-container .pro-toolbar-btn.pro-toolbar-btn--delete {
  color: #b42318;
}

.pro-toolbar-container .pro-toolbar-btn.pro-toolbar-btn--delete:hover,
.pro-toolbar-container .pro-toolbar-btn.pro-toolbar-btn--delete:focus-visible {
  background: #fef3f2;
  color: #a11b12;
}

.pro-toolbar-container .pro-toolbar-btn.pro-toolbar-btn--status {
  color: var(--el-color-primary);
}

.pro-toolbar-container .pro-toolbar-btn.pro-toolbar-btn--status:hover,
.pro-toolbar-container .pro-toolbar-btn.pro-toolbar-btn--status:focus-visible {
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary-dark-2);
}

.pro-toolbar-container .pro-toolbar-btn.pro-toolbar-btn--icon {
  width: 32px;
  padding: 0;
  color: var(--text-secondary);
}

.pro-toolbar-extra {
  margin-left: auto;
}

@media (max-width: 760px) {
  .pro-toolbar-container {
    flex-wrap: wrap;
  }
}
</style>
