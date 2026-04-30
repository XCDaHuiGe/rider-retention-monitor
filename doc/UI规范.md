# 前端 UI 规范 — Ant Design 风格方案

> 基于 Ant Design 5.x 设计体系，面向 B2B 数据监控类应用定制。
> 后续所有前端项目统一遵循本规范，确保风格一致。

---

## 1. 设计原则

| 原则 | 说明 |
|------|------|
| **克制** | 去除多余装饰，让数据说话 |
| **高效** | 信息密度优先，减少操作步骤 |
| **清晰** | 层级分明，关键信息一目了然 |
| **专业** | 严肃的商务风格，不花哨 |

目标用户：企业内部管理岗，长时间盯盘，需要快速扫描数据、识别异常。

---

## 2. 技术栈约定

| 类别 | 选型 | 版本 |
|------|------|------|
| UI 组件库 | Ant Design Vue | 4.x |
| 框架 | Vue 3 + Composition API | 3.x |
| 样式方案 | Less + Ant Design Token | — |
| 图标 | @ant-design/icons-vue | 与 Ant Design 配套 |
| 数字字体 | Roboto Mono（等宽） | — |
| 正文字体 | 系统默认无衬线字体栈 | 见 3.2 |

### Ant Design 主题配置

```typescript
// src/theme/index.ts
import type { ThemeConfig } from 'ant-design-vue'

const theme: ThemeConfig = {
  token: {
    // 品牌色
    colorPrimary: '#1677ff',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#ff4d4f',
    colorInfo: '#1677ff',

    // 文本色
    colorText: '#1f1f1f',
    colorTextSecondary: '#8c8c8c',
    colorTextTertiary: '#bfbfbf',
    colorTextQuaternary: '#d9d9d9',

    // 背景色
    colorBgLayout: '#f5f5f5',
    colorBgContainer: '#ffffff',
    colorBgElevated: '#ffffff',

    // 边框
    colorBorder: '#d9d9d9',
    colorBorderSecondary: '#f0f0f0',

    // 圆角
    borderRadius: 6,
    borderRadiusLG: 8,
    borderRadiusSM: 4,

    // 字体
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji'",
    fontSize: 14,
    fontSizeHeading1: 24,
    fontSizeHeading2: 20,
    fontSizeHeading3: 16,
    fontSizeSM: 12,

    // 间距
    marginLG: 24,
    marginMD: 16,
    marginSM: 12,
    marginXS: 8,
    paddingLG: 24,
    paddingMD: 16,
    paddingSM: 12,
    paddingXS: 8,

    // 控件高度
    controlHeight: 32,
    controlHeightLG: 40,
    controlHeightSM: 24,
  },
}

export default theme
```

### 暗色导航栏配置

顶部导航使用 Ant Design 的 Layout.Header，手动覆盖为深色：

```less
// 导航栏样式
.app-navbar {
  background: #001529;
  height: 56px;
  line-height: 56px;
  padding: 0 24px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}
```

---

## 3. 色彩体系

### 3.1 功能色

遵循 Ant Design 语义色，不做大幅修改：

| 色彩角色 | 色值 | 用途 |
|----------|------|------|
| Primary | `#1677ff` | 主按钮、链接、选中态、焦点边框 |
| Success | `#52c41a` | 达成、安全、正向指标 |
| Warning | `#faad14` | 预警、需关注 |
| Error | `#ff4d4f` | 高危、负数、未达成、危险状态 |
| Info | `#1677ff` | 提示信息 |

### 3.2 中性色

| 层级 | 色值 | 用途 |
|------|------|------|
| Text Primary | `#1f1f1f` | 主文本、标题 |
| Text Secondary | `#8c8c8c` | 次要文本、说明文字 |
| Text Tertiary | `#bfbfbf` | 占位符、禁用文本 |
| Text Quaternary | `#d9d9d9` | 禁用态边框 |
| Border | `#d9d9d9` | 输入框、卡片边框 |
| Border Secondary | `#f0f0f0` | 表格内部分割线 |
| Bg Layout | `#f5f5f5` | 页面背景 |
| Bg Container | `#ffffff` | 卡片、容器背景 |
| Bg Elevated | `#ffffff` | 弹出层、下拉菜单背景 |

