import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { ask, fit } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import type { GuideRecord } from '../src/guide-record.ts'
import { streetGuides } from '../src/consult/street-guides.ts'
import type { StreetGuide } from '../src/router/street.ts'

const card = (p: Page, id: StreetGuide) => p.locator('.street-answer[data-guide="' + id + '"]')
const pick = async (p: Page, label: string) => {
  const choice = p.locator('.detail-choices button').filter({ hasText: label })
  await choice.click()
  await expect(choice).toHaveAttribute('aria-pressed', 'true')
  await fit(p)
  await p.getByRole('button', { name: '補足して続ける' }).click()
}
async function verify(p: Page, id: StreetGuide) {
  const root = card(p, id)
  const { title, answer, limit, sources, refs } = streetGuides[id]
  await root.locator('.trade-evidence>summary').click()
  const download = p.waitForEvent('download')
  await root.getByRole('button', { name: '案内と根拠を保存' }).click()
  const log: GuideRecord = JSON.parse(await readFile(await (await download).path(), 'utf8'))
  expect(log.id).toEqual(id)
  expect(log.guidance).toEqual({ title, answer, limit })
  expect(log.sources).toHaveLength(sources.length)
  expect(log.references).toHaveLength(refs.length)
  await fit(p)
  return JSON.stringify(log)
}
test('同じ駐車違反から青切符と納付命令書に分け、選び直した後に運転者の期限を残さない', async ({ page }) => {
  await ask(page, '駐車違反金を払う方法は？', 390)
  await expect(page.locator('.detail-choices button')).toHaveCount(5)
  await expect(page.locator('.street-answer,.ask-facts')).toHaveCount(0)
  await checkA11y(page)
  await pick(page, '青切符')
  const driver = card(page, 'driver-notice')
  await expect(driver).toContainText('原則7日以内')
  await expect(driver).toContainText('原則10日以内')
  await expect(page.locator('.street-answer')).toHaveCount(1)
  await verify(page, 'driver-notice')
  await page.getByRole('button', { name: '前提を選び直す' }).click()
  await pick(page, '納付命令書')
  await expect(driver).toHaveCount(0)
  const order = card(page, 'park-pay')
  await expect(order).toContainText('分割できません')
  await expect(order).not.toContainText('7日以内')
  const record = await verify(page, 'park-pay')
  expect(record).toContain('道路交通法施行令')
  expect(record).toContain('大阪府警')
})
test('通知の種類を聞いて、出頭・弁明・滞納・使用者の立場をそれぞれ案内する', async ({ page }) => {
  for (const [q, label, id, word] of [
    ['出頭をしなかったら？', '放置違反金', 'park-user', '30日は納付期限ではありません'],
    ['弁明書を書けば免除になる？', '放置違反金', 'park-explain', '免除されません'],
    ['このまま払わないとどうなる？', '放置違反金', 'park-late', '督促'],
    ['使用者の責任を問われるのはなぜ？', '放置駐車違反', 'park-user', '車検証の使用者欄'],
  ] as const) {
    await ask(page, q, 320)
    await expect(page.locator('.street-answer')).toHaveCount(0)
    await pick(page, label)
    await expect(card(page, id)).toContainText(word)
    if (id === 'park-explain') expect(await verify(page, id)).toContain(word)
    await fit(page)
  }
  await checkA11y(page)
})
test('放置違反金の納付・滞納・免許。閉じた状態でも要点が分かり、全文と根拠をまとめて開ける', async ({
  page,
}) => {
  await ask(page, '放置違反金の納付方法と、払わなかったらどうなるか教えて。免許の点数は？', 390)
  const ids = ['park-pay', 'park-late', 'park-points'] as const
  const panels = page.locator('.guide.street-brief')
  await expect(panels).toHaveCount(ids.length)
  for (const [i, id] of ids.entries()) {
    await expect(panels.nth(i)).toHaveAttribute('data-guide', id)
    await expect(panels.nth(i).locator('.street-snippet')).toHaveText(streetGuides[id].steps[0][1])
  }
  await fit(page)
  await page.getByRole('button', { name: 'すべて開く', exact: true }).click()
  await expect(page.locator('.street-brief[open]')).toHaveCount(3)
  await expect(page.locator('.street-snippet:visible')).toHaveCount(0)
  await expect(panels.nth(2)).toContainText('違反に応じて点数')
  await expect(panels.nth(1)).toContainText('差押え')
  await expect(page.getByRole('button', { name: '案内と根拠を保存' })).toHaveCount(3)
  await checkA11y(page)
  await fit(page)
  await page.getByRole('button', { name: 'すべて閉じる', exact: true }).click()
  await expect(page.locator('.street-brief[open]')).toHaveCount(0)
})
test('塀の境界を聞き返す。隣家と道路で異なる窓口・根拠を示し、私道の助成は横浜市の例に限る', async ({
  page,
}) => {
  await ask(page, 'ブロック塀を作る前に境界を確認したい', 320)
  await pick(page, '隣家との土地境界')
  await expect(card(page, 'land-border')).toContainText('所有権界')
  expect(await verify(page, 'land-border')).toContain('不動産登記法')
  await page.getByRole('button', { name: '前提を選び直す' }).click()
  await pick(page, '公道との境界')
  await expect(card(page, 'road-border')).toContainText('道水路等境界調査図')
  expect(await verify(page, 'road-border')).toContain('道路法')
  await ask(page, '私道を舗装したいが助成は出ますか？', 1280)
  await expect(card(page, 'road-private')).toContainText('横浜市の例')
  await expect(card(page, 'road-private')).toContainText('自治体ごとに異なります')
  await fit(page)
})
test('免許の経由申請。1枚から2枚への追加と、残す免許証で異なる結論', async ({ page }) => {
  await ask(page, '従来の免許証だけまたはマイナ免許証だけを保有しています。経由申請で両方にできる？', 390)
  const note = page.getByRole('region', { name: '経由申請の要点' })
  await expect(note).toContainText('この変更は住所地で手続します')
  await note.locator('summary').click()
  await expect(note.locator('li[aria-current]')).toContainText('1枚から2枚持ち')
  await ask(
    page,
    '免許証とマイナ免許証を持っている。県外で経由申請の時どちらか片方だけにすることは可能？',
    320,
  )
  await expect(note).toContainText('残す免許証')
  await expect(note.locator('li[aria-current]')).toHaveCount(0)
  await expect(note.locator('li b')).toHaveText(['経由可', '住所地で', '住所地で', '住所地で'])
  await fit(page)
})
test('書き込まれた個別情報を案内記録に入れず、使用者の点数と運転者の点数の両方を記録する', async ({
  page,
}) => {
  await ask(page, '架空市の例示商事の車です。放置違反金で免許に点数が付く？', 390)
  const log = await verify(page, 'park-points')
  expect(log).toContain('違反点数は付きません')
  expect(log).toContain('運転した人')
  expect(log).not.toContain('例示商事')
  expect(log).not.toContain('架空市')
  await checkA11y(page)
})
