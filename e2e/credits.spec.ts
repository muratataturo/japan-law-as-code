import { test, expect } from '@playwright/test'
import { ask, choose, check, fit, saved, reply } from './consult-actions.ts'
import { checkA11y } from './support.ts'
test.beforeEach(({ page }) => page.setDefaultTimeout(18000))

test('期間を変えると前回分だけが変わる。試算から判定ログに上書きしない', async ({ page }) => {
  await ask(page, '免許の違反点数はいつ消えますか？', 320)
  await check(page, '原則は過去3年。加算しない場合があります')
  const p = page.locator('.pc-board')
  await expect(p).toContainText('違反歴は残ります')
  await expect(p).toContainText('1年以上')
  await expect(p).toContainText('3か月以上')
  await p.locator('summary').focus()
  await page.keyboard.press('Enter')
  await expect(p.locator('.pc-demo')).toContainText('前回の2点は加えません')
  const choice = p.getByRole('button', { name: '2年未満', exact: true })
  await expect(choice).toHaveCSS('transition-property', /^(?:none|border-color, box-shadow)$/)
  await p.getByRole('button', { name: '2年未満', exact: true }).click()
  await expect(p.locator('.pc-demo')).toContainText('＝ 5点')
  await p.getByRole('button', { name: '1年以上', exact: true }).click()
  await expect(p.getByRole('group', { name: '前回までの無事故・無違反' })).toHaveCount(0)
  await expect(p.locator('.pc-demo')).toContainText('＝ 3点')
  await p.getByRole('group', { name: '今回の点数' }).getByRole('button', { name: '5点' }).click()
  await expect(p.locator('.pc-demo')).toContainText('＝ 5点')
  await p.getByRole('button', { name: '例の最初の条件に戻す' }).click()
  await expect(p.locator('.pc-demo')).toContainText('＝ 3点')
  await fit(page)
  await checkA11y(page)
  const raw = await saved(page)
  expect(raw.facts).toEqual({ creditGoal: 'guide' })
  expect(raw.decision.values).toEqual({ carryReason: 'conditions' })
  expect(raw.decision.refs).toContain('trafficOrder.33_2.3')
})

test('聞き返しから現在の点数の確認方法を選ぶ。個人情報の入力や他の論点は不要', async ({ page }) => {
  await ask(page, '免許の点数について教えて', 320)
  const choices = page.getByRole('group', { name: '補足の候補' })
  await expect(choices.getByRole('button')).toHaveCount(5)
  await choices.getByRole('button', { name: /今の点数/ }).click()
  await page.getByRole('button', { name: '補足して続ける', exact: true }).click()
  await check(page, '累積点数等証明書')
  await expect(page.locator('.pc-certs strong')).toHaveText(['累積点数等証明書'])
  await expect(page.locator('.pc-external')).toHaveAttribute(
    'href',
    /jsdc\.or\.jp\/certificate\/tabid\/109\//,
  )
  await fit(page)
  await checkA11y(page)
  expect((await saved(page)).facts).toEqual({ creditRecord: 'current' })
})

test('通知書の表で正しい前歴と点数だけを選択して該当条文を開く', async ({ page }) => {
  await ask(page, '前歴なしで累積4点、点数通知書は来ますか？', 390)
  await check(page, '累積点数通知書の対象です')
  await expect(page.locator('.pc-letters div[data-on=true] b')).toHaveText('前歴なし')
  await expect(page.locator('.pc-letters span[data-on=true]')).toHaveText('4点')
  await expect(page.locator('.pc-external')).toHaveAttribute(
    'href',
    /jsdc\.or\.jp\/library\/research\/tabid\/126\//,
  )
  const section = page.getByRole('region', { name: '判断の流れと根拠条文' })
  await expect(section).toContainText('自動車安全運転センター法施行規則')
  await section.locator('summary').click()
  await expect(section).toContainText('前歴なしの対象は4点と5点です')
  await fit(page)
  await checkA11y(page)
  const raw = await saved(page)
  expect(raw.decision.refs).toContain('safetyCenterRules.8.1')
  expect(raw.facts).toEqual({ creditHistory: 'none', creditNotice: 'case', noticeTotal: 4 })
})

test('点数の履歴と現在を並べても証明書の名前を取り違えない', async ({ page }) => {
  await ask(page, '自分の免許の今の点数と過去の違反歴を調べたい', 320)
  await check(page, '累積点数等証明書 と 運転記録証明書')
  await expect(page.locator('.pc-certs strong')).toHaveText(['累積点数等証明書', '運転記録証明書'])
  await expect(page.locator('.pc-certs')).toContainText('過去1年・3年・5年')
  await fit(page)
  await checkA11y(page)
  const raw = await saved(page)
  expect(raw.decision.refs).toContain('safetyCenterRules.9.1')
})

test('2件の試算で必要な期間だけを聞き返し、回答と計算の流れを保存', async ({ page }) => {
  await ask(page, '交通違反が前回2点、今回3点の合計は？', 390)
  await choose(page, /継続して有効/)
  await reply(page, '4ヶ月です')
  await choose(page, /有効な免許で2年以上/)
  await check(page, 'この2件で 3点')
  await expect(page.locator('.pc-calc s')).toHaveText('2')
  await fit(page)
  await checkA11y(page)
  const raw = await saved(page)
  expect(raw.facts).toEqual({
    creditGoal: 'pair',
    creditScope: 'simple',
    creditAfter: 'middle',
    creditOld: 2,
    creditBefore: 'clear',
    creditNew: 3,
  })
  expect(raw.decision.values).toEqual({ carryReason: 'quarter', creditedOld: 0, creditTotal: 3 })
})
test('1年後の確認には前回の点数もその前の期間も不要', async ({ page }) => {
  await ask(page, '交通違反で前回2点。点数はいつ消える？', 390)
  await choose(page, /継続して有効/)
  await reply(page, '12か月')
  await check(page, '前回の点数は加算しません')
  const raw = await saved(page)
  expect(raw.facts).toEqual({ creditGoal: 'prior', creditScope: 'simple', creditAfter: 'year' })
  expect(raw.decision.values).toEqual({ carryReason: 'year' })
})
test('年収、反則金、累積、照会を独立して案内し督促と混同しない', async ({ page }) => {
  await ask(
    page,
    '年収5000万の税金と、普通車の信号無視の反則金と点数、いつ消えるか知りたい。今の累積点数も確認したい',
    390,
  )
  const topics = page.locator('[data-topic]')
  await expect(topics).toHaveCount(4)
  expect(await topics.evaluateAll((nodes) => nodes.map((x) => x.getAttribute('data-topic')))).toEqual([
    'salary',
    'sigrate',
    'pointcarry',
    'pointdoc',
  ])
  await expect(page.locator('body')).toContainText('5,000万円')
  await expect(page.locator('body')).not.toContainText('督促状')
  await fit(page)
  await checkA11y(page)
  await page.locator('[data-topic=pointdoc]').click()
  await check(page, '累積点数等証明書')
})
