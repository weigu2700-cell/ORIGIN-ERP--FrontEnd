import { formatDate } from '@/composables/useFormat'
import { PurchaseOrderStatus } from '@/constants/enumCode'
import type { PurchaseOrderVo } from '@/types/purchase/purchaseOrder'

type Status = PurchaseOrderVo['status']
type TagType = 'info' | 'primary' | 'warning' | 'success' | 'danger'

const tagTypes: Record<Status, TagType> = {
  [PurchaseOrderStatus.DRAFT]: 'info',
  [PurchaseOrderStatus.APPROVED]: 'primary',
  [PurchaseOrderStatus.SHIPPED]: 'warning',
  [PurchaseOrderStatus.RECEIVED]: 'success',
  [PurchaseOrderStatus.CLOSED]: 'info',
}

export function purchaseOrderTagType(status: Status): TagType {
  return tagTypes[status] ?? 'info'
}

export function isPurchaseDeliveryOverdue(
  order: Pick<PurchaseOrderVo, 'status' | 'expectedDeliveryDate'>,
  today: string,
) {
  // 接口返回 LocalDateTime；同一交货日内仍视为未逾期。
  const deliveryDay = order.expectedDeliveryDate?.match(/^\d{4}-\d{2}-\d{2}(?=$|[ T])/)?.[0]
  return order.status === PurchaseOrderStatus.SHIPPED && deliveryDay !== undefined && deliveryDay < today
}

export function summarizePurchaseOrderPage(orders: PurchaseOrderVo[], now = new Date()) {
  const today = formatDate.custom(now, 'YYYY-MM-DD')
  const totals = { amount: 0, shipped: 0, overdue: 0 }

  for (const order of orders) {
    totals.amount += Number(order.totalAmount) || 0
    if (order.status === PurchaseOrderStatus.SHIPPED) totals.shipped += 1
    if (isPurchaseDeliveryOverdue(order, today)) totals.overdue += 1
  }

  return totals
}
