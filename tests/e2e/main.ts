/* eslint-disable max-statements */
import '../../../../commons/tokens/src/styles/tokens.css';
import { clearScriptCache, loadScript } from '@uilo/kit-script';

type ScriptWindow = Window & { __uiloE2EScriptLoaded?: boolean };

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Missing #app');

root.innerHTML = `
  <section id="script-demo" class="demo">
    <h1>Script</h1>
    <p class="demo__hint">在真实浏览器中验证脚本加载、去重、缓存清理、属性与失败分支。</p>
    <button id="script-run" type="button">运行脚本场景</button>
    <pre id="script-log" class="demo__log">ready</pre>
  </section>
`;

const log = document.querySelector<HTMLPreElement>('#script-log');
const runButton = document.querySelector<HTMLButtonElement>('#script-run');
if (!log || !runButton) throw new Error('Missing script demo nodes');

const entries: string[] = [];
const record = (key: string, value: string): void => {
  entries.push(`${key}=${value}`);
  log.textContent = entries.join('\n');
};

const capture = async (work: () => Promise<unknown>): Promise<string> => {
  try {
    await work();
    return 'no-error';
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
};

const runScenarios = async (): Promise<void> => {
  record('empty', await capture(() => loadScript('')));
  record(
    'invalidAttribute',
    await capture(() =>
      loadScript('data:text/javascript,void 0', {
        attributes: { onclick: 'window.__uiloShouldNotRun=true' },
      }),
    ),
  );
  record(
    'invalidScriptCount',
    String(document.querySelectorAll('script[src="data:text/javascript,void 0"]').length),
  );

  const src = 'data:text/javascript,window.__uiloE2EScriptLoaded=true';
  const first = loadScript(src, {
    type: 'text/javascript',
    attributes: { 'data-e2e': 'success', 'data-mode': 'attrs' },
  });
  const second = loadScript(src);
  record('dedupe', String(first === second));
  await first;
  const loaded = (window as ScriptWindow).__uiloE2EScriptLoaded === true;
  const script = document.querySelector<HTMLScriptElement>('script[data-e2e="success"]');
  record('success', String(loaded));
  record(
    'attributes',
    [script?.getAttribute('data-mode'), script?.getAttribute('data-e2e'), script?.type].join('|'),
  );

  clearScriptCache();
  const third = loadScript(src, { attributes: { 'data-e2e': 'second' } });
  record('cacheCleared', String(third !== first));
  await third;
  record('secondLoaded', String((window as ScriptWindow).__uiloE2EScriptLoaded === true));

  const errorSrc = '/__e2e_missing__.js';
  record(
    'error',
    await capture(() =>
      loadScript(errorSrc, {
        crossOrigin: 'anonymous',
        integrity: 'sha256-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
      }),
    ),
  );
  const errorScript = document.querySelector<HTMLScriptElement>(`script[src="${errorSrc}"]`);
  record('errorOptions', `${errorScript?.crossOrigin}|${errorScript?.integrity}`);
  record(
    'errorCleanup',
    String(errorScript !== null && errorScript.onerror === null && errorScript.onload === null),
  );
  const firstErrorCount = document.querySelectorAll(`script[src="${errorSrc}"]`).length;
  const retryError = await capture(() => loadScript(errorSrc));
  record(
    'errorRetry',
    `${retryError}|${String(
      document.querySelectorAll(`script[src="${errorSrc}"]`).length > firstErrorCount,
    )}`,
  );

  const timeoutSrc = '/__e2e_hang__.js';
  record('timeout', await capture(() => loadScript(timeoutSrc, { timeout: 80 })));
  record('timeoutRemoved', String(document.querySelector(`script[src="${timeoutSrc}"]`) === null));
};

const runAll = async (): Promise<void> => {
  runButton.disabled = true;
  log.dataset.done = 'false';
  try {
    await runScenarios();
    log.dataset.done = 'true';
  } catch (error) {
    record('fatal', error instanceof Error ? error.message : String(error));
  } finally {
    runButton.disabled = false;
  }
};

runButton.addEventListener('click', () => {
  void runAll();
});