### 3.3 数据语义色（扩展）

在 Ant Design 基础色之上，为数据监控场景定义扩展色：

| 状态 | 背景色 | 文本色 | 用途 |
|------|--------|--------|------|
| 达成/安全 | `#f6ffed` | `#389e0d` | 预计达成、留存率正常 |
| 预警 | `#fffbe6` | `#d48806` | 最小容错<3、需关注 |
| 高危/危险 | `#fff2f0` | `#cf1322` | 超级高危、负数容错、跌破阈值 |
| 信息 | `#e6f4ff` | `#0958d9` | 一般信息标注 |

---

## 4. 字体体系

### 4.1 双字体策略

| 场景 | 字体 | 说明 |
|------|------|------|
| UI 文本 | 系统默认字体栈 | 标签、按钮、正文、标题 |
| 数字/数据 | `Roboto Mono` | 表格数值、KPI、指标数字、时间戳 |

### 4.2 字号规范

| 用途 | 字号 | 行高 | 字重 | 字体 |
|------|------|------|------|------|
| 页面标题 (H1) | 24px | 32px | 600 | 系统字体 |
| 区块标题 (H2) | 20px | 28px | 600 | 系统字体 |
| 小标题 (H3) | 16px | 24px | 600 | 系统字体 |
| 正文 | 14px | 22px | 400 | 系统字体 |
| 辅助文本 | 12px | 20px | 400 | 系统字体 |
| 标签/表头 | 12px | 16px | 500 | 系统字体 |
| 数据大号 | 18px | 24px | 600 | Roboto Mono |
| 数据中号 | 14px | 20px | 500 | Roboto Mono |

### 4.3 等宽字体引入

```html
<!-- index.html -->
<link href="https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@400;500;600&display=swap" rel="stylesheet">
```

```less
// 数字等宽样式类
.font-data {
  font-family: 'Roboto Mono', monospace;
  letter-spacing: -0.02em;
}
```

---

## 5. 间距体系

基于 **4px 基准栅格**：

| Token | 值 | 用途 |
|-------|-----|------|
| `marginXS` | 8px | 紧凑间距（图标与文字、行内元素） |
| `marginSM` | 12px | 表单项间距 |
| `marginMD` | 16px | 卡片内区块间距、表格列间距 |
| `marginLG` | 24px | 页面边距、卡片内边距 |
| `paddingXS` | 8px | 按钮内边距（小）、标签内边距 |
| `paddingSM` | 12px | 按钮内边距（中） |
| `paddingMD` | 16px | 卡片内容区内边距 |
| `paddingLG` | 24px | 页面级内边距 |

### 页面布局间距

```
┌──────────────────────────────────────────────────┐
│  导航栏 56px                                      │
├──────────────────────────────────────────────────┤
│  ↕ marginLG: 24px                                │
│  ┌────────────────────────────────────────────┐  │
│  │  页面标题区                                 │  │
│  │  ↕ marginLG: 16px (标题与内容间距)         │  │
│  │  ┌──────────────────────────────────────┐  │  │
│  │  │  筛选器卡片  paddingLG: 24px         │  │  │
│  │  └──────────────────────────────────────┘  │  │
│  │  ↕ marginMD: 16px                         │  │
│  │  ┌──────────────────────────────────────┐  │  │
│  │  │  数据表格卡片  paddingLG: 24px       │  │  │
│  │  └──────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────┘  │
│  ↕ marginLG: 24px                                │
└──────────────────────────────────────────────────┘
```

---

## 6. 布局体系

### 6.1 页面容器

```vue
<!-- 标准页面布局 -->
<a-layout class="app-layout">
  <!-- 固定顶部导航 -->
  <a-layout-header class="app-navbar">
    <!-- 导航内容 -->
  </a-layout-header>

  <!-- 内容区域 -->
  <a-layout-content class="app-content">
    <!-- 页面内容 -->
  </a-layout-content>
</a-layout>
```

