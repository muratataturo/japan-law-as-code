import { test, expect } from '@playwright/test'
import { ask, check, fit, reply, choose, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { guideLinks } from '../src/consult/guides.ts'

const fees = '東京で免許更新。一般運転者講習で更新後も2枚持ち。会場とオンラインの料金を比較して'
const total = '会場3,750円、オンライン3,150円'
test('講習の時期だけなら種類を聞き返し、免許を選ぶと原則の時期・利用時間と警察庁の案内を開く', async ({
  page,
}) => {
  await ask(page, 'オンライン講習の時期は？', 320)
  await expect(page.locator('.ask-body h2')).toHaveText('どの講習を受ける予定ですか？')
  await page.getByRole('button', { name: '運転免許の更新', exact: true }).click()
  await page.getByRole('button', { name: '補足して続ける', exact: true }).click()
  const guide = page.locator('.guide').first()
  await expect(guide).toContainText('誕生日の1か月前から')
  await expect(guide).toContainText('24時間')
  await expect(guide.locator('a').filter({ hasText: '警察庁' })).toHaveAttribute(
    'href',
    guideLinks.courseNpa.url,
  )
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fit(page)
  await checkA11y(page)
})
test('東京で同じ人の更新・講習・合計を両方表示し、確認した条件と内訳だけを記録', async ({ page }) => {
  await ask(page, fees, 390)
  await check(page, total)
  const result = page.getByRole('region', { name: '免許更新の料金内訳' })
  await expect(result.locator('tbody td')).toHaveText(['2,950円', '2,950円', '800円', '200円'])
  await expect(result.locator('tfoot td')).toHaveText(['3,750円', '3,150円'])
  await expect(result.locator('strong')).toHaveText('600円')
  await expect(result.locator('a')).toHaveAttribute('href', guideLinks.tokyoFee.url)
  for (const width of [1150, 390, 320]) {
    await page.setViewportSize({ width, height: 820 })
    await fit(page)
    await expect(result.locator('table')).toBeVisible()
    expect(await result.evaluate((r) => r.scrollWidth - r.clientWidth)).toBeLessThanOrEqual(0)
  }
  await checkA11y(page)
  const r = await saved(page)
  expect(r.facts).toEqual({ place: 'tokyo', group: 'regular', method: 'compare', holding: 'both' })
  expect(r.decision.values).toEqual({
    renewalFee: 2950,
    lectureFee: 800,
    onlineFee: 200,
    total: 3750,
    onlineTotal: 3150,
    saving: 600,
  })
  expect(JSON.stringify(r)).not.toContain(fees)
})
test('料金比較からオンライン要件を確認。対象者にだけ時期・連携・証明書を聞く', async ({ page }) => {
  await ask(page, fees, 414)
  await check(page, total)
  await page.getByRole('button', { name: '受講条件を確認' }).click()
  await expect(page.locator('.ask-options')).toContainText('まだ更新期間に入っていない')
  await reply(page, '更新期間内で窓口手続前で停止なし')
  await reply(page, '連携済み')
  await reply(page, '署名用だけ期限切れ')
  await check(page, 'オンライン受講の主な事前条件がそろっています')
  await expect(page.locator('.course-checks li[data-stage=done]')).toHaveCount(4)
  await expect(page.locator('.ask-result')).toContainText('受講だけでは更新は完了しません')
  await checkA11y(page)
})
test('初回と県外で追質問を打ち切る。東京の料金を使わない', async ({ page }) => {
  await ask(page, '運転免許証の更新時講習をオンラインで受講可能？', 320)
  await choose(page, '初回更新者講習')
  await check(page, 'この区分はオンライン更新時講習の対象外です')
  await expect(page.locator('.course-checks [aria-current]')).toContainText('対象区分')
  await expect(page.locator('.course-checks [data-stage=done]')).toHaveCount(0)
  await ask(page, '免許の更新手数料を知りたい', 340)
  await choose(page, /ほかの道府県/)
  await expect(page.locator('.ask-body')).toContainText('東京都の通常更新以外は計算できません')
  await expect(page.locator('.course-fees')).toHaveCount(0)
  await fit(page)
})
test('講習の完了を確認し転居を選択しても免許の更新完了とは表示しない', async ({ page }) => {
  await ask(page, '免許のオンライン講習を受けた後に県外に引っ越したら受け直しですか？', 375)
  await choose(page, /本人が完了/)
  await choose(page, /ほかの都道府県へ/)
  await check(page, '引越しだけで講習を受け直す必要はありません')
  await expect(page.locator('.course-checks [aria-current]')).toContainText('適性検査')
  await expect(page.locator('.course-checks [data-stage=done]')).toHaveCount(1)
  await expect(page.locator('.ask-result')).toContainText('更新は完了しません')
  await checkA11y(page)
})
