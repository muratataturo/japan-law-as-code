import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { compareDownload, withoutTrailingScript } from '../scripts/download-diff.ts'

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