```less
.app-layout {
  min-height: 100vh;
  background: #f5f5f5;
}

.app-content {
  margin-top: 56px;        // 导航栏高度
  padding: 24px;           // 页面边距
  max-width: 1440px;       // 最大宽度
  margin-left: auto;
  margin-right: auto;
}
```

### 6.2 内容区域划分

```
┌─────────────────────────────────────┐
│  页面标题 + 右侧操作按钮            │  ← 页面头部
├─────────────────────────────────────┤
│  筛选条件区（可折叠卡片）            │  ← 筛选区
├─────────────────────────────────────┤
│  KPI 指标卡片（横向排列）            │  ← 概览区
├─────────────────────────────────────┤
│  数据表格（主内容区）                │  ← 数据区
└─────────────────────────────────────┘
```

使用 Ant Design 的 `a-row` + `a-col` 进行栅格布局：

```vue
<!-- KPI 卡片行：5列等分 -->
<a-row :gutter="16">
  <a-col :span="4" v-for="kpi in kpiList" :key="kpi.label">
    <a-card>
      <Statistic :title="kpi.label" :value="kpi.value" />
    </a-card>
  </a-col>
</a-row>
```

### 6.3 栅格系统

- 内容区使用 24 栅格
- KPI 卡片区：根据卡片数量灵活分配（5 个用 `:span="4"`，4 个用 `:span="6"`）
- 筛选器行：表单项用 `a-col :span="6"` 或 `:span="8"`
- 表格区：占满整行 `:span="24"`

---

## 7. 组件规范

### 7.1 导航栏

```vue
<a-layout-header class="app-navbar">
  <div class="navbar-inner">
    <span class="navbar-logo">系统名称</span>
    <a-menu
      mode="horizontal"
      theme="dark"
      :selectedKeys="selectedKeys"
      @click="handleNav"
    >
      <a-menu-item key="import">数据导入</a-menu-item>
      <a-menu-item key="city">城市维度</a-menu-item>
      <a-menu-item key="rider">站点骑手</a-menu-item>
    </a-menu>
    <div class="navbar-actions">
      <a-button type="text" icon={<CameraOutlined />} />
      <a-button type="text" icon={<DownloadOutlined />} />
    </div>
  </div>
</a-layout-header>
```

```less
.app-navbar {
  background: #001529;
  height: 56px;
  line-height: 56px;
  padding: 0 24px;
  display: flex;
  align-items: center;

  .navbar-inner {
    max-width: 1440px;
    width: 100%;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .navbar-logo {
    color: #fff;
    font-size: 18px;
    font-weight: 600;
    margin-right: 48px;
  }

  .navbar-actions {
    display: flex;
    gap: 4px;

    .ant-btn {
      color: rgba(255, 255, 255, 0.65);
      &:hover { color: #fff; }
    }
  }
}
```

### 7.2 卡片

使用 Ant Design `a-card`，统一配置：

```vue
<a-card
  title="站点风控明细数据"
  :bordered="true"
  :hoverable="false"
  size="default"
>
  <template #extra>
    <a-space>
      <a-button size="small">筛选</a-button>
    </a-space>
  </template>
  <!-- 内容 -->
</a-card>
```

样式约定：
- 背景色：`#ffffff`（由 Ant Design Token 控制）
- 边框：`1px solid #f0f0f0`
- 圆角：`6px`
- 内边距：由 Ant Design Card 组件控制
- 阴影：不使用额外阴影，依赖边框区分层级

### 7.3 按钮

遵循 Ant Design 按钮体系：

| 类型 | 用途 | 示例 |
|------|------|------|
| `type="primary"` | 主操作 | 开始计算、查询结果 |
| `type="default"` | 次要操作 | 重置、筛选 |
| `type="text"` | 轻量操作 | 导航栏图标按钮 |
| `type="link"` | 链接式操作 | 表格内跳转 |
| `danger` | 危险操作 | 删除、清空 |

```vue
<!-- 主按钮 -->
<a-button type="primary" size="large" block>
  开始执行计算任务
</a-button>

<!-- 次要按钮 -->
<a-button>重置</a-button>

<!-- 带图标 -->
<a-button type="primary">
  <template #icon><SearchOutlined /></template>
  查询结果
</a-button>
```

