import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'
import { checkSimulator, digest } from '../checks/basic-simulator.ts'
import sample from '../checks/basic-simulator.json' with { type: 'json' }

// One document request. The calculator updates the page locally for each input.
const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {})
try {
  const p = await browser.newPage({ locale: 'ja-JP', timezoneId: 'Asia/Tokyo', serviceWorkers: 'block' })
  let requests = 0
  await p.route('**/*', (r) => {
    const req = r.request()
    if (req.resourceType() !== 'document' || req.url() !== sample.url || req.method() !== 'GET' || requests)
      return r.abort()
    requests++
    return r.continue()
  })
  const res = await p.goto(sample.url, { waitUntil: 'domcontentloaded' })
  assert(res && res.ok())
  assert.equal(
    digest(await res.body()),
    sample.sourceSha256,
    '兵庫労働局の試算ページに変更があります。確認のうえ照合し直してください。',
  )
  const results = await p.evaluate(({ bands, monthlyFirst, monthlyIncrement, rowsPerBand }) => {
    const control = document.querySelector<HTMLSelectElement>('#prefectures')
    const input = document.querySelector<HTMLInputElement>('#num1')
    const result = document.querySelector('.simulator #result')
    const button = document.querySelector<HTMLButtonElement>('.simulator button')
    if (!control || !input || !result || !button || control.options.length !== bands.length)
      throw Error('試算の項目を取得できません。')
    return bands.map(({ option }, index) => {
      if (control.options[index].value !== option) throw Error('年齢区分を照合できません。')
      control.selectedIndex = index
      return Array.from({ length: rowsPerBand }, (_, i) => {
        input.value = String(monthlyFirst + monthlyIncrement * i)
        result.textContent = ''
        button.click()
        const text = result.textContent as string
        const amount = text.match(/[\d,]+/g)
        if (amount?.length !== 1) throw Error('日額が読み取れません。' + text)
        return Number(amount[0].replaceAll(',', ''))
      })
    })
  }, sample)
  const checked = checkSimulator(results)
  console.log(
    `兵庫労働局の4区分、${checked.toLocaleString('ja-JP')}件の試算が一致（文書取得${requests}回）。`,
  )
} finally {
  await browser.close()
}
