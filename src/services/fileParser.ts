import * as XLSX from 'xlsx'
import type { DenominatorRow, DailyAchievementRow } from '@/types'

/**
 * 解析分母名单表 xlsx
 * @param file 上传的分母名单文件
 * @returns 解析后的分母名单行数组
 */
export async function parseDenominatorFile(file: File): Promise<DenominatorRow[]> {
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer, { type: 'array' })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json<Record<string, string | number>>(sheet)

  return rows.map(row => ({
    riderId: String(row['骑手'] ?? row['骑手ID'] ?? row['骑手id'] ?? ''),
    riderName: String(row['姓名'] ?? row['骑手姓名'] ?? ''),
    station: String(row['站点'] ?? row['归属站点'] ?? ''),
    city: String(row['城市'] ?? ''),
    weight: Number(row['权重'] ?? 1),
  }))
}

/**
 * 解析昨日在职表 xlsx
 * - 自动检测列名（支持"骑手"、"骑手ID"、"骑手id"等）
 * - 强制将骑手ID转为字符串
 * @param file 上传的昨日在职表文件
 * @returns 在职骑手ID集合
 */
export async function parseActiveRiderFile(file: File): Promise<Set<string>> {
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer, { type: 'array' })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json<Record<string, string | number>>(sheet)

  // 检测可能的列名
  const possibleKeys = ['骑手', '骑手ID', '骑手id', '骑手Id', 'ID', 'id', '骑手编号']
  let riderKey = possibleKeys[0]
  
  if (rows.length > 0) {
    const firstRow = rows[0]
    for (const key of possibleKeys) {
      if (key in firstRow) {
        riderKey = key
        break
      }
    }
    console.log(`[parseActiveRiderFile] 检测到骑手列名: "${riderKey}"，总行数: ${rows.length}`)
  }

  const riderSet = new Set<string>()
  for (const row of rows) {
    const riderId = row[riderKey]
    if (riderId !== undefined && riderId !== null && riderId !== '') {
      // 强制转为字符串并去除空白
      riderSet.add(String(riderId).trim())
    }
  }
  return riderSet
}

/**
 * 解析达成明细文件夹中的 xlsx/xls 文件
 * @param files 文件列表
 * @param monthPrefix 月份前缀，用于过滤文件名（如 "202504"）
 * @returns 所有匹配文件的达成明细行
 */
export async function parseDailyAchievementFiles(
  files: FileList | File[],
  monthPrefix: string,
): Promise<DailyAchievementRow[]> {
  const matchedFiles = Array.from(files).filter(file => {
    const name = file.name.toLowerCase()
    return name.includes(monthPrefix) && (name.endsWith('.xlsx') || name.endsWith('.xls'))
  })

  const result: DailyAchievementRow[] = []

  for (const file of matchedFiles) {
    const buffer = await file.arrayBuffer()
    const workbook = XLSX.read(buffer, { type: 'array' })
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    const rows = XLSX.utils.sheet_to_json<Record<string, string | number>>(sheet)

    // 检测可能的列名
    const riderKey = detectColumnKey(rows[0] || {}, ['骑手ID', '骑手id', '骑手Id', '骑手', 'ID', 'id'])
    const dateKey = detectColumnKey(rows[0] || {}, ['时间', '日期', 'date', 'Date'])
    const standardKey = detectColumnKey(rows[0] || {}, ['骑手当日达成标准', '达成标准', '标准', 'achievementStandard'])

    for (const row of rows) {
      const riderId = String(row[riderKey] ?? '')
      if (!riderId) continue
      result.push({
        date: row[dateKey] ?? '',
        riderId,
        achievementStandard: String(row[standardKey] ?? ''),
      })
    }
  }

  return result
}

/**
 * 检测列名
 */
function detectColumnKey(row: Record<string, unknown>, possibleKeys: string[]): string {
  for (const key of possibleKeys) {
    if (key in row) return key
  }
  return possibleKeys[0]
}
