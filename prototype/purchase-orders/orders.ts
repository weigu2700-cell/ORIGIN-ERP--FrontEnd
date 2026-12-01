import { PurchaseOrderStatus } from '@/constants/enumCode'
import type { PurchaseOrderVo } from '@/types/purchase/purchaseOrder'

export const demoDate = '2026-12-01'
export const statuses = PurchaseOrderStatus

export const suppliers = [
  { id: 'SUP-001', name: '华东精密制造有限公司' },
  { id: 'SUP-002', name: '苏州恒达工业材料有限公司' },
  { id: 'SUP-003', name: '宁波瑞诚五金有限公司' },
  { id: 'SUP-004', name: '昆山联创工业科技有限公司' },
  { id: 'SUP-005', name: '常州宏远金属制品有限公司' },
] as const

export const materials = [
  { id: 'MAT-001', name: '6061 铝合金板', price: 128 },
  { id: 'MAT-002', name: '深沟球轴承 6205', price: 26.5 },
  { id: 'MAT-003', name: '六角螺栓 M12×40', price: 2.8 },
  { id: 'MAT-004', name: 'Q235 冷轧钢板', price: 168 },
  { id: 'MAT-005', name: '工业传动同步带', price: 52 },
  { id: 'MAT-006', name: '45# 精磨圆钢', price: 76.5 },
  { id: 'MAT-007', name: '数控硬质合金刀片', price: 91.2 },
  { id: 'MAT-008', name: '硅橡胶密封圈', price: 8.6 },
] as const

type OrderStatus = PurchaseOrderVo['status']
type Supplier = (typeof suppliers)[number]
type Material = (typeof materials)[number]
interface Draft {
  id: number
  supplier: Supplier
  material: Material
  quantity: number
  price: number
  orderDate: string
  deliveryDate: string
  demandNumber: string
  status: OrderStatus
}

export function makeOrder(draft: Draft): PurchaseOrderVo {
  const id = String(draft.id)
  const received = draft.status >= statuses.RECEIVED

  return {
    id,
    purchaseOrderNo: `PO-${draft.orderDate.replaceAll('-', '')}-${id.padStart(3, '0')}`,
    purchaseDemandId: draft.demandNumber,
    purchaseDemandNo: draft.demandNumber,
    materialId: draft.material.id,
    materialName: draft.material.name,
    materialCode: draft.material.id,
    supplierId: draft.supplier.id,
    supplierName: draft.supplier.name,
    supplierCode: draft.supplier.id,
    plannedQuantity: draft.quantity,
    completeQuantity: received ? draft.quantity : 0,
    unitPrice: draft.price,
    totalAmount: Math.round(draft.quantity * draft.price * 100) / 100,
    orderDate: draft.orderDate,
    expectedDeliveryDate: draft.deliveryDate,
    actualDeliveryDate: received ? draft.deliveryDate : undefined,
    status: draft.status,
  }
}

const { DRAFT, APPROVED, SHIPPED, RECEIVED, CLOSED } = statuses
const [huadong, hengda, ruicheng, lianchuang, hongyuan] = suppliers
const [aluminum, bearing, bolt, steel, belt, roundSteel, tool, gasket] = materials

// 固定交期基准，让每次预览都能复现逾期与待收货等状态。
export function demoOrders() {
  const rows: [Supplier, Material, number, OrderStatus, string, string][] = [
    [huadong, aluminum, 280, SHIPPED, '11-28', '12-03'],
    [hengda, bearing, 600, APPROVED, '11-28', '12-08'],
    [ruicheng, bolt, 3200, DRAFT, '11-27', '12-10'],
    [lianchuang, steel, 330, SHIPPED, '11-26', '11-30'],
    [hongyuan, belt, 240, RECEIVED, '11-25', '11-28'],
    [huadong, roundSteel, 300, APPROVED, '11-25', '12-06'],
    [hengda, tool, 200, DRAFT, '11-24', '12-12'],
    [ruicheng, gasket, 500, CLOSED, '11-24', '11-27'],
    [hongyuan, steel, 120, SHIPPED, '11-23', '12-01'],
    [lianchuang, bearing, 300, SHIPPED, '11-23', '12-04'],
    [huadong, aluminum, 350, RECEIVED, '11-22', '11-27'],
    [hengda, belt, 125, APPROVED, '11-22', '12-07'],
    [ruicheng, bolt, 1800, SHIPPED, '11-21', '11-28'],
    [lianchuang, gasket, 1000, DRAFT, '11-21', '12-06'],
    [hongyuan, tool, 150, RECEIVED, '11-20', '11-26'],
    [huadong, roundSteel, 400, APPROVED, '11-20', '12-05'],
    [hengda, bearing, 250, SHIPPED, '11-19', '12-02'],
    [ruicheng, gasket, 450, CLOSED, '11-19', '11-22'],
    [lianchuang, steel, 400, RECEIVED, '11-18', '11-23'],
    [hongyuan, belt, 80, SHIPPED, '11-18', '11-29'],
    [huadong, tool, 380, APPROVED, '11-17', '12-04'],
    [hengda, aluminum, 210, CLOSED, '11-17', '11-21'],
    [ruicheng, bolt, 4500, DRAFT, '11-16', '12-06'],
    [hongyuan, roundSteel, 240, RECEIVED, '11-16', '11-19'],
  ]

  return rows.map(([supplier, material, quantity, status, orderDate, deliveryDate], index) =>
    makeOrder({
      id: rows.length - index,
      supplier,
      material,
      quantity,
      price: material.price,
      status,
      orderDate: `2026-${orderDate}`,
      deliveryDate: `2026-${deliveryDate}`,
      demandNumber: `PR-202611-${String(rows.length - index).padStart(3, '0')}`,
    }),
  )
}

export const workflow: Partial<Record<OrderStatus, { next: OrderStatus; label: string }>> = {
  [DRAFT]: { next: APPROVED, label: '审批订单' },
  [APPROVED]: { next: SHIPPED, label: '确认发货' },
  [SHIPPED]: { next: RECEIVED, label: '确认收货' },
  [RECEIVED]: { next: CLOSED, label: '关闭订单' },
}

export const currency = new Intl.NumberFormat('zh-CN', {
  style: 'currency',
  currency: 'CNY',
})
export const quantity = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 4 })

export function isOverdue(order: PurchaseOrderVo) {
  return order.status === SHIPPED && !!order.expectedDeliveryDate && order.expectedDeliveryDate < demoDate
}
