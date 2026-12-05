# dsh-edge-office

为 DeepSeek Harness（DSH）打造的可编辑 Univer 侧边栏，作为独立项目从 `0.0.0` 起步，采用按任务细分的版本发布节奏。

> 状态：**脚手架阶段**（v0.0.0）。可编辑侧边栏能力仍在规划中，尚未实现。发布路线见规划工作区的 tasks.md。

## 为什么另起项目

上游 [`dsh-univer-office`](https://github.com/dream-num/dsh-univer-office) 能在 DSH 右侧栏渲染 `.univer` 文档，但当存在等待审阅的 worktree 时，该侧边栏按设计是只读的。本项目重建这一展示面，以独立包的形式从 `0.0.0` 开启自己的版本线。

## 兼容性

目标宿主：DSH `0.2.0-rc.1` – `0.2.3-alpha.4`。详见 `COMPATIBILITY.md`（后续版本加入）。

## 许可

Apache-2.0
