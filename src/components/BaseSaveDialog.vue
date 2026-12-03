<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

withDefaults(
  defineProps<{
    visible: boolean
    title?: string
    width?: string
    loading?: boolean
  }>(),
  {
    title: '',
    width: '520px',
    loading: false,
  },
)

const emit = defineEmits<{
  (e: 'cancel'): void
  (e: 'submit'): void
}>()

const handleClose = () => emit('cancel')
</script>

<template>
  <el-dialog
    :model-value="visible"
    :title="title"
    :width="width"
    :close-on-click-modal="false"
    align-center
    @close="handleClose"
  >
    <div v-loading="loading" :aria-busy="loading || undefined">
      <slot />
    </div>
    <template #footer>
      <slot name="footer">
        <el-button @click="handleClose">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" :loading="loading" @click="emit('submit')">{{ t('common.save') }}</el-button>
      </slot>
    </template>
  </el-dialog>
</template>
