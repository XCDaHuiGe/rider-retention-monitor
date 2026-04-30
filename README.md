# rider-retention-monitor

有效留存骑手监控系统 — 纯前端 B2B 骑手留存数据监控平台

> 本系统用于监控美团加盟骑手的有效留存率，通过多维度数据计算，实时追踪各站点骑手的达标情况、风险预警和兜底得分，帮助管理岗提前干预高危骑手流失。

---

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

构建产物在 `dist/` 目录，为纯静态文件，可部署到任意静态服务器或直接双击打开。

---

## 技术栈

| 层面 | 技术 | 用途 |
|------|------|------|
| 框架 | Vue 3 + Composition API + TypeScript | 响应式数据绑定 |
| 构建 | Vite | 快速开发与构建 |
| UI 组件库 | Ant Design Vue 4.x | 表格、表单、筛选器 |
| 样式 | Tailwind CSS 4.x + 自定义设计系统 | 原子化样式 |
| 状态管理 | Pinia | 全局数据与筛选状态 |
| 路由 | Vue Router 4.x | 3 个页面 Tab 切换 |
| Excel 解析 | SheetJS (xlsx) | 纯前端读取 xlsx |
| 截图 | html2canvas + file-saver | 整页截图下载 |
| 图标 | Material Symbols Outlined | UI 图标 |
| 字体 | Inter + Roboto Mono | UI 文本 + 数字等宽 |

---

## 系统架构

### 架构原则：纯前端，零后端

本系统**不使用任何后端服务**，所有功能在浏览器端完成：

- **无服务器**：不需要 Node.js / Python / Java 等后端运行时
- **无 API 接口**：所有数据处理在浏览器内存中完成
- **无数据库**：数据全部来自用户上传的 Excel 文件，刷新即清空
- **无用户认证**：单机使用工具，无需登录

### 数据流

```
用户上传文件 → 浏览器解析 Excel → 内存计算 → 页面展示 → 截图/导出
```

### 项目结构

```
liucun/
├── src/
│   ├── components/              # 公共组件
│   │   ├── TopNavBar.vue        # 顶部导航栏（3个Tab切换）
│   │   ├── FileUploader.vue     # 文件上传组件（单文件 + 文件夹）
│   │   ├── FlipperNumber.vue    # 数字翻牌器组件
│   │   ├── StatusTag.vue        # 状态标签组件（达成/高危/兜底）
│   │   └── LogTerminal.vue      # 日志终端组件（黑底绿字）
│   ├── views/                   # 页面
│   │   ├── DataImport.vue       # 数据导入页
│   │   ├── CityOverview.vue     # 城市维度留存风控总览
│   │   └── RiderDetails.vue     # 站点骑手数据明细
│   ├── stores/                  # Pinia 状态管理
│   │   ├── useDataStore.ts      # 数据存储（原始数据 + 计算结果）
│   │   └── useFilterStore.ts    # 筛选器状态
│   ├── services/                # 业务逻辑层
│   │   ├── fileParser.ts        # Excel 文件解析
│   │   ├── calculator.ts        # 核心计算引擎
│   │   └── aggregator.ts        # 维度聚合（站点→城市→区域）
│   ├── types/                   # TypeScript 类型定义
│   │   └── index.ts
│   ├── config/                  # 配置
│   │   └── regionCity.ts        # 27个城市-区域映射
│   ├── utils/                   # 工具函数
│   │   ├── date.ts              # 日期工具（含Excel序列号解析）
│   │   ├── screenshot.ts        # 截图工具（html2canvas）
│   │   └── export.ts            # 导出工具（xlsx）
│   ├── App.vue
│   ├── main.ts
│   └── style.css                # 设计系统 Token
├── doc/                         # 产品文档与开发文档
│   ├── 产品文档V2.md             # 完整业务规则
│   ├── 开发文档.md               # 技术实现指导
│   └── UI规范.md                # Ant Design 风格规范
├── stitch_/                     # UI 原型参考
│   ├── data_import_page/        # 数据导入页原型
│   ├── 1920x1080_1/             # 城市维度总览原型
│   ├── 1920x1080_2/             # 站点骑手明细原型
│   └── precision_analytics_pro/ # 设计系统规范
├── index.html
├── package.json
├── vite.config.ts
└── tsconfig.json
```

