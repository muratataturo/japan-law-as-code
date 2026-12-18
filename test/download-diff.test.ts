import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import {
  compareDownload,
  withoutTrailingScript,
  conversionPage,
  restoreWageTemplate,
} from '../scripts/download-diff.ts'

const fingerprint = (v: Buffer) => ({ bytes: v.length, sha256: createHash('sha256').update(v).digest('hex') })
const tail = '</body>\r\n</html>\r\n'
const content = '<html><body><p>平均賃金</p>'
const extra = '<script type="text/javascript" src="/footer.js?v=1" async></script>'
const original = Buffer.from(content + tail)
const stored = fingerprint(original)
function compare(text: string) {
  const raw = Buffer.from(text)
  return compareDownload(stored, fingerprint(raw), withoutTrailingScript(raw))
}
test('本文の1文字・改行・末尾以外の変更を、末尾スクリプトの追加と区別する', () => {
  assert.equal(compare(content + tail), 'identical')
  assert.equal(compare(content + extra + tail), 'trailing-script')
  assert.equal(compare(content.replace('平均', '変更') + extra + tail), 'changed')
  assert.equal(compare(content + '\n' + extra + tail), 'changed')
  assert.equal(compare(content + extra + extra + tail), 'changed')
  assert.equal(compare(content + extra + '余分な文字' + tail), 'changed')
  assert.equal(compare(content + extra + tail.replaceAll('\r', '')), 'changed')
  assert.equal(compare(content + extra.replace('</script>', 'text</script>') + tail), 'changed')
  assert.equal(compareDownload(stored, { ...stored, bytes: 1 }), 'changed')
})

test('賃金換算の2つのHTMLで既知のコメントと空白の表記だけを識別する', () => {
  const ref =
    '<!--\r\n<?xml version="1.0" encoding="UTF-8"?>\r\n<?ra-page viewport="auto" image-convert="no" g="SP" ?>\r\n-->' +
    '<!--\r\n<?ra g="!MB" line="*"?>\r\n-->'.repeat(5) +
    '<!--\r\n<?ra break?>\r\n-->'.repeat(5) +
    '<p>1,080円&nbsp;</p>'
  const alt = '<!--\r\n\r\n-->'.repeat(6) + '<!---->'.repeat(5) + '<p>1,080円&#160;</p>'
  const stored = fingerprint(Buffer.from(ref))
  const check = (text: string, url = conversionPage) => {
    const data = Buffer.from(text)
    return compareDownload(
      stored,
      fingerprint(data),
      withoutTrailingScript(data),
      restoreWageTemplate(url, data),
    )
  }
  assert.equal(check(ref), 'identical')
  assert.equal(check(alt), 'wage-template')
  assert.equal(check(alt, 'https://example.com/'), 'changed')
  assert.equal(check(alt.replace('1,080', '1,081')), 'changed')
  assert.equal(check(alt.replace('円', '円 ')), 'changed')
  assert.equal(check(alt.replace('\r\n', '\n')), 'changed')
  assert.equal(check(alt + '<!---->'), 'changed')
  assert.equal(check(alt.replace('&#160;', ' ')), 'changed')
  assert.equal(check(alt + extra), 'changed')
})
