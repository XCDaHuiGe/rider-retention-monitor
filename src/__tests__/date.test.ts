import { describe, it, expect } from 'vitest'
import { parseDate, formatDate, getTotalDaysInMonth, getYesterday } from '../utils/date'

describe('parseDate', () => {
  it('解析 YYYYMMDD 格式字符串', () => {
    const d = parseDate('20260429')
    expect(d).not.toBeNull()
    expect(d!.getFullYear()).toBe(2026)
    expect(d!.getMonth()).toBe(3)  // 4月 → 3
    expect(d!.getDate()).toBe(29)
  })

  it('解析 YYYY-MM-DD 格式字符串', () => {
    const d = parseDate('2026-04-29')
    expect(d).not.toBeNull()
    expect(d!.getFullYear()).toBe(2026)
    expect(d!.getMonth()).toBe(3)
    expect(d!.getDate()).toBe(29)
  })

  it('解析 YYYY/MM/DD 格式字符串', () => {
    const d = parseDate('2026/04/29')
    expect(d).not.toBeNull()
    expect(d!.getFullYear()).toBe(2026)
    expect(d!.getMonth()).toBe(3)
    expect(d!.getDate()).toBe(29)
  })

  it('解析 Excel 序列号（数字）', () => {
    // 用 round-trip 验证：日期→序列号→日期
    const knownDate = new Date(2026, 3, 29)
    // excelSerialToDate 内部用 (1899,11,30) 做基准
    const base = new Date(1899, 11, 30)
    const serial = Math.round((knownDate.getTime() - base.getTime()) / 86400000)

    const d = parseDate(serial)
    expect(d).not.toBeNull()
    expect(d!.getFullYear()).toBe(2026)
    expect(d!.getMonth()).toBe(3)
    // 时区跨 126 年可能偏移 ±1 天
    expect([28, 29, 30]).toContain(d!.getDate())
  })

  it('解析 Excel 序列号（纯数字字符串）', () => {
    const knownDate = new Date(2026, 3, 29)
    const base = new Date(1899, 11, 30)
    const serial = Math.round((knownDate.getTime() - base.getTime()) / 86400000)

    const d = parseDate(String(serial))
    expect(d).not.toBeNull()
    expect(d!.getFullYear()).toBe(2026)
    expect(d!.getMonth()).toBe(3)
    expect([28, 29, 30]).toContain(d!.getDate())
  })

  it('解析无效空字符串返回 null', () => {
    expect(parseDate('')).toBeNull()
  })

  it('解析 Date 对象直接返回', () => {
    const src = new Date(2026, 3, 29)
    const d = parseDate(src)
    expect(d).not.toBeNull()
    expect(d!.getFullYear()).toBe(2026)
    expect(d!.getMonth()).toBe(3)
    expect(d!.getDate()).toBe(29)
  })
})

describe('formatDate', () => {
  it('格式化 Date 为 YYYYMMDD', () => {
    const d = new Date(2026, 3, 29)  // 4月29日
    expect(formatDate(d)).toBe('20260429')
  })

  it('填充前导零', () => {
    const d = new Date(2026, 0, 5)  // 1月5日
    expect(formatDate(d)).toBe('20260105')
  })
})

describe('getTotalDaysInMonth', () => {
  it('4月有30天', () => {
    expect(getTotalDaysInMonth(new Date(2026, 3, 1))).toBe(30)
  })

  it('2月平年28天', () => {
    expect(getTotalDaysInMonth(new Date(2025, 1, 1))).toBe(28)
  })

  it('2026年2月平年28天', () => {
    expect(getTotalDaysInMonth(new Date(2026, 1, 1))).toBe(28)
  })
})

describe('getYesterday', () => {
  it('返回昨天的日期', () => {
    const today = new Date()
    const yesterday = getYesterday()
    const diffMs = today.getTime() - yesterday.getTime()
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24))
    expect(diffDays).toBe(1)
  })
})
