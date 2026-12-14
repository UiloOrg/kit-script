<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/uilo-kit-lockup-dark.svg" />
    <img src="./assets/uilo-kit-lockup.svg" alt="Uilo Kit" width="168" />
  </picture>
</p>

# 脚本加载 @uilo/kit-script

[English](https://github.com/UiloOrg/kit-script/blob/main/README.md) | 简体中文

> 自动生成，请修改包内 `content/zh-CN.md` 后运行 `pnpm docs:gen`。

动态注入外部脚本：按地址去重、可设超时、支持 `data-*` 属性与 SRI。

- 分类：函数
- 起始版本：0.1.3
- 仓库：[UiloOrg/kit-script](https://github.com/UiloOrg/kit-script)
- 文档：[uiloorg.github.io/kit/zh-CN/components/kit-script](https://uiloorg.github.io/kit/zh-CN/components/kit-script)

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

## API

### 函数

#### `loadScript`

```ts
loadScript(src: string, options?: LoadScriptOptions): Promise<void>
```

注入外部脚本；同一地址并发调用复用同一个 Promise。

| 参数       | 类型                | 默认值 | 说明             |
| ---------- | ------------------- | ------ | ---------------- |
| `src`      | `string`            | —      | 脚本地址。       |
| `options?` | `LoadScriptOptions` | `{}`   | 超时与属性选项。 |

**返回值**：`Promise<void>`

#### `clearScriptCache`

```ts
clearScriptCache(): void
```

清空已加载脚本的去重缓存。

**返回值**：`void`

### 类型定义

#### `LoadScriptOptions`

脚本注入选项。

| 字段           | 类型                               | 默认值 | 说明                         |
| -------------- | ---------------------------------- | ------ | ---------------------------- |
| `timeout?`     | `number`                           | `—`    | 超时毫秒数；`0` 表示不限制。 |
| `attributes?`  | `Record<string, string>`           | `—`    | 额外的 `data-*` 属性。       |
| `type?`        | `string`                           | `—`    | script 的 `type` 属性。      |
| `crossOrigin?` | `'anonymous' \| 'use-credentials'` | `—`    | CORS 模式。                  |
| `integrity?`   | `string`                           | `—`    | 子资源完整性哈希。           |
