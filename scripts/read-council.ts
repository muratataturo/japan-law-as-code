import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { council } from '../checks/external/municipal.ts'
import { digest } from '../checks/external/sampling.ts'
export function councilQuestions(bytes: Uint8Array): [number, string][] {
  assert.equal(digest(bytes), council.sha256)

  // Only Python's standard ZIP and XML readers are needed to decode the pinned
  // workbook. Read column C by reference, omit phonetic guides and answers.
  const source = String.raw`
from io import BytesIO
import json, sys, zipfile, xml.etree.ElementTree as tree
with zipfile.ZipFile(BytesIO(sys.stdin.buffer.read())) as book:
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
  const column = JSON.parse(execFileSync('python3', ['-c', source], { input: bytes, encoding: 'utf8' }))
  assert.equal(digest(JSON.stringify(column)), council.columnSha256)

  return column
}