### 7.4 表单/筛选器

```vue
<a-form layout="inline" :model="filters">
  <a-form-item label="区域">
    <a-select
      v-model:value="filters.region"
      placeholder="请选择区域"
      allowClear
      style="width: 200px"
    >
      <a-select-option v-for="r in regions" :key="r">{{ r }}</a-select-option>
    </a-select>
  </a-form-item>

  <a-form-item label="城市">
    <a-select
      v-model:value="filters.city"
      placeholder="请选择城市"
      allowClear
      style="width: 200px"
    >
      <a-select-option v-for="c in cities" :key="c">{{ c }}</a-select-option>
    </a-select>
  </a-form-item>

  <a-form-item>
    <a-space>
      <a-button type="primary">查询</a-button>
      <a-button>重置</a-button>
    </a-space>
  </a-form-item>
</a-form>
```

筛选器布局约定：
- 筛选区使用 `a-card` 包裹
- 表单项使用 `a-form layout="inline"`
- 下拉框统一宽度 `200px` 或 `240px`
- 联动选择器：父级变化时子级清空并重新加载选项

### 7.5 数据表格

数据密集型场景使用 Ant Design `a-table`：

```vue
<a-table
  :columns="columns"
  :dataSource="data"
  :pagination="pagination"
  :scroll="{ x: 1200 }"
  size="middle"
  bordered
  :rowClassName="rowClassName"
>
  <!-- 数字列：右对齐 + 等宽字体 -->
  <template #bodyCell="{ column, record }">
    <template v-if="column.dataIndex === 'retentionRate'">
      <span class="font-data">{{ formatPercent(record.retentionRate) }}</span>
    </template>

    <!-- 高危骑手列：>0 标红 -->
    <template v-if="column.dataIndex === 'highRiskCount'">
      <span :class="record.highRiskCount > 0 ? 'text-error font-data' : 'font-data'">
        {{ record.highRiskCount }}
      </span>
    </template>

    <!-- 2档容错余量：负数标红 -->
    <template v-if="column.dataIndex === 'tier2Margin'">
      <span :class="record.tier2Margin < 0 ? 'text-error font-data' : 'font-data'">
        <template v-if="record.tier2Margin < 0">
          <ArrowDownOutlined style="color: #ff4d4f" />
        </template>
        {{ record.tier2Margin }}
      </span>
    </template>

    <!-- 状态标签列 -->
    <template v-if="column.dataIndex === 'isNumerator'">
      <a-tag :color="record.isNumerator ? 'success' : 'default'">
        {{ record.isNumerator ? '是' : '否' }}
      </a-tag>
    </template>

    <template v-if="column.dataIndex === 'riskStatus'">
      <a-tag v-if="record.riskStatus !== 'normal'" color="error">高危</a-tag>
      <a-tag v-else>正常</a-tag>
    </template>
  </template>
</a-table>
```

表格样式约定：

| 项目 | 规范 |
|------|------|
| 表头背景 | `#fafafa`（Ant Design 默认） |
| 表头字号 | 12px, font-weight: 500 |
| 行高 | `size="middle"` (默认 48px) 或 `size="small"` (36px) |
| 斑马纹 | 使用 `rowClassName` 交替添加 `background: #fafafa` |
| 数字列 | 右对齐 + Roboto Mono 等宽字体 |
| 文本列 | 左对齐 |
| 状态列 | 居中对齐 + Tag 标签 |
| 横向滚动 | 设置 `scroll.x`，首列冻结 |
| 分页 | 默认每页 20 条，可选 50/100 |

### 7.6 统计数值 (Statistic)

KPI 翻牌器使用 Ant Design `a-statistic`：

```vue
<a-card>
  <a-statistic
    title="预计有效留存率"
    :value="85.51"
    :precision="2"
    suffix="%"
    :valueStyle="{ fontFamily: 'Roboto Mono', fontSize: '28px', fontWeight: 600 }"
  />
</a-card>
```

KPI 卡片行排列：
- 5 个指标：每个 `a-col :span="4"`，留 4 格余量做右侧对齐
- 或使用 Flex 布局等分

