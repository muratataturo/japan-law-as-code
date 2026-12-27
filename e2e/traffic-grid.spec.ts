import { test, expect, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'
import { fit } from './consult-actions.ts'
import {
  rateEntries,
  pointEntries,
  vehicleCodes,
  tariffAt,
  tariffLink,
  searchTraffic,
  roadTables,
} from '../src/traffic-grid.ts'

async function open(page: Page, suffix = '') {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('./#laws/traffic' + suffix)
  await expect(page.locator('.traffic-grid')).toBeVisible()
}
const box = (p: Page) => p.getByRole('searchbox', { name: '違反名やキーワードで絞り込む' })

test('法令索引から車間距離の一般・高速を比較し、根拠・原表を開いて検索位置へ戻る', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 835 })
  await page.goto('./#laws')
  await page.locator('a.tg-entrance').click()
  await expect(page).toHaveURL(/#laws\/traffic$/)
  await page.locator('.tg-tags').getByRole('button', { name: '車間' }).click()
  const rows = page.locator('.tg-link')
  await expect(rows).toHaveCount(2)
  await expect(rows.first().locator('.tg-value')).toHaveText(['1点', '6,000円'])
  await expect(rows.last().locator('.tg-value')).toHaveText(['2点', '9,000円'])
  await checkA11y(page)
  await rows.last().click()
  await expect(page.locator('.tg-view h1')).toHaveText('高速自動車国道等車間距離不保持')
  await expect(page.locator('.tg-answer strong')).toHaveText(['9,000円', '2点'])
  await page.locator('.tg-definition summary').click()
  await expect(page.locator('.tg-definition p')).toContainText('法第二十六条')
  await expect(page.locator('.tg-proof-status')).toHaveCount(2)
  await page.locator('.tg-evidence summary').click()
  await expect(page.locator('.tg-verify a')).toHaveCount(3)
  for (const sheet of Object.values(roadTables.police)) {
    await expect(page.locator('.tg-verify a[href="' + sheet.url + '"]')).toHaveCount(1)
  }
  await fit(page)
  await checkA11y(page)
  await page.locator('.tg-compare a').filter({ hasText: '大型車' }).click()
  await expect(page.locator('.tg-answer strong')).toHaveText(['12,000円', '2点'])
  await page.locator('.tg-back').click()
  await expect(box(page)).toHaveValue('車間')
  await expect(rows.last()).toBeFocused()
  await expect(rows.last().locator('.tg-money')).toHaveText('12,000円')
  await rows.last().press('Enter')
  await page.locator('.tg-law').filter({ hasText: '反則金の額を定める条文' }).click()
  await expect(page).toHaveURL(/#laws\/article\/trafficOrder\.45\.1$/)
})

test('車種と対象外の記号、出典のない欄、通行制限を区別し、320pxで切り替える', async ({ page }) => {
  await open(page, '/f16-4/bike')
  const answer = page.locator('.tg-answer strong')
  await expect(answer).toHaveText(['通行不可', '保留'])
  await expect(page.locator('.tg-motorway')).toContainText('時速50km')
  await expect(page.locator('.tg-proof-status')).toContainText('6千円と一致')
  await page.locator('.tg-compare a').filter({ hasText: '一般原付' }).click()
  await expect(page).toHaveURL(/\/moped$/)
  await expect(answer).toHaveText(['通行不可', '保留'])
  await fit(page)
  await checkA11y(page)
  await page.goto('./#laws/traffic/f20-2/bike')
  await expect(answer).toHaveText(['掲載なし', '区分外'])
  await expect(page.locator('.tg-proof-status')).toContainText('＊')
  await page.locator('.tg-compare a').first().click()
  await expect(answer).toHaveText(['3,000円', '掲載なし'])
  await page.goto('./#laws/traffic/f6-2/bike')
  await expect(answer).toHaveText(['12,000円', '点数なし'])
  await expect(page.locator('.tg-answer')).toContainText('16歳以上')
  await page.goto('./#laws/traffic/f16-8/car')
  await expect(page.locator('.tg-proof').first()).toContainText('施行令のみ')
  await fit(page)
})

