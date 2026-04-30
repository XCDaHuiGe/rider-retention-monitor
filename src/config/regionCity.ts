/** 城市 → 区域映射（硬编码） */
export const CITY_REGION_MAP: Record<string, string> = {
  '成都': '加盟川北区域',
  '重庆': '加盟川南区域',
  '福州': '加盟福建区域',
  '广州': '加盟广州区域',
  '深圳': '加盟深圳区域',
  '安阳': '加盟河南区域',
  '开封': '加盟河南区域',
  '洛阳': '加盟河南区域',
  '平顶山': '加盟河南区域',
  '商丘': '加盟河南区域',
  '许昌': '加盟河南区域',
  '郑州': '加盟河南区域',
  '十堰': '加盟湖北区域',
  '武汉': '加盟湖北区域',
  '孝感': '加盟湖北区域',
  '宜昌': '加盟湖北区域',
  '大连': '加盟辽宁区域',
  '盘锦': '加盟辽宁区域',
  '沈阳': '加盟辽宁区域',
  '上海': '加盟上海区域',
  '茂名': '加盟粤西区域',
  '湛江': '加盟粤西区域',
  '杭州': '加盟浙北区域',
  '嘉兴': '加盟浙北区域',
  '绍兴': '加盟浙北区域',
  '宝鸡': '加盟中西区域',
  '汉中': '加盟中西区域',
  '西安': '加盟中西区域',
}

/** 获取区域列表（去重排序） */
export function getRegions(): string[] {
  return [...new Set(Object.values(CITY_REGION_MAP))].sort()
}

/** 根据区域获取城市列表 */
export function getCitiesByRegion(region?: string): string[] {
  if (!region) return Object.keys(CITY_REGION_MAP).sort()
  return Object.entries(CITY_REGION_MAP)
    .filter(([, r]) => r === region)
    .map(([city]) => city)
    .sort()
}

/** 根据城市获取区域 */
export function getRegionByCity(city: string): string {
  return CITY_REGION_MAP[city] || '未知区域'
}
