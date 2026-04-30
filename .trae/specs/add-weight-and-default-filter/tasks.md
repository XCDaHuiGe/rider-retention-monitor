# 骑手明细页增强 — 任务列表

## 任务列表

### 任务 1：骑手明细表格添加权重列
- [x] 在 `src/views/RiderDetails.vue` 的 `columns` 数组中，在"区域"列后插入权重列：
  ```typescript
  { title: '权重', dataIndex: 'weight', key: 'weight', width: 60, align: 'center' as const },
  ```

### 任务 2：导出数据添加权重字段
- [x] 在 `src/views/RiderDetails.vue` 的 `handleExport` 函数中，在导出映射对象里添加权重字段：
  ```typescript
  '权重': r.weight,
  ```

### 任务 3：默认筛选高危骑手
- [x] 在 `src/stores/useFilterStore.ts` 中，将 `isHighRisk` 初始值从 `''` 改为 `'是'`
- [x] 同步修改 `resetRiderFilter()` 方法，将 `this.isHighRisk = ''` 改为 `this.isHighRisk = '是'`

### 任务 4：验证构建
- [x] 运行 `npm run build` 确认无编译错误
