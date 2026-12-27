import { batches } from './batches.ts'
import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { parseCatalog } from '../src/catalog.ts'
import { checkA11y } from './support.ts'
import { provisionIndex, articleLink } from '../src/provision-index.ts'
import { cite } from '../src/source.ts'

for (const { rows: group, range } of batches([...provisionIndex().paragraphs], 200)) {
  test(
    '収録したすべての項で本文・原文リンク・版・公開ログを照合し、320pxで読める' + range,
    async ({ page }) => {
      test.setTimeout(180000)
      await page.setViewportSize({ width: 320, height: 720 })
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      for (const [key, p] of group) {
        const c = cite(key)
        await page.goto('./' + articleLink(key))
        await expect(page, key).toHaveTitle(c.label + ' | 条文ラボ')
        if (key === 'trafficOrder.17_3.1') {
          await expect(page.getByRole('heading', { name: '放置違反金の額', level: 2 })).toBeVisible()
          const table = page.getByRole('table', { name: '放置違反金の額（円）' })
          await expect(table.locator('tbody td')).toHaveText([
            '27,000',
            '20,000',
            '12,000',
            '25,000',
            '18,000',
            '10,000',
            '23,000',
            '17,000',
            '11,000',
            '21,000',
            '15,000',
            '9,000',
            '12,000',
            '10,000',
            '6,000',
          ])
          await table.getByRole('button', { name: '普通車の列を強調' }).click()
          await expect(table.locator('td[data-picked]')).toHaveText([
            '20,000',
            '18,000',
            '17,000',
            '15,000',
            '10,000',
          ])
          await page.locator('.levy summary').click()
          await expect(page.locator('.levy-original')).toContainText(c.relatedTable!.sha256)
          await expect(page.locator('.levy-notes')).toContainText('小型特殊自動車及び原動機付自転車')
          await expect(page.locator('.levy-original dd')).toHaveCount(15)
          await checkA11y(page)
        }
        if (key === 'trafficOrder.43.1') {
          const fees = page.locator('.licence-fees')
          await expect(fees.locator('thead th')).toHaveText([
            '手数料の種別',
            '区分',
            '物件費及び施設費に対応する額',
            '人件費に対応する額',
          ])
          await expect(fees.locator('thead th[scope="colgroup"]')).toHaveAttribute('colspan', '2')
          await expect(fees.locator('tbody tr')).toHaveCount(86)
          await expect(fees.locator('th[scope="rowgroup"]')).toHaveCount(18)
          await expect(fees.getByRole('rowheader', { name: '講習手数料', exact: true })).toHaveAttribute(
            'rowspan',
            '28',
          )
          await expect(fees.locator('tbody td[colspan="2"]')).toHaveCount(7)
          await checkA11y(page)
        }
        if (key === 'trafficOrder.43.2' || key === 'trafficOrder.43.3') {
          const fees = page.locator('.licence-fees')
          await expect(fees.locator('thead th')).toHaveText([
            '審査細目',
            '区分',
            '物件費及び施設費に対応する額から減ずる額',
            '人件費に対応する額から減ずる額',
          ])
          await expect(fees.locator('tbody tr')).toHaveCount(key.endsWith('2') ? 22 : 21)
          await expect(fees.locator('th[scope="rowgroup"]')).toHaveCount(7)
          await expect(fees.locator('tbody td:first-of-type:empty')).toHaveCount(14)
          await checkA11y(page)
        }
        if (key === 'traffic.95_6.1') {
          const grid = page.locator('.term-grid')
          await expect(grid.locator('thead th')).toHaveCount(3)
          await expect(grid.locator('tbody tr')).toHaveCount(4)
          await expect(grid.locator('th[scope="rowgroup"]')).toHaveAttribute('rowspan', '3')
          await expect(grid.locator('tbody tr th[scope="row"]')).toHaveText([
            '七十歳未満',
            '七十歳',
            '七十一歳以上',
            '違反運転者等',
          ])
          await expect(grid.locator('tbody:last-child td').first()).toBeEmpty()
          await checkA11y(page)
        }
        if (key === 'health.40.1') {
          await expect(page.locator('.statute-text thead th')).toHaveText([
            '標準報酬月額等級',
            '標準報酬月額',
            '報酬月額',
          ])
          await expect(page.locator('.statute-text tbody tr')).toHaveCount(50)
        }
        if (key === 'childPay.6.1') {
          const grid = page.locator('.family-grid')
          await expect(grid.locator('tbody tr')).toHaveCount(8)
          await expect(grid.locator('tbody')).toHaveCount(3)
          await expect(grid.locator('tbody th').first()).toHaveAttribute('rowspan', '5')
          await expect(grid.locator('tbody th').last()).toHaveAttribute('colspan', '3')
          await checkA11y(page)
        }
        if (key === 'trafficOrder.26_8.1') {
          const grid = page.locator('.statute-grid')
          await expect(grid).toHaveCount(2)
          await expect(grid.first().locator('thead th')).toHaveText(['前歴の回数', '納付命令の回数'])
          await expect(grid.first().locator('tbody td')).toHaveText(['三回', '二回', '一回'])
          await expect(grid.last().locator('thead th')).toHaveText(['車両の種類', '期間'])
          await expect(grid.last().locator('tbody td')).toHaveText(['三月', '二月', '一月'])
          await checkA11y(page)
        }
        if (key === 'resident.15_4.5' || key === 'resident.20.5') {
          const table = page.getByRole('region', { name: c.label + 'の読替表' })
          await expect(table.locator('thead th')).toHaveText(['適用規定', '読み替える前', '読み替えた後'])
          await expect(table.locator('tbody tr')).toHaveCount(13)
          await expect(table.locator('tbody td')).toHaveCount(26)
          const isRemoved = key === 'resident.15_4.5'
          await expect(table.locator('tbody')).toHaveCount(isRemoved ? 10 : 7)
          await expect(table.locator('th[scope="rowgroup"][rowspan="4"]')).toHaveText(
            isRemoved ? ['第十二条の三第七項'] : ['第十二条第五項', '第十二条の二第四項'],
          )
          const expected = c.text
            .split('\n')
            .filter((r) => r.includes(' ｜ '))
            .map((r) => r.split(' ｜ '))
          expect(
            await table
              .locator('tbody tr')
              .evaluateAll((rows) => rows.map((row) => Array.from(row.children, (td) => td.textContent))),
          ).toEqual(expected)
          await checkA11y(page)
        }
        if (key === 'realtor.35.6') {
          const table = page.locator('.replacement-grid')
          await expect(table.locator('thead th')).toHaveText([
            '宅建業者である者',
            '適用規定',
            '読み替える前',
            '読み替えた後',
          ])
          await expect(table.locator('tbody')).toHaveCount(2)
          await expect(table.locator('th[scope=rowgroup][rowspan="2"]')).toHaveCount(4)
          for (const [i, article] of ['第一項', '第二項'].entries()) {
            const body = table.locator('tbody').nth(i)
            await expect(body.locator('th').last()).toHaveText(article)
            await expect(body.locator('tr').last().locator('td')).toHaveText([
              '交付して説明をさせなければ',
              '交付しなければ',
            ])
          }
          await checkA11y(page)
        }
        if (key === 'trafficOrder.21.1' || key === 'trafficOrder.21.2') {
          const regular = key.endsWith('.1')
          const grid = page.getByRole('region', { name: c.label + 'の表', exact: true })
          await expect(grid.locator('thead th')).toHaveText([
            '合図を行う場合',
            '合図を行う時期',
            '合図の方法',
          ])
          await expect(grid.locator('tbody tr')).toHaveCount(regular ? 6 : 3)
          await expect(grid.locator('td[rowspan="2"]')).toHaveCount(regular ? 2 : 0)
          if (regular) {
            await expect(grid.locator('td[rowspan="2"]').first()).toHaveAttribute(
              'headers',
              'road-signal-col-2 road-signal-row-0 road-signal-row-1',
            )
            await expect(grid.locator('td[rowspan="2"]').last()).toHaveAttribute(
              'headers',
              'road-signal-col-2 road-signal-row-2 road-signal-row-3',
            )
          }
          const first = grid.locator('tbody th').first()
          const position = async () => Math.round((await first.boundingBox())!.x)
          const before = await position()
          await page.getByRole('button', { name: '方法を見る', exact: true }).click()
          await expect.poll(() => grid.evaluate((el) => el.scrollLeft)).toBeGreaterThan(5)
          expect(await position()).toBe(before)
          await page.getByRole('button', { name: '時期を見る', exact: true }).click()
          await expect.poll(() => grid.evaluate((el) => el.scrollLeft)).toBe(0)
          await checkA11y(page)
        }
        if (key === 'pension.87.3') {
          await expect(page.locator('.statute-text thead th')).toHaveText(['対象月', '改定率を掛ける前の額'])
          await expect(page.locator('.statute-text tbody tr')).toHaveCount(14)
        }
        if (p.examples.length > 5) await page.locator('.reverse-cases>button').click()
        const actual = await page.locator('.law-page').evaluate((el) => {
          const article = el.querySelector('.statute-text')!.cloneNode(true) as HTMLElement
          article.querySelector('.table-guide')?.remove()
          if (article.querySelector('.editorial')) {
            article.querySelector('thead')?.remove()
            article.querySelector('.editorial')?.remove()
          }
          return {
            text: article.textContent?.replace(/\s/g, ''),
            clipped: document.documentElement.scrollWidth > innerWidth || el.scrollWidth > el.clientWidth + 1,
            original: el.querySelector('.page-citation a')?.getAttribute('href'),
            details: el.querySelector('.page-seal')?.textContent,
            links: [...document.querySelectorAll('.reverse-cases>a')].map((a) => a.getAttribute('href')),
          }
        })
        expect(actual.text, key).toBe(c.text.replaceAll(' ｜ ', '').replace(/\s/g, ''))
        expect(actual.clipped, key).toBe(false)
        expect(actual.original, key).toBe(c.url)
        expect(actual.details, key).toContain(c.sha256)
        expect(actual.details, key).toContain(c.revision)
        expect(actual.links, key).toEqual(p.examples.map((e) => '#logs/public/' + e.id))
      }
      expect(errors).toEqual([])
    },
  )
}

