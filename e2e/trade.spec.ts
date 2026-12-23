import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { ask, fit, choose, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import type { GuideRecord } from '../src/guide-record.ts'
import { tradeGuides, noticeExample } from '../src/consult/trade-guides.ts'
import type { TradeGuide } from '../src/router/trade.ts'

const card = (p: Page, id: TradeGuide) => p.locator('.trade-answer[data-guide="' + id + '"]')
async function verify(p: Page, id: TradeGuide) {
  const root = card(p, id)
  const input = tradeGuides[id]
  await root.locator('.trade-evidence>summary').click()
  const download = p.waitForEvent('download')
  await root.getByRole('button', { name: '案内と根拠を保存' }).click()
  const record: GuideRecord = JSON.parse(await readFile(await (await download).path(), 'utf8'))
  expect(record.id).toBe(id)
  expect(record.guidance).toEqual({ title: input.title, answer: input.answer, limit: input.limit })
  expect(record.references).toHaveLength(input.refs.length)
  expect(record.sources).toHaveLength(input.sources.length)
  await fit(p)
  return record
}
test('訪問販売の工事。リフォームを通知フォームと取り違えず、結論と適用条件を見せる', async ({ page }) => {
  await ask(page, '屋根工事の訪問販売で工事が終わった。クーリングオフできる？')
  const root = card(page, 'cancel-work')
  await expect(root.locator('.trade-lead')).toContainText('完了した後も解除できます')
  await expect(page.locator('.ask-options')).toContainText('妨害等なし')
  await fit(page)
  await root.locator('.trade-more>summary').click()
  await expect(root.locator('.trade-lines')).toContainText('無償')
  await checkA11y(page)
  await verify(page, 'cancel-work')
  await choose(page, /不備・妨害・適用除外/)
  await expect(page.locator('.ask-result h2')).toHaveText('個別の確認が必要です')
  const r = await saved(page)
  expect(r.decision.status).toEqual('review')
  expect(r.facts).toEqual({ method: 'door', applicability: 'review' })
  expect(r.decision.values).toEqual({})
})
test('書き方は申込日を質問しない。空欄のひな形と同じ内容を記録し、連絡先を含めない', async ({ page }) => {
  await ask(page, '例示株式会社の件。クーリングオフの書面にハンコと電話番号は必要？', 320)
  const root = card(page, 'cancel-details')
  await expect(page.locator('.ask-options')).toHaveCount(0)
  await expect(root.locator('.trade-lead')).toContainText('不要')
  const action = root.locator('.trade-notice>summary')
  await action.focus()
  await page.keyboard.press('Enter')
  await expect(root.locator('pre')).toHaveText(noticeExample)
  await expect(root.getByRole('button', { name: '空欄のままコピー' })).toBeVisible()
  await fit(page)
  const record = await verify(page, 'cancel-details')
  expect(record.guidance.answer).toContain(noticeExample)
  expect(JSON.stringify(record)).not.toContain('例示株式会社')
  await checkA11y(page)
})
test('訪問購入での引渡し拒否と転売後の相談。申請済みの情報や8日目を前提にしない', async ({ page }) => {
  for (const [id, q, value] of [
    ['purchase-hold', '出張買取の契約をした時計を業者にすぐ渡す必要がある？', '手元に置けます'],
    ['purchase-resale', '訪問購入で売った金を転売されたときはどうする？', '善意かつ無過失'],
    ['purchase-visit', '訪問買取の勧誘を断ってもしつこく来ます', '勧誘を求めていない'],
  ] as const) {
    await ask(page, q, 320)
    await expect(card(page, id)).toContainText(value)
    await expect(page.locator('.ask-options')).toHaveCount(0)
    await verify(page, id)
  }
})
test('賃貸の申込撤回、広告料、管理規約で契約期間を聞かない。根拠の異なる資料を表示する', async ({ page }) => {
  for (const [id, q, value, source] of [
    [
      'rent-reserve',
      'アパートを借りる前にキャンセル。申込金は返してもらえる？',
      '預り金',
      '宅地建物取引業法施行規則',
    ],
    ['rent-advert', '大家です。仲介会社から広告料も請求されたけど妥当？', '特別な広告', '第1552号'],
    ['condo-notify', 'マンションの部屋を貸すと管理組合にどんな届け出が必要？', '標準管理規約', '単棟型'],
  ] as const) {
    await ask(page, q, id === 'rent-advert' ? 1280 : 390)
    await expect(card(page, id)).toContainText(value)
    await expect(page.locator('.ask-options')).toHaveCount(0)
    const log = await verify(page, id)
    expect(JSON.stringify(log)).toContain(source)
    if (id === 'rent-reserve') await checkA11y(page)
  }
})
test('不動産の違約金。請求額から平均損害や売主の属性は決めない', async ({ page }) => {
  await ask(page, '不動産の売買を解約したら違約金40万円を要求されました。支払う必要がある？', 320)
  const root = card(page, 'sale-charge')
  await expect(root.locator('.trade-limit')).toContainText('請求額だけで')
  await root.locator('.trade-more>summary').click()
  await expect(root.locator('.trade-lines')).toContainText('20%')
  await expect(page.locator('.ask-options')).toContainText('平均損害を確認済み')
  await verify(page, 'sale-charge')
})
test('訪問した業者に記念品を売った相談では、買取の勧誘と期間を分け、適用条件を尋ねる', async ({ page }) => {
  await ask(page, '自宅に来た古物業者に結婚記念の時計を強引に買い取られた。取り戻したい', 375)
  const panel = card(page, 'purchase-visit')
  await expect(panel).toBeVisible()
  await expect(page.locator('main')).toContainText('訪問購入')
  await expect(page.locator('main')).toContainText('品を取り戻せるか')
  await expect(page.locator('main')).toContainText('取引の条件や数え始める日')
  await expect(page.locator('main')).not.toContainText('婚姻適齢')
  const r = await verify(page, 'purchase-visit')
  expect(r.references.length).toBeGreaterThan(2)
  expect(JSON.stringify(r)).not.toContain('結婚記念')
})
test('点検からの勧誘で販売場所が不明なら聞き、店舗への同行だけで特定顧客に決めない', async ({ page }) => {
  await ask(page, '換気扇を無料で点検すると言われ業者に高額な機器を勧められて契約してしまった', 320)
  await expect(page.locator('main')).toContainText('契約をした場所はどこですか')
  await expect(page.locator('.ask-options')).toContainText('営業所')
  await fit(page)
  await ask(page, '駅前でアンケートに答えたら店舗に連れて行かれて高額な教材を購入しました')
  await expect(page.locator('main')).toContainText('店舗に来た経緯')
  await expect(page.locator('.ask-options')).toContainText('特定顧客')
  await fit(page)
  await ask(page, '路上で呼び止められ、販売業者の事務所に案内され、高価な教材を購入しました', 1190)
  await expect(page.getByRole('button', { name: 'この条件で判定する' })).toBeVisible()
  await expect(page.locator('main')).toContainText('特定顧客')
  await fit(page)
})