test('反則金表にない無免許運転は別の違反で補わず、基礎点数を引き直す', async ({ page }) => {
  await open(page)
  await box(page).fill('無免許運転')
  await expect(page.locator('.tg-empty')).toBeVisible()
  await expect(page.locator('.tg-link')).toHaveCount(0)
  await page
    .locator('.tg-modes')
    .getByRole('button', { name: /基礎点数/ })
    .click()
  await expect(page.locator('.tg-vehicle')).toHaveCount(0)
  await expect(box(page)).toHaveValue('無免許運転')
  await page
    .locator('.tg-link')
    .filter({ has: page.getByText('無免許運転', { exact: true }) })
    .click()
  await expect(page.locator('.tg-answer strong')).toHaveText('25点')
  await expect(page.locator('.tg-answer')).toContainText('累積点数')
  await fit(page)
  await checkA11y(page)
  for (const path of ['/p1-10-3/car', '/f1-1/car/extra', '/f1-1/toString', '/p2-999-1', '/bad']) {
    await page.goto('./#laws/traffic' + path)
    await expect(page.locator('.traffic-grid h1')).toHaveText('この表の行が見つかりません')
    await expect(page.locator('.tg-answer')).toHaveCount(0)
  }
})

test('654個の車種別の表示と全132件の点数を算出元・リンクと一括照合する', async ({ page }) => {
  await open(page)
  const links = page.locator('.tg-link')
  const collect = () =>
    links.evaluateAll((rows) =>
      rows.map((row) => [
        row.getAttribute('href'),
        row.querySelector('b')?.textContent,
        ...Array.from(row.querySelectorAll('.tg-value'), (v) => v.textContent),
      ]),
    )
  const more = page.locator('.tg-more')
  for (let i = 14; i < rateEntries.length; i += 20) await more.click()
  await expect(links).toHaveCount(109)
  for (const v of vehicleCodes) {
    await page.getByLabel('反則金の車種').selectOption(v)
    await expect(links.first()).toHaveAttribute('href', new RegExp('/' + v + '$'))
    const expected = searchTraffic('fines', '').map((entry) => {
      if (!('group' in entry)) throw Error(entry.name)
      const c = tariffAt(entry, v)
      return [
        tariffLink(entry, v),
        entry.name,
        c.restricted
          ? '保留'
          : c.excluded
            ? '区分外'
            : v === 'bike'
              ? '点数なし'
              : c.score === undefined
                ? '掲載なし'
                : c.score + '点',
        c.restricted ? '通行不可' : c.yen === undefined ? '掲載なし' : c.yen.toLocaleString('ja-JP') + '円',
      ]
    })
    expect(await collect()).toEqual(expected)
    await fit(page)
  }
  await page.locator('.tg-modes button').last().click()
  for (let i = 14; i < pointEntries.length; i += 20) await more.click()
  await expect(links).toHaveCount(132)
  expect(await collect()).toEqual(
    searchTraffic('points', '').map((e) => [tariffLink(e), e.name, 'points' in e ? e.points + '点' : '?']),
  )
  await fit(page)
})

test('検索件数ボタンとEnterで先頭の候補へ。変換中と別表への切り替えでキーワードを消さない', async ({
  page,
}) => {
  await open(page)
  const s = box(page)
  await s.fill('車間')
  await s.dispatchEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true })
  await expect(s).toBeFocused()
  await s.press('Enter')
  await expect(page.locator('.tg-link').first()).toBeFocused()
  await expect(page.locator('.tg-link').first()).toBeInViewport()
  await s.fill('無免許運転')
  await page.getByRole('button', { name: '検索結果へ移動 0件' }).click()
  const alternative = page.getByRole('button', { name: '基礎点数の1件を見る' })
  await expect(alternative).toBeFocused()
  await alternative.click()
  await expect(page.locator('.tg-link')).toBeFocused()
  await expect(s).toHaveValue('無免許運転')
  await expect(page.locator('.tg-link .tg-value')).toHaveText('25点')
  await s.fill('これは未知の内容です')
  await s.press('Enter')
  await page.getByRole('button', { name: '条件を消して検索し直す' }).click()
  await expect(s).toHaveValue('')
  await expect(s).toBeFocused()
  await fit(page)
})