test('法令名・略称・本文・使用状況を切り替え、根拠条文から判定と公表例を逆引きする', async ({ page }) => {
  await page.goto('./#laws')
  const field = page.getByRole('searchbox', { name: /法令名・略称/ })
  await field.fill('労基法第三十四条第一項')
  await page.locator('.law-also a').click()
  await expect(page.locator('.law-page h1')).toHaveText('第34条第1項')
  await page.getByRole('button', { name: /文字を拡大/ }).click()
  await expect(page.locator('.statute-text')).toHaveCSS('font-size', '21px')
  await page.getByText('改正履歴と照合情報').click()
  await expect(page.locator('.page-seal')).toContainText(cite('labor.34.1').sha256)
  await checkA11y(page)
  await page.getByRole('link', { name: '索引に戻る' }).click()
  await expect(field).toHaveValue('労基法第三十四条第一項')
  await page.getByRole('link', { name: /根拠を読む/ }).click()
  const search = page.getByRole('searchbox', { name: '法令名・条番号・本文で検索' })
  await search.fill('休憩時間 四十五分')
  await expect(page.locator('.paragraph-list mark').first()).toBeVisible()
  await search.fill('労基法 第３４条')
  await expect(page.locator('.paragraph-list>a')).toHaveCount(3)
  const usage = page.getByRole('combobox', { name: '条文の参照状況' })
  await usage.selectOption('other')
  await expect(page.locator('.paragraph-list>a')).toHaveCount(1)
  await page.locator('.paragraph-list>a').click()
  await expect(page.locator('.reverse-help')).toContainText('参照はありません')
  await page.getByRole('link', { name: /前の収録項/ }).click()
  await expect(page.locator('.law-page h1')).toHaveText('第34条第1項')
  const cases = provisionIndex().paragraphs.get('labor.34.1')!.examples
  await expect(page.locator('.reverse-cases>a')).toHaveCount(5)
  await page.getByRole('button', { name: '残り ' + (cases.length - 5) + ' 件を見る', exact: true }).click()
  await expect(page.locator('.reverse-cases>a')).toHaveCount(cases.length)
  await expect(page.locator('.reverse-cases>a[href="#logs/public/feeding-eleven"]')).toBeVisible()
  await page.locator('.reverse-cases>a').first().click()
  await expect(page.locator('.record-headline')).toContainText('15分不足')
  await page.goto('./#laws/article/labor.41.1')
  await page.locator('a[href="#logs/public/break-nap"]').click()
  await expect(page.locator('.record-headline')).toContainText('個別の確認')
  await page.goto('./#case/break-overtime')
  await page.locator('.outcome-citation button').click()
  await expect(page.getByRole('link', { name: 'この項の参照事例を開く' })).toHaveAttribute(
    'href',
    '#laws/article/labor.34.1',
  )
})

