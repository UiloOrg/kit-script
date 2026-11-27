# @uilo/kit-script

[English](https://github.com/UiloOrg/kit-script/blob/main/README.md) | 简体中文

动态注入外部脚本：按地址去重、可设超时、支持 `data-*` 属性与 SRI。

- 文档：[uilo.dev/zh-CN/components/kit-script](https://uilo.dev/zh-CN/components/kit-script)

## 安装

```bash
pnpm add @uilo/kit-script
```

## 使用

```ts
import { loadScript } from '@uilo/kit-script';

await loadScript('https://cdn.example.com/sdk.js', {
  timeout: 15000,
  attributes: { 'data-purpose': 'sdk' },
});
```

- 同一地址并发调用复用同一个 Promise；成功后继续复用缓存。
- 失败或超时后清空缓存，可重新加载；超时会移除脚本节点。
- 拒绝 `on*` 事件处理属性，避免注入脚本属性带来执行风险。
- 仅负责注入，不判断业务是否已初始化。
