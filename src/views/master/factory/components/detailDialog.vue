<script setup lang="ts">
import EntityDetailDialog, { type DetailField } from '@/components/EntityDetailDialog.vue'
import type { FactoryVO } from '@/types/master/factory'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const props = defineProps<{ visible: boolean; row?: FactoryVO | null }>()
const emit = defineEmits<{ (e: 'cancel'): void }>()
const fields = computed<DetailField[]>(() =>
  props.row
    ? [
        { label: t('factory.name'), value: props.row.name },
        { label: t('factory.code'), value: props.row.code },
        { label: t('factory.shortName'), value: props.row.shortName },
        { label: t('factory.status'), value: props.row.status === 1 ? t('common.enable') : t('common.disable') },
        { label: t('factory.address'), value: props.row.address },
        { label: t('factory.remark'), value: props.row.remark, span: 2 },
      ]
    : [],
)
</script>
<template>
  <EntityDetailDialog
    :visible="props.visible"
    :title="t('factory.detailTitle')"
    :row="props.row"
    :fields="fields"
    @cancel="emit('cancel')"
  />
</template>
