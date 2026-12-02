import { describe, expect, it, vi } from 'vitest'
import { flushPromises, shallowMount } from '@vue/test-utils'
import { getPagePurchaseOrder } from '@/api/purchase/purchaseOrder'
import ProPageHeader from '@/components/ProPageHeader.vue'
import { PurchaseOrderStatus } from '@/constants/enumCode'
import type { PagePurchaseOrderVo, PurchaseOrderVo } from '@/types/purchase/purchaseOrder'
import PurchaseOrders from '@/views/purchase/purchase_order/index.vue'
import {
  isPurchaseDeliveryOverdue,
  summarizePurchaseOrderPage,
} from '@/views/purchase/purchase_order/orderPresentation'

vi.mock('vue-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('vue-router')>()),
  useRoute: () => ({ query: {} }),
}))

vi.mock('@/api/purchase/purchaseOrder', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/api/purchase/purchaseOrder')>()),
  getPagePurchaseOrder: vi.fn(),
}))

const { DRAFT, SHIPPED, RECEIVED } = PurchaseOrderStatus

function order(id: string, status: PurchaseOrderVo['status'], expectedDeliveryDate?: string): PurchaseOrderVo {
  return {
    id,
    purchaseOrderNo: `PO-${id}`,
    purchaseDemandId: id,
    purchaseDemandNo: `PR-${id}`,
    materialId: '1',
    materialName: '铝板',
    materialCode: 'M-1',
    supplierId: '1',
    supplierName: '示例供应商',
    supplierCode: 'S-1',
    plannedQuantity: 10,
    completeQuantity: 0,
    unitPrice: 12.5,
    totalAmount: 125,
    expectedDeliveryDate,
    status,
  }
}

function page(records: PurchaseOrderVo[]): PagePurchaseOrderVo {
  return { records, total: records.length, current: 1, size: 10, pages: 1 }
}

describe('采购订单工作区', () => {
  it('按当前页汇总，并在交货日过去后标记已发货订单', () => {
    const entries = [
      order('1', SHIPPED, '2026-11-30T16:00:00'),
      order('2', SHIPPED, '2026-12-01T09:00:00'),
      order('3', RECEIVED, '2026-11-30T16:00:00'),
      order('4', DRAFT, '2026-11-30T16:00:00'),
    ]

    expect(summarizePurchaseOrderPage(entries, new Date(2026, 11, 1, 17))).toEqual({
      amount: 500,
      shipped: 2,
      overdue: 1,
    })
    expect(isPurchaseDeliveryOverdue(order('5', SHIPPED), '2026-12-01')).toBe(false)
  })

  it('全部订单清除草稿状态，较早响应无法覆盖最新筛选结果', async () => {
    let completeDraft!: (result: PagePurchaseOrderVo) => void
    const draft = new Promise<PagePurchaseOrderVo>((resolve) => {
      completeDraft = resolve
    })
    const listed = order('2', RECEIVED)
    vi.mocked(getPagePurchaseOrder)
      .mockReset()
      .mockResolvedValueOnce(page([]))
      .mockReturnValueOnce(draft)
      .mockResolvedValueOnce(page([listed]))

    const wrapper = shallowMount(PurchaseOrders)
    try {
      await flushPromises()
      const header = wrapper.getComponent(ProPageHeader)
      header.vm.$emit('change', DRAFT)
      header.vm.$emit('change', '')
      expect(getPagePurchaseOrder).toHaveBeenNthCalledWith(2, expect.objectContaining({ status: DRAFT }))
      expect(getPagePurchaseOrder).toHaveBeenNthCalledWith(3, expect.objectContaining({ status: '' }))
      await flushPromises()
      completeDraft(page([order('1', DRAFT)]))
      await flushPromises()
      expect(wrapper.findComponent({ name: 'ProTable' }).props('data')).toEqual([listed])
    } finally {
      wrapper.unmount()
    }
  })
})
