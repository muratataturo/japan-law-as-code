import { expect, test } from '@playwright/test'
import { ask, choose, fit, check, saved, reply } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import type { Citation } from '../src/source.ts'

test('車庫までの直線距離を2kmの両側で確認し、距離とほかの不適合を別々に示す', async ({ page }) => {
  test.setTimeout(90000)
  for (const over of [false, true]) {
    await ask(page, '使用の本拠から車庫は何キロまでですか', over ? 390 : 320)
    await choose(page, /自家用の登録車/)
    await expect(page.locator('.garage-drawing')).toContainText('道なり')
    await fit(page)
    if (over) {
      await reply(page, '約2km')
      await expect(page.locator('main')).toContainText('メートル未満')
      await reply(page, '2.001km')
    } else await choose(page, '2,000m')
    for (const s of ['はい', 'はい', over ? 'いいえ' : 'はい', 'はい']) await choose(page, s)
    await check(page, over ? '保管場所の要件を満たしていません' : '保管場所の一般要件に合います')
    const result = page.getByRole('region', { name: '車庫の条件ごとの結果' })
    await expect(result).toContainText(over ? '1 m 超過' : '2,000 m ちょうど')
    await expect(result.locator('li').filter({ hasText: '車全体' })).toContainText(over ? '条件外' : '適合')
    await fit(page)
    if (!over) await checkA11y(page)
    const log = await saved(page)
    expect(log.decision.values).toEqual({ limit: 2000, distanceOk: over ? 0 : 1, fits: over ? 0 : 1 })
    expect(log.facts.metres).toBe(over ? 2001 : 2000)
    expect(
      log.citations.some((x: Citation) => x.key === 'storageOrder.1.1' && x.text.includes('二キロメートル')),
    ).toBe(true)
  }
})
test('駐車場の変更で車種を聞き返し、登録車の変更日からの期間と附則を表示する', async ({ page }) => {
  await ask(page, '駐車場を変えたらどうする？', 375)
  await expect(page.locator('main')).toContainText('どの車の保管場所')
  await page.getByRole('button', { name: /普通車・登録車/ }).click()
  await choose(page, '自家用の登録自動車')
  await choose(page, /本拠は同じで/)
  await choose(page, '証明の適用地域内')
  await check(page, '車庫の変更日から15日以内に届出が必要です')
  const result = page.locator('.garage-summary')
  await expect(result).toContainText('15日以内')
  await expect(result.locator('li').first()).toContainText('不要')
  await checkA11y(page)
  const log = await saved(page)
  const row = log.citations.find((x: Citation) => x.key === 'storage.root_body.2')
  expect(row.label).toContain('附則第2項')
  expect(row.revision).toContain('337AC0000000145_')
  expect(log.decision.values).toEqual({ certificate: 0, notice: 1, days: 15 })
})
test('軽四輪の新規使用に変更期限を付けない。申請手順だけなら質問を挟まない', async ({ page }) => {
  await ask(page, '自家用の軽四輪を初めて運行に使う。本拠は適用地域内です。保管場所の届出は必要ですか', 1180)
  await check(page, '軽自動車の保管場所の届出が必要です')
  await expect(page.locator('.garage-summary li')).toHaveCount(2)
  const log = await saved(page)
  expect(log.decision.values).toEqual({ certificate: 0, notice: 1 })
  for (const [q, id] of [
    ['車庫証明を取るための必要書類を教えて', 'garage-certificate'],
    ['軽自動車の保管場所の届出はどの警察署に出せばいい？', 'garage-light'],
    ['登録車の保管場所変更届はどこに出す？', 'garage-filing'],
    ['車庫の所在図と配置図は何が違う？', 'garage-conditions'],
  ]) {
    await ask(page, q, 320)
    await expect(page.locator('[data-guide="' + id + '"]')).toContainText('自認書')
    await expect(page.locator('#consult-reply')).toHaveCount(0)
    await fit(page)
  }
})
test('距離と速度を両方明記したときに別の判定として見せる', async ({ page }) => {
  await ask(page, '軽自動車の車庫は何キロまで、一般道での最高速度は？', 390)
  await expect(page.locator('main')).toContainText('車庫の距離と保管場所の要件')
  await expect(page.locator('main')).toContainText('最高速度')
  await fit(page)
})
