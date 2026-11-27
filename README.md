# @uilo/kit-script

English | [简体中文](https://github.com/UiloOrg/kit-script/blob/main/README.zh-CN.md)

Inject external scripts at runtime: deduplicates by URL, supports timeouts, `data-*` attributes and SRI.

- Documentation: [uilo.dev/components/kit-script](https://uilo.dev/components/kit-script)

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
