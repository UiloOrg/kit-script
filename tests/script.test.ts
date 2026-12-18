import { afterEach, describe, expect, it, vi } from 'vitest';

import { clearScriptCache, loadScript } from '../src';

const countScripts = (src: string): number =>
  document.querySelectorAll(`script[src="${src}"]`).length;

afterEach(() => {
  clearScriptCache();
  document.querySelectorAll('script[data-test]').forEach((element) => element.remove());
  delete (window as Window & { __uiloScriptLoaded?: boolean }).__uiloScriptLoaded;
});

describe('loadScript', () => {
  it('注入脚本并等待加载完成', async () => {
    const src = 'data:text/javascript,window.__uiloScriptLoaded=true';
    await loadScript(src);
    expect((window as Window & { __uiloScriptLoaded?: boolean }).__uiloScriptLoaded).toBe(true);
  });

  it('同一地址并发调用复用同一个 Promise', async () => {
    const src = 'data:text/javascript,void 0';
    const first = loadScript(src);
    const second = loadScript(src);
    expect(first).toBe(second);
    await first;
    expect(countScripts(src)).toBe(1);
  });

  it('超时后拒绝并移除脚本', async () => {
    const src = 'data:text/javascript,timeout-test';
    const original = document.createElement.bind(document);
    const script = original('div') as unknown as HTMLScriptElement;
    script.setAttribute('data-test', 'timeout');
    const createElement = vi.spyOn(document, 'createElement');
    createElement.mockImplementation(((tag: string) =>
      tag === 'script' ? script : original(tag)) as typeof document.createElement);
    try {
      await expect(loadScript(src, { timeout: 10 })).rejects.toThrow('Script load timed out');
      expect(document.querySelector('[data-test="timeout"]')).toBeNull();
    } finally {
      createElement.mockRestore();
    }
  });

  it('空地址直接拒绝', async () => {
    await expect(loadScript('')).rejects.toThrow('Script source is required');
  });

  it('拒绝事件处理属性', async () => {
    await expect(
      loadScript('data:text/javascript,void 0', { attributes: { onclick: 'alert(1)' } }),
    ).rejects.toThrow('Event handler attributes are not allowed');
  });

  it('写入允许的属性', async () => {
    const src = 'data:text/javascript,void 0';
    await loadScript(src, {
      type: 'text/javascript',
      attributes: { 'data-test': 'attrs', 'data-role': 'fixture' },
    });
    const script = document.querySelector<HTMLScriptElement>('script[data-test="attrs"]');
    expect(script?.getAttribute('data-role')).toBe('fixture');
    expect(script?.type).toBe('text/javascript');
  });

  it('加载失败时拒绝并清理处理器', async () => {
    const src = 'data:text/javascript,error-test';
    const original = document.createElement.bind(document);
    const script = original('div') as unknown as HTMLScriptElement;
    script.setAttribute('data-test', 'error');
    const createElement = vi.spyOn(document, 'createElement');
    createElement.mockImplementation(((tag: string) =>
      tag === 'script' ? script : original(tag)) as typeof document.createElement);
    try {
      const promise = loadScript(src);
      const assertion = expect(promise).rejects.toThrow(`Failed to load script: ${src}`);
      script.onerror?.(new Event('error'));
      await assertion;
      expect(script.onerror).toBeNull();
      expect(script.onload).toBeNull();
    } finally {
      script.remove();
      createElement.mockRestore();
    }
  });
});