---

## 核心业务流程

### 1. 数据源（3 份输入）

| 数据 | 上传方式 | 核心字段 | 用途 |
|------|---------|---------|------|
| 分母名单表 | 单文件 .xlsx | 骑手ID、姓名、站点、城市、权重（1或2） | 定义考核范围，是计算主表 |
| 昨日在职表 | 单文件 .xlsx | 骑手ID | 判断骑手是否在职（约10MB，只读骑手列） |
| 薪动力达成明细 | 文件夹（多个 .xlsx） | 时间、骑手ID、骑手当日达成标准 | 计算每日有效天数（按月份前缀过滤文件名） |

### 2. 计算逻辑（10 个计算环节）

```
Step 1: 上传三份数据 → 校验完整性
Step 2: 以分母表为主表，打标"是否在职"
Step 3: 读取达成明细 → 按骑手ID聚合全月/月末有效天数
Step 4: 计算补贴天数、预计达成天数、容错天数、最小容错
Step 5: 判定分子（是否预估达成）
Step 6: 判定高危状态（仅在职骑手）
Step 7: 判定无法达成（仅离职骑手）
Step 8: 按站点 GROUP BY 聚合
Step 9: 按城市/区域层级汇总
Step 10: 输出到对应页面展示
```

### 3. 判定规则

| 判定 | 条件 |
|------|------|
| 分子达成 | 全月预计达成 >= 全月要求 AND（昨日<月末开始 或 月末预计 >= 月末要求） |
| 高危 | 在职 + 最小容错 < 3 |
| 超级高危 | 在职 + 最小容错 = 0 |
| 无法达成 | 离职 + 分子判定为否 |

### 4. 兜底得分机制

| 档位 | 条件 | 系数 |
|------|------|------|
| 1档 | 留存率 = 100% | 0.5 |
| 2档 | 留存率 >= 97% 或 差 <= 2人 | 0.375 |
| 3档 | 留存率 >= 95% 或 差 <= 3人 | 0.25 |
| 不满足 | 以上均不满足 | 进入强排逻辑 |

---

## 页面说明

### 数据导入页（Page 1）

- 三列并排上传卡片：分母名单 / 昨日骑手 / 薪动力达成明细
- 计算参数配置区：月末日期、全月要求天数、月末要求天数
- 开始计算按钮 + 文件校验（缺失边框变红）
- 黑底绿字日志终端，自动滚动，格式：`[时间] [状态] 消息`
- 计算完成后自动跳转到城市维度页

### 城市维度留存风控总览（Page 2）

- 区域/城市联动筛选器
- 6 个 KPI 翻牌器：城市名称、分母数、已离职、预计达标分子数、预计有效留存率、高危骑手
- 站点风控明细表格（8 列）：
  - 高危骑手 > 0 → 标红加粗
  - 2档容错余量 < 0 → 标红 + 向下红色箭头
- 整页网页截图保存按钮（与截图区域隔离）

### 站点骑手数据明细（Page 3）

- 5 个筛选器：区域→城市→站点三级联动 + 是否在职 + 是否高危
- 默认筛选高危骑手（运营优先关注重点人群）
- 高密度明细表格（12 列，含权重列）：
  - 最小容错 < 3 → 字体标橙/标红
  - 预计达成结果 → Tag 标签
  - 是否高危 → Tag 标签
- 导出数据按钮（xlsx）

---

## 城市-区域对照表（27 个城市）

