# 骑手明细页增强 — 权重列与默认筛选

## Why

运营人员需要在骑手明细页直观看到每个骑手的权重值（1或2），用于判断该骑手对留存率的影响程度。同时，默认筛选高危骑手可以让运营人员第一时间关注需要干预的重点人群。

## What Changes

- 骑手明细表格新增"权重"列
- 导出数据时包含权重字段
- 默认筛选条件设为"高危骑手"

## Impact

- Affected specs: 骑手明细页展示、数据导出功能
- Affected code:
  - `src/views/RiderDetails.vue` — 表格列定义、导出映射
  - `src/stores/useFilterStore.ts` — 筛选默认值

---

## ADDED Requirements

### Requirement: 权重列展示

系统 SHALL 在骑手明细表格中展示"权重"列，显示每个骑手的权重值（1或2）。

#### Scenario: 权重列正确显示
- **WHEN** 用户进入站点骑手数据明细页
- **THEN** 表格中显示"权重"列，位于"区域"列之后
- **AND** 权重值正确显示为 1 或 2

### Requirement: 权重字段导出

系统 SHALL 在导出骑手明细数据时包含权重字段。

#### Scenario: 导出数据包含权重
- **WHEN** 用户点击"导出数据"按钮
- **THEN** 导出的 xlsx 文件包含"权重"列
- **AND** 权重值与表格显示一致

### Requirement: 默认筛选高危骑手

系统 SHALL 将骑手明细页的"是否高危"筛选器默认值设为"是"。

#### Scenario: 默认显示高危骑手
- **WHEN** 用户首次进入站点骑手数据明细页
- **THEN** "是否高危"筛选器默认选中"是"
- **AND** 表格只显示高危和超级高危骑手

#### Scenario: 重置筛选后恢复默认
- **WHEN** 用户点击"重置"按钮
- **THEN** "是否高危"筛选器恢复为默认值"是"
- **AND** 表格只显示高危和超级高危骑手

---

## MODIFIED Requirements

（无修改需求）

---

## REMOVED Requirements

（无删除需求）
