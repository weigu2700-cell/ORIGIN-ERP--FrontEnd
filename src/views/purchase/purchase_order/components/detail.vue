<script setup lang="ts">
import { ref, watch } from 'vue'
import BusinessDocumentDialog from '@/components/BusinessDocumentDialog.vue'
import { getDetailPurchaseOrder } from '@/api/purchase/purchaseOrder'
import type { PurchaseOrderVo } from '@/types/purchase/purchaseOrder'
import { formatDate, formatDecimal } from '@/composables/useFormat'
import { PurchaseOrderStatus } from '@/constants/enumCode'
import { purchaseOrderTagType } from '../orderPresentation'

defineOptions({ name: 'PurchaseOrderDetail' })

const props = defineProps<{ visible: boolean; orderId?: string }>()
const emit = defineEmits<{ (e: 'cancel'): void }>()
const detail = ref<PurchaseOrderVo | null>(null)
const loading = ref(false)

watch(
  () => [props.visible, props.orderId] as const,
  async ([visible, id], _, onCleanup) => {
    detail.value = null
    loading.value = false
    if (!visible || !id) return

    let current = true
    onCleanup(() => {
      current = false
    })
    loading.value = true
    try {
      const result = await getDetailPurchaseOrder(id)
      if (current) detail.value = result
    } catch {
      // 请求层已给出错误提示。抽屉保留空状态供用户关闭并重试。
    } finally {
      if (current) loading.value = false
    }
  },
  { immediate: true },
)
</script>

<template>
  <BusinessDocumentDialog
    :visible="visible"
    title="采购订单详情"
    presentation="drawer"
    :document-no="detail?.purchaseOrderNo"
    :status-label="PurchaseOrderStatus.labelOf(detail?.status)"
    :status-type="detail ? purchaseOrderTagType(detail.status) : 'info'"
    :loading="loading"
    @cancel="emit('cancel')"
  >
    <template v-if="detail" #progress>
      <ol class="order-progress" aria-label="订单流程">
        <li
          v-for="step in PurchaseOrderStatus.options"
          :key="step.value"
          :aria-current="step.value === detail.status ? 'step' : undefined"
        >
          {{ step.label }}
        </li>
      </ol>
    </template>
    <template v-if="detail" #summary>
      <h3 class="document-section-title">订单信息</h3>
      <dl class="order-details">
        <div>
          <dt>供应商</dt>
          <dd>{{ detail.supplierName || '待补全' }}</dd>
          <dd v-if="detail.supplierCode" class="subvalue">{{ detail.supplierCode }}</dd>
        </div>
        <div>
          <dt>采购需求单号</dt>
          <dd>{{ detail.purchaseDemandNo || '—' }}</dd>
        </div>
        <div>
          <dt>下单日期</dt>
          <dd>{{ formatDate.DateTime(detail.orderDate) }}</dd>
        </div>
        <div>
          <dt>预计交货</dt>
          <dd>{{ formatDate.DateTime(detail.expectedDeliveryDate) }}</dd>
        </div>
        <div>
          <dt>实际交货</dt>
          <dd>{{ detail.actualDeliveryDate ? formatDate.DateTime(detail.actualDeliveryDate) : '尚未交货' }}</dd>
        </div>
        <div>
          <dt>到货进度</dt>
          <dd>
            {{
              detail.plannedQuantity
                ? formatDecimal.percent(Math.min(1, (detail.completeQuantity ?? 0) / detail.plannedQuantity), 1)
                : '—'
            }}
          </dd>
        </div>
      </dl>
    </template>
    <section v-if="detail" class="material-island workspace-panel" aria-labelledby="purchase-material-title">
      <h3 id="purchase-material-title" class="document-section-title">采购明细</h3>
      <p>
        {{ detail.materialName }}
        <span class="subvalue">{{ detail.materialCode }}</span>
      </p>
      <dl class="order-details">
        <div>
          <dt>计划数量</dt>
          <dd>{{ formatDecimal.default(detail.plannedQuantity, 4) }}</dd>
        </div>
        <div>
          <dt>到货数量</dt>
          <dd>{{ formatDecimal.default(detail.completeQuantity, 4) }}</dd>
        </div>
        <div>
          <dt>采购单价</dt>
          <dd>¥ {{ formatDecimal.default(detail.unitPrice, 2) }}</dd>
        </div>
        <div>
          <dt>订单金额</dt>
          <dd>
            <strong>¥ {{ formatDecimal.thousand(detail.totalAmount, 2) }}</strong>
          </dd>
        </div>
      </dl>
    </section>
    <el-empty v-else-if="!loading" description="暂无采购订单详情" :image-size="70" />
  </BusinessDocumentDialog>
</template>

<style scoped>
.order-progress {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 4px;
  margin-bottom: var(--workspace-gap);
  padding: 4px;
  border-radius: 12px;
  background: var(--surface-soft);
  list-style: none;
}

.order-progress li {
  padding: 6px 1px;
  border-radius: 8px;
  color: var(--text-secondary);
  font-size: 12px;
  text-align: center;
}

.order-progress [aria-current='step'] {
  color: var(--text-primary);
  background: var(--panel-background);
  box-shadow: var(--shadow-panel);
  font-weight: 650;
}

.material-island {
  padding: 15px;
}

.material-island p {
  margin-bottom: 11px;
}

.order-details {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 14px;
}

.order-details dt,
.subvalue {
  color: var(--text-secondary);
  font-size: 12px;
}

.order-details dt {
  margin-bottom: 2px;
}

.order-details dd {
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;
}
</style>
