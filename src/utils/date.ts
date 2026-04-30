/**
 * 解析日期值（支持 string、Date 或 number）
 * - string: 支持 "YYYYMMDD"、"YYYY-MM-DD"、"YYYY/MM/DD" 格式
 * - number: 支持 Excel 序列号（如 46114 表示 2026-04-29）
 * - Date: 直接返回
 */
export function parseDate(date: string | Date | number): Date | null {
  // 已经是 Date 对象
  if (date instanceof Date) {
    return date
  }

  // 数字类型：Excel 序列号
  if (typeof date === 'number') {
    return excelSerialToDate(date)
  }

  // 字符串类型
  if (typeof date === 'string') {
    const trimmed = date.trim()
    
    // 空字符串
    if (!trimmed) return null

    // 纯数字字符串：可能是 Excel 序列号
    if (/^\d+$/.test(trimmed)) {
      const num = parseInt(trimmed, 10)
      // 判断是否在合理的 Excel 序列号范围内（1900-2100年）
      if (num > 25569 && num < 73050) {
        return excelSerialToDate(num)
      }
      // 否则当作 YYYYMMDD 格式处理
      if (trimmed.length === 8) {
        const year = parseInt(trimmed.slice(0, 4))
        const month = parseInt(trimmed.slice(4, 6)) - 1
        const day = parseInt(trimmed.slice(6, 8))
        return new Date(year, month, day)
      }
    }

    // YYYY-MM-DD 或 YYYY/MM/DD 格式
    const normalized = trimmed.replace(/[/-]/g, '')
    if (/^\d{8}$/.test(normalized)) {
      const year = parseInt(normalized.slice(0, 4))
      const month = parseInt(normalized.slice(4, 6)) - 1
      const day = parseInt(normalized.slice(6, 8))
      return new Date(year, month, day)
    }

    // 其他格式尝试直接解析
    const parsed = new Date(trimmed)
    if (!isNaN(parsed.getTime())) {
      return parsed
    }
  }

  return null
}

/**
 * Excel 序列号转日期
 * Excel 序列号是从 1900-01-01 开始的天数（注意 Excel 有 1900 年 2 月 29 日 bug）
 * @param serial Excel 序列号
 */
function excelSerialToDate(serial: number): Date {
  // Excel 的日期系统从 1899-12-30 开始（考虑 1900 年闰年 bug）
  // 使用 UTC 时间避免时区问题
  const excelEpoch = new Date(Date.UTC(1899, 11, 30))
  const result = new Date(excelEpoch.getTime() + serial * 24 * 60 * 60 * 1000)
  return result
}

/**
 * 格式化日期为 YYYYMMDD 字符串
 */
export function formatDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}${m}${d}`
}

/**
 * 获取当月总天数
 */
export function getTotalDaysInMonth(date: Date): number {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  return new Date(year, month, 0).getDate()
}

/**
 * 获取昨日日期
 */
export function getYesterday(): Date {
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  return yesterday
}
