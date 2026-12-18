import { expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
export async function checkA11y(page: Page) {
  const audit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze()
  expect(
    audit.violations.map((x) => [x.id, x.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary])]),
  ).toEqual([])
}

// With macOS WebKit's default setting, Option+Tab includes buttons and links.
export async function tabThrough(page: Page, count: number) {
  const webkit = page.context().browser()?.browserType().name() === 'webkit'
  const key = webkit && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'
  for (let n = 0; n < Math.abs(count); n++) {
    await page.keyboard.press(count < 0 ? 'Shift+' + key : key)
  }
}
