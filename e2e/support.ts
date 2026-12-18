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
