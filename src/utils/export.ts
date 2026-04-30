import * as XLSX from 'xlsx'

/**
 * 导出 JSON 数据为 xlsx 文件
 * @param data 要导出的数据数组
 * @param filename 文件名（不含扩展名）
 * @param sheetName 工作表名称
 */
export function exportToXlsx(
  data: Record<string, unknown>[],
  filename: string,
  sheetName: string = 'Sheet1'
): void {
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, sheetName)
  XLSX.writeFile(wb, `${filename}_${new Date().toISOString().slice(0, 10)}.xlsx`)
}
