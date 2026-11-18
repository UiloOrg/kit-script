/** 脚本注入选项。 */
export interface LoadScriptOptions {
  /** 超时毫秒数；`0` 表示不限制。 */
  timeout?: number;
  /** 额外的 `data-*` 属性。 */
  attributes?: Record<string, string>;
  /** script 的 `type` 属性。 */
  type?: string;
  /** CORS 模式。 */
  crossOrigin?: 'anonymous' | 'use-credentials';
  /** 子资源完整性哈希。 */
  integrity?: string;
}

const pending = new Map<string, Promise<void>>();

/**
 * 注入外部脚本；同一地址并发调用复用同一个 Promise。
 * @param src 脚本地址。
 * @param options 超时与属性选项。
 */
export const loadScript = (src: string, options: LoadScriptOptions = {}): Promise<void> => {
  if (!src) return Promise.reject(new Error('Script source is required'));
  const cached = pending.get(src);
  if (cached) return cached;
  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    let timer: ReturnType<typeof setTimeout> | undefined;
    const cleanup = (): void => {
      script.onload = null;
      script.onerror = null;
      if (timer) clearTimeout(timer);
    };
    script.src = src;
    script.async = true;
    if (options.type) script.type = options.type;
    if (options.crossOrigin) script.crossOrigin = options.crossOrigin;
    if (options.integrity) script.integrity = options.integrity;
    for (const [name, value] of Object.entries(options.attributes ?? {})) {
      if (/^on/i.test(name)) throw new Error('Event handler attributes are not allowed');
      script.setAttribute(name, value);
    }
    script.onload = () => {
      cleanup();
      resolve();
    };
    script.onerror = () => {
      cleanup();
      reject(new Error(`Failed to load script: ${src}`));
    };
    if (options.timeout && options.timeout > 0) {
      timer = setTimeout(() => {
        cleanup();
        script.remove();
        reject(new Error('Script load timed out'));
      }, options.timeout);
    }
    document.head.appendChild(script);
  });
  pending.set(src, promise);
  void promise.catch(() => pending.delete(src));
  return promise;
};

/** 清空已加载脚本的去重缓存。 */
export const clearScriptCache = (): void => pending.clear();