### 7.7 状态标签 (Tag)

| 状态 | Ant Design Tag | 色值 | 用途 |
|------|---------------|------|------|
| 达成/是 | `<a-tag color="success">` | 绿色 | 预计达成、在职 |
| 未达成/否 | `<a-tag>` | 默认灰 | 预计未达成 |
| 高危 | `<a-tag color="error">` | 红色 | 高危骑手 |
| 超级高危 | `<a-tag color="error">` | 红色加粗 | 最小容错=0 |
| 无法达成 | `<a-tag color="warning">` | 橙色 | 离职且不达标 |
| 兜底档位 | `<a-tag>` | 默认灰 | L1/L2/L3 |
| 进入强排 | `<a-tag color="error">` | 红色 | 不满足兜底 |

### 7.8 文件上传

```vue
<a-upload-dragger
  name="file"
  :multiple="false"
  :beforeUpload="handleFile"
  :showUploadList="false"
  accept=".xlsx,.xls"
>
  <p class="ant-upload-drag-icon">
    <InboxOutlined />
  </p>
  <p class="ant-upload-text">点击或拖拽文件至此</p>
  <p class="ant-upload-hint">支持 .xlsx 格式</p>
</a-upload-dragger>
```

文件夹上传需要使用原生 input + `webkitdirectory`：

```vue
<div class="folder-upload" @click="triggerFolderInput" @dragover.prevent @drop="handleDrop">
  <input ref="folderInput" type="file" webkitdirectory multiple style="display:none" @change="handleFolder" />
  <CloudUploadOutlined style="font-size: 48px; color: #d9d9d9" />
  <p>点击选择文件夹</p>
  <p style="color: #8c8c8c; font-size: 12px">支持包含多个 .xlsx 文件的文件夹</p>
</div>
```

### 7.9 日志终端

自定义组件，不使用 Ant Design 组件：

```vue
<div class="log-terminal">
  <div class="terminal-header">
    <span class="terminal-dots">
      <i /><i /><i />
    </span>
    <span>Process Terminal</span>
  </div>
  <div class="terminal-body" ref="terminalBody">
    <p v-for="(log, i) in logs" :key="i" :class="logLevelClass(log)">
      {{ log }}
    </p>
  </div>
</div>
```

```less
.log-terminal {
  background: #141414;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #303030;

  .terminal-header {
    background: #1f1f1f;
    padding: 8px 16px;
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 12px;
    color: #8c8c8c;

    .terminal-dots {
      display: flex; gap: 6px;
      i { width: 10px; height: 10px; border-radius: 50%; display: block; }
      i:nth-child(1) { background: #ff4d4f; }
      i:nth-child(2) { background: #faad14; }
      i:nth-child(3) { background: #52c41a; }
    }
  }

  .terminal-body {
    height: 240px;
    overflow-y: auto;
    padding: 16px;
    font-family: 'Roboto Mono', monospace;
    font-size: 12px;
    line-height: 1.8;

    .log-info    { color: #1677ff; }
    .log-success { color: #52c41a; }
    .log-warning { color: #faad14; }
    .log-error   { color: #ff4d4f; }
  }
}
```

---

## 8. 交互规范

### 8.1 加载状态

- 按钮加载：使用 Ant Design `<a-button :loading="true">`
- 表格加载：使用 `<a-spin>` 包裹或 `<a-table :loading="true">`
- 全页加载：`<a-spin size="large">` 居中覆盖

### 8.2 空状态

```vue
<a-empty description="暂无数据" />
```

表格无数据时使用 Ant Design 的 `locale.emptyText` 配置。

### 8.3 表单校验

```vue
<a-form :model="form" :rules="rules">
  <a-form-item label="月末日期" name="monthEndDate">
    <a-date-picker v-model:value="form.monthEndDate" />
  </a-form-item>
</a-form>
```

校验反馈：
- 失焦校验（默认）
- 错误信息显示在表单项下方
- 对应上传卡片边框变红（通过 `:class` 绑定错误状态）

### 8.4 反馈提示

