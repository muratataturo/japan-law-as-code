import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'
import { ask, fit } from './consult-actions.ts'
import type { GuideRecord } from '../src/guide-record.ts'
import { claimForms, claimAnswer } from '../src/consult/life-guides.ts'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function geometry(page: Page) {
  await fit(page)
  expect(
    await page
      .locator('.insurance-offices button, .claim-review label,.claim-review fieldset,.guide-law-row')
      .evaluateAll((nodes) => nodes.filter((n) => n.scrollWidth > n.clientWidth + 1).map((n) => n.className)),
  ).toEqual([])
}

test('3つの健康保険を比べ、国保と任意継続のどちらからでも条件確認へ。日数は資格喪失日基準', async ({
  page,
}) => {
  for (const [i, [id, prompt]] of [
    ['nhi', '退職翌日から市区町村の国保に加入する場合ですか？'],
    ['voluntary', '退職後の健康保険はどの条件ですか？'],
  ].entries()) {
    await ask(page, '会社を辞めて健康保険の資格を失った。どこで手続きする？', i === 0 ? 320 : 900)
    const group = page.getByRole('region', { name: '健康保険の比較' })
    await expect(group).toContainText('資格を失った日から')
    await expect(group.locator('.insurance-due')).toHaveText(['14日以内', '20日以内'])
    await expect(group).toContainText('家族の被扶養者')
    await expect(group.getByRole('link')).toHaveAttribute('href', /kyoukaikenpo\.or\.jp/)
    await geometry(page)
    if (!i) await checkA11y(page)
    const detail = group.locator('[data-insurance="' + id + '"]')
    await detail.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('main')).toContainText(prompt)
    await geometry(page)
  }
})
test('加入先を選び直して療養費の持ち物を確認。三つのJSONは両方の説明・条文・出典を持ち、選択状態は含めない', async ({
  page,
}) => {
  await ask(page, '病院で医療費を全額支払いました。あとから申請できますか？', 320)
  await expect(page.locator('main')).toContainText('どの健康保険に入っていましたか')
  const choices = page.getByRole('group', { name: '補足の候補' }).getByRole('button')
  await expect(choices).toHaveCount(3)
  await geometry(page)
  for (const [i, item] of (['nhi-reimburse', 'health-reimburse', 'senior-reimburse'] as const).entries()) {
    if (i) await button(page, '前提を選び直す').click()
    await choices.nth(i).click()
    await button(page, '補足して続ける').click()
    const guide = page.locator('[data-guide="' + item + '"]')
    const boxes = guide.getByRole('checkbox')
    await expect(boxes).toHaveCount(4)
    await expect(boxes.first()).not.toBeChecked()
    const snapshot = async () => {
      const download = page.waitForEvent('download')
      await guide.getByRole('button', { name: '案内と根拠を保存' }).click()
      return readFile(await (await download).path(), 'utf8')
    }
    const original = await snapshot()
    await boxes.first().focus()
    await page.keyboard.press('Space')
    await expect(boxes.first()).toBeChecked()
    await guide.locator('label').last().click()
    await expect(boxes.last()).toBeChecked()
    await expect(guide.locator('input:checked')).toHaveCount(2)
    await geometry(page)
    if (i === 1) await checkA11y(page)
    // Sources have their own "checked" date. Compare the actual bytes before
    // and after interaction, leaving that verification metadata intact.
    expect(await snapshot()).toEqual(original)
    const r: GuideRecord = JSON.parse(original)
    expect(r.id).toBe(item)
    expect(r.guidance.answer).toEqual(claimAnswer(item))
    for (const label of [...claimForms[item].aid, ...claimForms[item].bill])
      expect(r.guidance.answer).toContain(label)
    expect(r.references.map((x) => x.requestedArticle)).toContain(['54', '87', '77'][i])
    expect(r.sources.length).toBeGreaterThan(0)
    expect(JSON.stringify(r)).not.toMatch(/病院で医療費を全額支払いました|チェックは/)
  }
})
test('年収5千万円の試算を保ち、医療費の質問だけ補足。資格確認や家族の相談に給与・回答を流用しない', async ({
  page,
}) => {
  await ask(page, '年収5000万円のそれぞれの税金と、病院で医療費を全額立て替えた時の申請先を知りたい', 390)
  const nav = page.getByRole('group', { name: '別件の切り替え' }).getByRole('button')
  await expect(nav).toHaveCount(2)
  await button(page, 'この例で試算する').click()
  await expect(page.locator('.tax-total h2')).toContainText('21,989,856')
  await nav.last().click()
  await page
    .getByRole('group', { name: '補足の候補' })
    .getByRole('button', { name: /^市区町村の国保/ })
    .click()
  await button(page, '補足して続ける').click()
  await expect(page.locator('[data-guide="nhi-reimburse"]')).toBeVisible()
  await expect(page.locator('.claim-review')).not.toContainText(/5000|5,000|給与/)
  await nav.first().click()
  await expect(page.locator('.tax-total h2')).toContainText('21,989,856')
  await ask(page, '年収5000万円のそれぞれの税金と、退職後の健康保険の手続きを教えて', 320)
  await expect(page.locator('.plan-open')).toHaveCount(3)
  await expect(page.locator('.plan-open').first()).toHaveAttribute('data-topic', 'salary')
  await expect(page.locator('.plan-answers > .topic-note + .insurance-paths')).toBeVisible()
  await geometry(page)
})
test('郵送・婚姻・修学・勤務先の変更・65歳と75歳で該当する案内を表示し、必要な場合だけ入力に進む', async ({
  page,
}) => {
  for (const [q, id, word] of [
    ['転出の手続きは郵送でできますか', 'moving-mail', '返信用封筒'],
    ['結婚します。婚姻届と転入届はどちらを先に出すの？', 'moving-wedding', '高石市'],
    ['市外の大学に進学し転出する娘の国保は？', 'nhi-study', '在学証明書'],
    ['就職して勤務先の社会保険に加入しました。国保の手続きは？', 'nhi-employment', '脱退'],
    ['65歳になりました。介護保険料が年金から天引きされず納付書が届きました', 'care-start', '前日'],
    [
      '会社員の夫が75歳になりました。夫に扶養されていた私の保険はどうなりますか？',
      'nhi-relative',
      '家族の方',
    ],
    ['児童手当を受給中です。次の子が生まれたらいつまでに手続き？', 'child-add', '増額'],
    ['離婚協議中で別居しています。児童手当は誰が受け取りますか', 'child-separated', '同居'],
  ]) {
    await ask(page, q, 320)
    await expect(page.locator('[data-guide="' + id + '"]')).toContainText(word)
    if (id !== 'care-start') await expect(page.locator('.plan-open,[data-overview]')).toHaveCount(0)
    await geometry(page)
  }
})
test('療養費の案内よりATMへの誘導への警告を優先する', async ({ page }) => {
  await ask(page, '療養費を支払うからATMで手続きするよう電話が来ました', 320)
  await expect(page.locator('[data-guide=fraud-refund]')).toBeVisible()
  await expect(page.locator('main')).toContainText('詐欺')
  await expect(page.locator('.claim-review')).toHaveCount(0)
  await expect(page.getByRole('group', { name: '補足の候補' })).toHaveCount(0)
  await geometry(page)
})
