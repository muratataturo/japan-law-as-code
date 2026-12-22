import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { ask, check, choose, fit, reply, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { reportContents, reportText } from '../src/rules/incident.ts'

test('通報の優先。事故直後は聞き返さず、5事項を画面でも案内の記録でも再現する', async ({ page }) => {
  const q = '今、自転車で車に接触した。警察への報告と救護義務、労災も知りたい。'
  await ask(page, q, 320)
  const alert = page.locator('[data-guide="road-accident"]')
  await expect(page.locator('.ask-body h2').first()).toContainText('119番')
  await expect(alert.locator('.aid-actions li')).toHaveCount(3)
  await expect(alert.locator('.aid-actions')).toContainText('110番')
  await expect(page.locator('#consult-reply,.ask-options,.plan-open')).toHaveCount(0)
  await alert.locator('.aid-paper summary').click()
  await expect(alert.locator('dt')).toHaveText(reportContents.map(([item]) => item))
  await expect(alert.locator('dd')).toHaveText(reportContents.map(([, note]) => note))
  await fit(page)
  await checkA11y(page)
  const waiting = page.waitForEvent('download')
  await alert.getByRole('button', { name: '案内と根拠を保存' }).click()
  const raw = await readFile(await (await waiting).path(), 'utf8')
  const record = JSON.parse(raw)
  expect(raw).not.toContain(q)
  expect(record.guidance.limit).toContain(reportText)
  expect(record.references).toHaveLength(1)
})

test('通常の報告相談では運転者と警察官を分け、回答の出所と報告先を記録する', async ({ page }) => {
  await ask(page, '交通事故で警察への報告先と報告事項は？ 現場に警察官はいません。', 390)
  await expect(page.locator('.aid-brief')).not.toHaveAttribute('open', '')
  await expect(page.locator('.ask-options button').first()).toBeInViewport()
  await reply(page, '本人が報告できる')
  await check(page, '運転者が最寄りの警察署等の警察官に報告します')
  const item = page.locator('.aid-result')
  await expect(item.locator('.aid-route span')).toHaveText([
    '報告する人運転者',
    '報告先最寄りの警察署等の警察官',
  ])
  await expect(item.locator('dt')).toHaveCount(5)
  await checkA11y(page)
  const log = await saved(page)
  expect(log.facts).toEqual({ operator: 'able', police: 'absent' })
  expect(log.decision.values).toEqual({ crew: 0, scene: 0 })
  expect(log.decision.refs).toContain('traffic.72.1')
  expect(JSON.stringify(log.decision)).toContain(JSON.stringify(reportText))
})

test('人身と物件の交付期間。経過期間を曖昧な年数で決めず、明確な回答と資料を表示する', async ({ page }) => {
  await ask(page, '3年前の物損事故で交通事故証明書は取れる？', 320)
  await expect(page.locator('[aria-current="step"]')).toHaveAttribute('data-fact', 'elapsed')
  await reply(page, '３年経過')
  await check(page, '原則の3年を経過しており通常は交付できません')
  const graphic = page.getByRole('figure', { name: '事故証明書の交付期間' })
  await expect(graphic.locator('.proof-band strong')).toHaveText(['3年', '5年'])
  await expect(graphic.locator('[data-active=true]')).toContainText('物件事故')
  await expect(graphic.getByRole('link')).toHaveAttribute('href', /^https:\/\/www\.jsdc\.or\.jp\//)
  await checkA11y(page)
  await page.getByRole('button', { name: '申請できる人と届出を確認する' }).click()
  await expect(page.locator('.ask-topic')).toHaveText('交通事故証明書を申請できる人')
  await fit(page)
  await ask(page, '4年前の人身事故について、事故証明書を取れるのは何年まで？', 390)
  await check(page, '原則の5年を経過していません')
  await expect(graphic.locator('[data-active=true]')).toContainText('人身事故')
  const log = await saved(page)
  expect(log.decision.values).toEqual({ within: 1, years: 5 })
  expect(log.decision.refs).toContain('safetyCenter.29.1')
})

test('受取の案内、ネットの転居、代理人の申請を区別する。住所の入力は求めない', async ({ page }) => {
  for (const [q, id, term] of [
    ['交通事故証明書のネット申請はいくら？', 'incident-cost', '1,143円'],
    ['交通事故証明書をネットで申請したがまだ届かない', 'incident-post', '10日'],
    ['交通事故証明書は別の県の窓口でもすぐ取れる？', 'incident-window', '後日郵送'],
  ]) {
    await ask(page, q, 320)
    const guide = page.locator('[data-guide="' + id + '"]')
    await expect(guide).toContainText(term)
    await expect(guide.getByRole('link', { name: /自動車安全運転センター\s*交通事故証明書/ })).toHaveAttribute(
      'href',
      /^https:\/\/www\.jsdc\.or\.jp\//,
    )
    await expect(page.locator('#consult-reply,.ask-options')).toHaveCount(0)
    await fit(page)
  }
  await ask(page, '事故証明書のネット申請。私は当事者です。警察に届出済み。', 320)
  await expect(page.locator('[aria-current="step"]')).toHaveAttribute('data-fact', 'delivery')
  await reply(page, '転居済み')
  await check(page, '現在の住所ではネット申請の条件を満たしません')
  const log = await saved(page)
  expect(log.facts).toEqual({ requester: 'party', filed: 'yes', delivery: 'changed' })
  await ask(page, '交通事故証明書のネット申請は代理でもできる？', 320)
  await choose(page, /代理/)
  await check(page, 'ネット申請は事故の当事者本人に限られます')
  await checkA11y(page)
})
