import { test, expect } from '@playwright/test'
import { examples } from '../src/examples/index.ts'

// Container queries allow an inline-size card to collapse independently of
// the document. Check its own dimensions, including the wrap breakpoint.
const cards = [
  'respay-first',
  'resplace-after',
  'resbill-first',
  'resexit-winter',
  'respension-ordinary',
  'idpissue-car',
  'idpphoto-ready',
  'idpreturn-home',
  'visitperiod-arrival',
  'visitdocs-geneva',
  'swapcheck-taiwan',
  'swapmarks-both',
  'nhimonths-koto-retire',
  'nhibalance-koto',
  'nhibill-nara',
  'paymonth-gifu-expression',
  'weekextra-swap',
  'rejob-nara-90',
  'jobdaily-mhlw',
]
const grids = ['flexdays-ten', 'carebreak-one', 'papaleave-max']
test('事例の内訳は独立した幅を確保し、2列の数値もカード内に収まる', async ({ page }) => {
  test.setTimeout(110_000)
  for (const w of [1320, 981, 881, 761, 760, 390, 320]) {
    await page.setViewportSize({ width: w, height: 860 })
    for (const id of [...cards, ...grids]) {
      const note = w + 'px ' + id
      await page.goto('./#case/' + id)
      await expect(page.locator('.case-select'), note).toContainText(examples.find((e) => e.id === id)!.title)
      const layout = await page.locator('.judgement').evaluate((el) => {
        const card = el.querySelector<HTMLElement>(':scope>section[aria-label],:scope>.values')
        if (!card) return null
        const b = card.getBoundingClientRect(),
          parent = el.getBoundingClientRect()
        const v = el.querySelector('.verdict')!.getBoundingClientRect()
        return {
          kind: card.tagName,
          width: Math.floor(b.width),
          clipped: Math.max(
            el.scrollWidth - el.clientWidth,
            card.scrollWidth - card.clientWidth,
            b.right - parent.right,
            parent.left - b.left,
          ),
          wrapped: b.top >= v.bottom - 1,
          overlap: b.top < v.bottom - 1 && v.top < b.bottom - 1 && b.left < v.right - 1,
        }
      })
      expect(layout?.kind, note).toBe(grids.includes(id) ? 'DIV' : 'SECTION')
      expect(layout!.width, note).toBeGreaterThanOrEqual(w < 761 ? 205 : 230)
      expect(layout!.overlap, note).toBe(false)
      expect(layout!.clipped, note).toBeLessThanOrEqual(1)
      if (cards.includes(id)) {
        if (w === 1320) expect(layout!.wrapped, note).toBe(false)
        if (w <= 390) expect(layout!.wrapped, note).toBe(true)
      }
    }
  }
})
