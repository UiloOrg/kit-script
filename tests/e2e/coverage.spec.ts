import { expect, test, type Route } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

test('脚本注入：加载、去重、属性、缓存清理、错误与超时', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.route('**/__e2e_missing__.js', (route) => route.abort('failed'));
  let hangRoute: Route | undefined;
  await page.route('**/__e2e_hang__.js', (route) => {
    hangRoute = route;
  });

  await page.goto('/');
  await expect(page.locator('#script-demo')).toBeVisible();
  await captureStep(page, testInfo, '01-entry', { selector: '#script-demo', kind: 'focus' });

  await page.locator('#script-run').click();
  const log = page.locator('#script-log');
  await expect(log).toHaveAttribute('data-done', 'true', { timeout: 10_000 });
  await expect(log).toContainText('empty=Script source is required');
  await expect(log).toContainText('invalidAttribute=Event handler attributes are not allowed');
  await expect(log).toContainText('invalidScriptCount=0');
  await expect(log).toContainText('dedupe=true');
  await expect(log).toContainText('success=true');
  await expect(log).toContainText('attributes=attrs|success|text/javascript');
  await expect(log).toContainText('cacheCleared=true');
  await expect(log).toContainText('secondLoaded=true');
  await expect(log).toContainText('error=Failed to load script: /__e2e_missing__.js');
  await expect(log).toContainText(
    'errorOptions=anonymous|sha256-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
  );
  await expect(log).toContainText('errorCleanup=true');
  await expect(log).toContainText('errorRetry=Failed to load script: /__e2e_missing__.js|true');
  await expect(log).toContainText('timeout=Script load timed out');
  await expect(log).toContainText('timeoutRemoved=true');

  if (hangRoute) await hangRoute.abort().catch(() => undefined);
  await captureStep(page, testInfo, '02-result', { selector: '#script-log', kind: 'after' });

  expect(errors).toEqual([]);
});
