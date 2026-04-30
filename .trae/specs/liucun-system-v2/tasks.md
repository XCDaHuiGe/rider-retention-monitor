# 有效留存骑手监控系统 V2 — 任务列表

## 任务依赖关系

- [任务 2] 依赖于 [任务 1]
- [任务 3] 依赖于 [任务 2]
- [任务 4] 依赖于 [任务 3]
- [任务 5] 依赖于 [任务 4]
- [任务 6] 依赖于 [任务 4]
- [任务 7] 依赖于 [任务 5, 任务 6]
- [任务 8] 依赖于 [任务 1]
- [任务 9] 依赖于 [任务 7]

---

## 任务列表

### 任务 1：项目初始化和依赖安装
- [ ] 基于 Vite + Vue 3 + TypeScript 初始化项目
- [ ] 安装核心依赖：Vue Router、Pinia、Ant Design Vue、SheetJS (xlsx)、html2canvas、file-saver、Tailwind CSS
- [ ] 配置 Tailwind CSS（参考 DESIGN.md 设计系统规范）
- [ ] 配置 TypeScript（严格模式）
- [ ] 验证 `npm run dev` 可正常启动

### 任务 2：类型定义和配置
- [ ] 创建 `src/types/index.ts`，定义完整类型：
  - `DenominatorRow`、`ActiveRiderRow`、`DailyAchievementRow`、`CalcParams`
  - `RiderDetail`、`StationAgg`、`CityAgg`、`RiskStatus`
- [ ] 创建 `src/config/regionCity.ts`，实现城市-区域映射
- [ ] 提供工具函数：`getRegions()`、`getCitiesByRegion()`、`getRegionByCity()`

### 任务 3：文件解析服务
- [ ] 创建 `src/services/fileParser.ts`
- [ ] 实现 `parseDenominatorFile()`：解析分母名单表
- [ ] 实现 `parseActiveRiderFile()`：解析昨日在职表（性能优化，只读骑手列）
- [ ] 实现 `parseDailyAchievementFiles()`：解析达成明细文件夹（按月份过滤）

### 任务 4：核心计算引擎
- [ ] 创建 `src/services/calculator.ts`
- [ ] 实现 `calculateRiderDetails()`：完整单骑手明细计算（有效天数、补贴、容错）
- [ ] 实现分子判定逻辑（条件A + 条件B）
- [ ] 实现高危/超级高危状态判定（仅在职骑手）
- [ ] 实现"无法达成"判定（仅离职且不达标）

### 任务 5：维度聚合服务
- [ ] 创建 `src/services/aggregator.ts`
- [ ] 实现 `aggregateByStation()`：站点聚合（留存率、兜底、2档容错余量）
- [ ] 实现 `calcSafetyLevel()`：兜底档位判定（1档/2档/3档/强排）
- [ ] 实现 `aggregateByCity()`：城市聚合

### 任务 6：Pinia 状态管理
- [ ] 创建 `src/stores/useDataStore.ts`
  - 原始数据 state：denominators、activeRiders、dailyAchievements
  - 计算参数 state：params（monthEndDate、fullMonthRequired、endMonthRequired）
  - 计算结果 state：riderDetails、stationAggs、cityAggs
  - 状态 state：isCalculated、isCalculating、logs
- [ ] 实现 getters：regions、citiesByRegion、stationsByCity、cityAggList、stationAggList
- [ ] 实现 actions：runCalculation、addLog
- [ ] 创建 `src/stores/useFilterStore.ts`（筛选状态管理）

### 任务 7：公共组件开发
- [ ] 创建 `src/components/TopNavBar.vue`：顶部导航栏（3个Tab切换 + 高亮态）
- [ ] 创建 `src/components/FileUploader.vue`：文件上传组件（支持单文件和文件夹）
- [ ] 创建 `src/components/FlipperNumber.vue`：数字翻牌器组件
- [ ] 创建 `src/components/StatusTag.vue`：状态标签组件（高危/达成/无法达成）
- [ ] 创建 `src/components/LogTerminal.vue`：日志终端组件（黑底绿字 + 自动滚动）

### 任务 8：页面实现
- [ ] 实现 `src/views/DataImport.vue`（Page 1）：
  - 三列文件上传卡片 + 日期/参数配置 + 开始计算按钮
  - 文件校验逻辑（缺失时边框变红 + 错误提示）
  - 日志终端 + 计算完成后自动跳转
- [ ] 实现 `src/views/CityOverview.vue`（Page 2）：
  - 区域/城市联动筛选器 + KPI 翻牌器（5个指标）
  - 站点风控明细表格（10列 + 高危/负数标红 + 向下箭头）
  - 整页网页截图保存按钮
- [ ] 实现 `src/views/RiderDetails.vue`（Page 3）：
  - 5个筛选器（区域→城市→站点三级联动 + 在职/高危独立筛选）
  - 高密度骑手明细表格（11列 + 状态Tag + 容错标色）
  - 导出数据按钮（导出 xlsx）

### 任务 9：Vue Router 路由配置
- [ ] 创建 `src/router/index.ts`
- [ ] 配置三个路由：`/`（数据导入）、`/city-overview`、`/rider-details`
- [ ] 实现导航栏 Tab 切换与路由联动
- [ ] 计算完成后自动跳转到城市维度页

### 任务 10：工具函数和功能完善
- [ ] 创建 `src/utils/date.ts`：日期工具函数（解析、格式化、月份天数）
- [ ] 创建 `src/utils/screenshot.ts`：截图工具（html2canvas + file-saver）
- [ ] 创建 `src/utils/export.ts`：导出工具（SheetJS 导出 xlsx）
- [ ] 处理边界情况：缺失数据默认值 0、空筛选提示"暂无数据"

### 任务 11：验证和构建
- [ ] TypeScript 编译检查（`npx vue-tsc --noEmit`）
- [ ] 验证 `npm run build` 构建成功
- [ ] 验证 `dist/index.html` 可独立运行
