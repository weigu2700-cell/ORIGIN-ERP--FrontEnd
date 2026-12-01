import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ProPagination from '@/components/ProPagination.vue'

describe('ProPagination', () => {
  it('标记当前页，发出翻页和页容量变化', async () => {
    const wrapper = mount(ProPagination, { props: { total: 1000, page: 8, pageSize: 10 } })

    expect(wrapper.get('[aria-current="page"]').attributes('aria-label')).toBe('第 8 页')
    expect(wrapper.findAll('.pg-ellipsis')).toHaveLength(2)
    await wrapper.get('[aria-label="上一页"]').trigger('click')
    await wrapper.get('[aria-label="下一页"]').trigger('click')
    await wrapper.get('select').setValue('20')

    expect(wrapper.emitted('update:page')).toEqual([[7], [9]])
    expect(wrapper.emitted('update:pageSize')).toEqual([[20]])
  })
})