| 场景 | 方法 |
|------|------|
| 操作成功 | `message.success('计算完成')` |
| 操作失败 | `message.error('请上传分母名单表')` |
| 警告提示 | `message.warning('数据格式异常')` |
| 确认操作 | `Modal.confirm({ ... })` |
| 通知提醒 | `notification.info({ ... })` |

### 8.5 悬停态

- 表格行悬停：Ant Design 默认提供 `hover` 背景变化
- 按钮悬停：Ant Design 默认处理
- 卡片不需要额外 hover 效果（非可点击卡片）

---

## 9. 图标规范

使用 `@ant-design/icons-vue`，保持风格统一：

| 场景 | 图标 |
|------|------|
| 导航-数据导入 | `<ImportOutlined />` |
| 导航-城市维度 | `<FundOutlined />` |
| 导航-骑手明细 | `<TeamOutlined />` |
| 截图 | `<CameraOutlined />` |
| 导出 | `<DownloadOutlined />` |
| 上传文件 | `<UploadOutlined />` / `<InboxOutlined />` |
| 上传文件夹 | `<CloudUploadOutlined />` |
| 设置/参数 | `<SettingOutlined />` |
| 信息提示 | `<InfoCircleOutlined />` |
| 警告 | `<WarningOutlined />` |
| 成功 | `<CheckCircleOutlined />` |
| 筛选 | `<FilterOutlined />` |
| 搜索 | `<SearchOutlined />` |
| 刷新 | `<ReloadOutlined />` |
| 下载 | `<DownloadOutlined />` |
| 箭头向下(负数) | `<ArrowDownOutlined />` |

---

## 10. 响应式约定

本系统主要面向 **PC 桌面端**（1920x1080 为主），不做移动端适配。

| 断点 | 宽度 | 布局 |
|------|------|------|
| 大屏 | >= 1440px | 内容区最大宽度 1440px，居中 |
| 中屏 | 1200px ~ 1439px | 内容区自适应宽度 |
| 小屏 | < 1200px | 不考虑，提示使用更大屏幕 |

---

## 11. 代码风格约定

### 组件结构

```vue
<script setup lang="ts">
// 1. 导入
import { ref, computed } from 'vue'
import { useDataStore } from '@/stores/useDataStore'

// 2. Store
const store = useDataStore()

// 3. 响应式数据
const selectedRegion = ref('')

// 4. 计算属性
const filteredData = computed(() => { ... })

// 5. 方法
function handleSearch() { ... }
</script>

<template>
  <!-- 使用 Ant Design 组件 -->
</template>

<style scoped lang="less">
/* 自定义样式（尽量少写，优先用 Ant Design Token） */
</style>
```

### 命名约定

| 类别 | 规范 | 示例 |
|------|------|------|
| 组件文件 | PascalCase | `CityOverview.vue` |
| 组合式函数 | `use` 前缀 | `useDataStore.ts` |
| CSS 类名 | kebab-case | `.log-terminal` |
| 常量 | UPPER_SNAKE | `EXCLUDED_STANDARDS` |
| 类型 | PascalCase | `RiderDetail`, `StationAgg` |

---

## 12. 组件选型速查表

| 需求 | Ant Design 组件 |
|------|----------------|
| 页面布局 | `Layout` (Header + Content) |
| 导航菜单 | `Menu` (mode="horizontal") |
| 卡片容器 | `Card` |
| 表单 | `Form`, `Input`, `Select`, `DatePicker`, `InputNumber` |
| 按钮 | `Button` |
| 数据表格 | `Table` |
| 分页 | `Table` 内置 pagination |
| 标签 | `Tag` |
| 统计数值 | `Statistic` |
| 空状态 | `Empty` |
| 加载 | `Spin` |
| 消息提示 | `message` |
| 通知 | `notification` |
| 确认弹窗 | `Modal.confirm` |
| 文件上传 | `Upload` (或原生 input + webkitdirectory) |
| 栅格布局 | `Row` + `Col` |
| 分隔线 | `Divider` |
| 标签页 | `Tabs` |
| 面包屑 | `Breadcrumb` |
| 进度条 | `Progress` |
| 气泡提示 | `Tooltip` |
| 弹出确认 | `Popconfirm` |
