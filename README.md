# RootData · Frontier Demo

本期 Frontier 资料词条 demo，对应《RootData 快速落地摘要》。

## 4 个前台页面

- **Frontier 列表** (`/`) — 词条列表，支持搜索 / 类型筛选
- **词条详情** (`/entries/:slug`) — 结构化资料 / 来源 / 版本 / 链上血缘
- **Submit Update** (`/entries/:slug/submit`) — 提交修订 + 实时机器校验
- **我的提交** (`/my-submissions`) — 查看自己的提交状态与校验明细

## 机器校验流程

提交后自动跑 5 项检查：
- 必填 / 格式 / 重复 / 风险冲突 / 链上一手证据

输出三态：
- **Accepted** → 直接发布新版本，触发 Codatta Lineage 锚定
- **Rejected** → 驳回（带理由）
- **Needs Review** → 进入内部异常处理队列（人工兜底）

## 本地运行

```bash
npm install
npm run dev
```

打开 http://localhost:5176

## 技术栈

React 18 + Vite 5 + TypeScript + react-router-dom 6