| 区域 | 城市 |
|------|------|
| 加盟川北区域 | 成都 |
| 加盟川南区域 | 重庆 |
| 加盟福建区域 | 福州 |
| 加盟广州区域 | 广州 |
| 加盟深圳区域 | 深圳 |
| 加盟河南区域 | 安阳、开封、洛阳、平顶山、商丘、许昌、郑州 |
| 加盟湖北区域 | 十堰、武汉、孝感、宜昌 |
| 加盟辽宁区域 | 大连、盘锦、沈阳 |
| 加盟上海区域 | 上海 |
| 加盟粤西区域 | 茂名、湛江 |
| 加盟浙北区域 | 杭州、嘉兴、绍兴 |
| 加盟中西区域 | 宝鸡、汉中、西安 |

---

## 设计规范

### 色彩体系

| 角色 | 色值 | 用途 |
|------|------|------|
| 主色 Primary | `#001b66` | 主标题、强调文字 |
| 背景色 Surface | `#f7f9fc` | 页面背景 |
| 卡片背景 | `#ffffff` | 容器背景 |
| 导航栏 | `#0f172a` (slate-900) | 固定顶部导航 |
| 错误/高危 | `#ba1a1a` | 高危、负数、危险状态 |
| 成功 | `#389e0d` | 达成、安全指标 |

### 字体体系

| 场景 | 字体 |
|------|------|
| UI 文本 | Inter（系统无衬线字体栈） |
| 数字/数据 | Roboto Mono（等宽字体） |
| 页面标题 | 24px / 600w |
| 区块标题 | 20px / 600w |
| 正文 | 14px / 400w |
| 辅助文本 | 12px / 400w |

### 布局规范

- 导航栏高度：56px（固定顶部）
- 内容最大宽度：1440px（居中）
- 间距基准：4px 栅格系统
- 圆角：4px（标准）、6px（卡片）
- 页面边距：24px

---

## TypeScript 核心类型

```typescript
/** 分母名单表行 */
interface DenominatorRow {
  riderId: string       // 骑手ID
  riderName: string     // 姓名
  station: string       // 站点
  city: string          // 城市
  weight: number        // 权重 (1 | 2)
}

/** 单骑手明细（计算结果） */
interface RiderDetail {
  riderId: string
  riderName: string
  station: string
  city: string
  region: string
  weight: number
  isActive: boolean            // 是否在职
  fullMonthValidDays: number   // 全月有效天数
  endMonthValidDays: number    // 月末有效天数
  subsidyDays: number          // 补贴天数
  fullMonthEstimate: number    // 全月预计达成天数
  endMonthEstimate: number     // 月末预计达成天数
  fullMonthFault: number       // 全月容错
  endMonthFault: number        // 月末容错
  minFault: number             // 最小容错
  isNumerator: boolean         // 是否分子
  riskStatus: RiskStatus       // 高危状态
  isUnachievable: boolean      // 是否无法达成
  yesterdayResult: string      // 昨日达成结果
}

/** 站点聚合结果 */
interface StationAgg {
  station: string
  denominatorCount: number
  denominatorWeighted: number
  numeratorWeighted: number
  retentionRate: number
  departedCount: number
  expectedMetCount: number
  highRiskCount: number
  safetyLevel: string           // 兜底级别
  safetyFactor: number | null   // 兜底系数
  tier2Margin: number           // 2档容错余量
}

/** 城市聚合结果 */
interface CityAgg {
  city: string
  region: string
  denominatorCount: number
  departedCount: number
  expectedMetCount: number
  retentionRate: number
  highRiskCount: number
  stations: StationAgg[]
}
```

---

## 部署

构建产物为纯静态文件，部署方式：

| 方式 | 操作 |
|------|------|
| 本地使用 | `npm run build` → 浏览器打开 `dist/index.html` |
| 内网部署 | 将 `dist/` 放到 Nginx / 任意 HTTP 服务器 |
| GitHub Pages | 推送 `dist/` 到 gh-pages 分支 |

---

## License

MIT
