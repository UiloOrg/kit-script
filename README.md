<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/uilo-kit-lockup-dark.svg" />
    <img src="./assets/uilo-kit-lockup.svg" alt="Uilo Kit" width="168" />
  </picture>
</p>

# Script loader @uilo/kit-script

English | [简体中文](https://github.com/UiloOrg/kit-script/blob/main/README.zh-CN.md)

> Auto-generated. Edit `content/zh-CN.md` in this package, then run `pnpm docs:gen`.

Inject external scripts at runtime: deduplicates by URL, supports timeouts, `data-*` attributes and SRI.

- Category: Functions
- Since: 0.1.3
- Repository: [UiloOrg/kit-script](https://github.com/UiloOrg/kit-script)
- Documentation: [uiloorg.github.io/kit/components/kit-script](https://uiloorg.github.io/kit/components/kit-script)

## Install

```bash
pnpm add @uilo/kit-script
```

## Usage

```ts
import { loadScript } from '@uilo/kit-script';

await loadScript('https://cdn.example.com/sdk.js', {
  timeout: 15000,
  attributes: { 'data-purpose': 'sdk' },
});
```

- Concurrent calls for the same URL share one Promise; successful loads stay cached.
- Failures and timeouts clear the cache so a retry is possible; timeouts remove the script element.
- `on*` event handler attributes are rejected to avoid script-attribute execution risks.
- Only handles injection; business readiness checks belong to the caller.

## API

### Functions

#### `loadScript`

```ts
loadScript(src: string, options?: LoadScriptOptions): Promise<void>
```

| Parameter  | Type                | Default | Description |
| ---------- | ------------------- | ------- | ----------- |
| `src`      | `string`            | —       | —           |
| `options?` | `LoadScriptOptions` | `{}`    | —           |

**Returns**：`Promise<void>`

#### `clearScriptCache`

```ts
clearScriptCache(): void
```

**Returns**：`void`

### Type definitions

#### `LoadScriptOptions`

| Field          | Type                               | Default | Description |
| -------------- | ---------------------------------- | ------- | ----------- |
| `timeout?`     | `number`                           | `—`     | —           |
| `attributes?`  | `Record<string, string>`           | `—`     | —           |
| `type?`        | `string`                           | `—`     | —           |
| `crossOrigin?` | `'anonymous' \| 'use-credentials'` | `—`     | —           |
| `integrity?`   | `string`                           | `—`     | —           |
