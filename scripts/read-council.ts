import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { council } from '../checks/external/municipal.ts'
import { digest } from '../checks/external/sampling.ts'
const original = '.local/external/kosodate.xlsx'
export function councilQuestions(input: string | Uint8Array = original): [number, string][] {
  // The frozen third-round runner passes the bytes of this very file.
  // Python independently checks the pinned digest on its input.
  const file = typeof input === 'string' ? input : original
  const bytes = typeof input === 'string' ? readFileSync(input) : input
  assert.equal(digest(bytes), council.sha256, '自治体FAQの原本が記録と異なります。')

  // Only Python's standard ZIP and XML readers are needed to decode the pinned
  // workbook. Read column C by reference, omit phonetic guides and answers.
  // Pass the file name as a separate argument. An XLSX streamed through a
  // synchronous stdin pipe can stall with concurrent child processes. Check
  // the bytes again in Python so a replacement between reads cannot slip by.
  const source = String.raw`
from io import BytesIO
import hashlib, json, sys, zipfile, xml.etree.ElementTree as tree
with open(sys.argv[1], 'rb') as f:
    data = f.read()
if hashlib.sha256(data).hexdigest() != sys.argv[2]:
    sys.exit('Municipal FAQ workbook changed during extraction')
with zipfile.ZipFile(BytesIO(data)) as book:
    strings = tree.fromstring(book.read('xl/sharedStrings.xml'))
    sheet = tree.fromstring(book.read('xl/worksheets/sheet1.xml'))
    rows = []
    for cell in sheet.findall('.//{*}c'):
        ref = cell.get('r')
        if ref[0] != 'C' or ref == 'C1':
            continue
        item = strings[int(cell.findtext('{*}v'))]
        texts = item.findall('{*}t') + item.findall('{*}r/{*}t')
        rows.append([int(ref[1:]), ''.join(t.text or '' for t in texts).strip()])
    print(json.dumps(rows))
`
  let column: [number, string][]
  try {
    column = JSON.parse(
      execFileSync('python3', ['-c', source, file, council.sha256], {
        encoding: 'utf8',
        timeout: 30000,
        stdio: ['ignore', 'pipe', 'pipe'],
      }),
    )
  } catch (cause) {
    throw new Error('自治体FAQのExcelから質問欄を抽出できませんでした（制限30秒）。', { cause })
  }
  assert.equal(digest(JSON.stringify(column)), council.columnSha256)

  return column
}