test('枝番号・多段の表・通信できない索引・未収録項をスマホで区別する', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 795 })
  await page.route('**/data/catalog.jsonl', (r) => r.fulfill({ status: 404 }))
  await page.goto('./#laws/articles')
  await expect(page.getByRole('alert')).toContainText('略称')
  const field = page.getByRole('searchbox', { name: /条番号・本文/ })
  await field.fill('労働基準法 第四十一条の二第五項')
  await expect(page.locator('.paragraph-list>a')).toHaveAttribute('href', '#laws/article/labor.41_2.5')
  await page.unroute('**/data/catalog.jsonl')
  await page.getByRole('button', { name: '再読み込み' }).click()
  await field.fill('労基法施行規則 24条の3 第3項')
  await expect(page.locator('.paragraph-list>a')).toHaveCount(1)
  await checkA11y(page)
  await page.locator('.paragraph-list>a').click()
  await expect(page.locator('.statute-grid thead th[colspan="7"]')).toContainText('継続勤務期間')
  await expect(page.locator('.statute-grid tbody tr').first().locator('td')).toHaveCount(8)
  await checkA11y(page)
  await page.goto('./#laws/article/income.89.1')
  await expect(page.locator('.statute-grid tbody tr')).toHaveCount(7)
  await expect(page.locator('.statute-grid tbody tr').nth(3)).toContainText('百分の二十三')
  await checkA11y(page)
  await page.goto('./#laws/article/labor.999.1')
  await expect(page.getByText('この項は収録していません')).toBeVisible()
  await expect(page.locator('.law-page')).toHaveCount(0)
})

test('全件索引は末尾まで移動でき、状態情報のない行も絞り込める', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 })
  await page.goto('./#laws')
  const scope = page.getByRole('combobox', { name: '法令の対象' })
  await scope.selectOption('all')
  const pager = page.getByRole('combobox', { name: '表示するページ' })
  const rows = parseCatalog(readFileSync('data/catalog.jsonl', 'utf8'))
  const count = Math.ceil(rows.length / 20)
  await expect(pager.locator('option')).toHaveCount(count)
  await pager.selectOption({ value: String(count) })
  await expect(page.getByRole('button', { name: '次へ', exact: true })).toBeDisabled()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await scope.selectOption('unknown')
  const missing = rows.filter((row) => row[4] === null)
  await expect(page.locator('.list-heading strong')).toHaveText(missing.length.toLocaleString('ja-JP') + '件')
  if (missing.length) await expect(page.locator('.law-meta').first()).toContainText('状態未記載')
  if (missing.length > 20) await expect(pager).toHaveValue('1')
})
