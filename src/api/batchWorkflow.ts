import service from '@/utils/request'
import { ElMessage, ElMessageBox } from 'element-plus'

interface BatchResult {
  succeeded: string[]
  failed: Array<{ id: string; reason: string }>
}

/** 返回逐单结果，便于用户处理失败单据。 */
export async function runBatchWorkflow(
  domain: string,
  action: string,
  label: string,
  rows: Array<{ id: string; number: string }>,
) {
  await ElMessageBox.confirm(`确定对选中的 ${rows.length} 条单据执行“${label}”吗？`, '批量状态流转', {
    type: 'warning',
  })
  const result = await service.post<BatchResult>(
    `/workflow/batch/${domain}/${action}`,
    { ids: rows.map((row) => row.id) },
    { timeout: 120000 },
  )
  if (result.failed.length) {
    const names = new Map(rows.map((row) => [row.id, row.number]))
    const failures = result.failed.map((item) => `${names.get(item.id) || item.id}：${item.reason}`).join('\n')
    await ElMessageBox.alert(
      `成功 ${result.succeeded.length} 条，失败 ${result.failed.length} 条。\n${failures}`,
      '批量处理结果',
      { type: 'warning' },
    ).catch(() => {})
  } else ElMessage.success(`${label}成功，共 ${result.succeeded.length} 条`)
}
