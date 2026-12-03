<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import type { FactoryAdd, FactoryVO } from '@/types/master/factory.ts'
import BaseSaveDialog from '@/components/BaseSaveDialog.vue'

const { t } = useI18n()

const props = defineProps<{
  visible: boolean
  title?: string
  mode?: 'add' | 'edit'
  row?: FactoryVO | null
}>()

const emit = defineEmits<{
  (e: 'cancel'): void
  (e: 'submit', form: FactoryAdd): void
}>()

const formRef = ref<FormInstance>()

const form = reactive<FactoryAdd>({
  name: '',
  shortName: '',
  status: 1,
  address: '',
  remark: '',
})

const rules = computed<FormRules>(() => ({
  name: [{ required: true, message: t('factory.namePlaceholder'), trigger: 'blur' }],
  shortName: [{ required: true, message: t('factory.shortNamePlaceholder'), trigger: 'blur' }],
}))

// 打开时根据 mode 回填（编辑）或重置（新增）
watch(
  () => props.visible,
  (val) => {
    if (!val) return
    if (props.mode === 'edit' && props.row) {
      form.name = props.row.name
      form.shortName = props.row.shortName
      form.address = props.row.address ?? ''
      form.remark = props.row.remark ?? ''
    } else {
      form.name = ''
      form.shortName = ''
      form.status = 1
      form.address = ''
      form.remark = ''
    }
    formRef.value?.clearValidate()
  },
)

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) {
    ElMessage.warning(t('factory.fillRequired'))
    return
  }
  emit('submit', { ...form })
}

const handleCancel = () => {
  emit('cancel')
}
</script>

<template>
  <BaseSaveDialog :visible="props.visible" :title="title" width="480px" @cancel="handleCancel" @submit="handleSubmit">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
      <el-form-item :label="t('factory.name')" prop="name">
        <el-input v-model="form.name" :placeholder="t('factory.namePlaceholder')" clearable />
      </el-form-item>
      <el-form-item :label="t('factory.shortName')" prop="shortName">
        <el-input v-model="form.shortName" :placeholder="t('factory.shortNamePlaceholder')" clearable />
      </el-form-item>
      <el-form-item :label="t('factory.address')" prop="address">
        <el-input v-model="form.address" :placeholder="t('factory.addressPlaceholder')" clearable />
      </el-form-item>
      <el-form-item :label="t('factory.remark')" prop="remark">
        <el-input v-model="form.remark" type="textarea" :rows="3" :placeholder="t('factory.remarkPlaceholder')" />
      </el-form-item>
    </el-form>
  </BaseSaveDialog>
</template>

<style scoped></style>
