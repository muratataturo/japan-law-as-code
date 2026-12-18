import assert from 'node:assert/strict'
import test from 'node:test'
import sources from '../data/provisions.json' with { type: 'json' }

import {
  catalogDifferences,
  checkRevisionHistory,
  explainCatalogChanges,
  parseListing,
  parseDocument,
  parseSnapshot,
} from '../scripts/source-format.ts'
import { parseCatalog, parseCatalogRow } from '../src/catalog.ts'
const data = parseSnapshot(sources)
const text = (act: keyof typeof sources.laws, num: string | number, p = 1) =>
  data.laws[act].articles[num].paragraphs[p].text

test('本則のみを抽出し項・号・ただし書を失わない', () => {
  assert.match(text('labor', 34), /六時間を超える.*四十五分.*八時間を超える.*一時間/)
  assert.match(text('labor', 34, 2), /ただし、当該事業場/)
  assert.match(text('civil', 900), /父母の一方のみ/)
  assert.match(text('civil', 4), /十八歳/)
})
test('条番号なし、枝番号、表、旧字体の法令を扱う', () => {
  assert.match(text('age', 'body'), /出生ノ日/)
  assert.match(text('workrules', '24_3', 3), /四日 ｜ 百六十九日から二百十六日まで ｜ 七日/)
  assert.match(text('holiday', 2), /成人の日 ｜ 一月の第二月曜日/)
  assert.match(text('special', '70_2_4'), /百十万円/)
})
test('索引の欠損可能な列を区別し、版違い・ID重複・不完全な取得を拒む', () => {
  const row = ['law', '法令', '番号', '分類', null, 'law_1', null, 'Act']
  assert.deepEqual(parseCatalogRow(row), row)
  assert.throws(() => parseCatalogRow([...row.slice(0, 5), 'other_1', ...row.slice(6)]))
  assert.throws(() => parseCatalogRow(row.slice(1)))
  assert.throws(() => parseCatalog([row, row].map((v) => JSON.stringify(v)).join('\n')))
  assert.throws(() => parseListing({ count: 2, total_count: 2, laws: [] }))
  assert.throws(() => parseListing({ count: 0, total_count: 2, laws: [] }))
})
test('e-Gov のツリーと保存した項に必要なフィールドを検査する', () => {
  const metadata = {
    law_info: { law_id: 'law', law_num: '番号' },
    revision_info: {
      law_title: '法令',
      repeal_status: 'None',
      amendment_enforcement_date: '2026-01-01',
      law_revision_id: 'law_1',
    },
  }
  const tree = { tag: 'Law', attr: { Lang: 'ja' }, children: ['本文'] }
  assert.equal(parseDocument({ ...metadata, law_full_text: tree }).law_full_text, tree)
  assert.throws(() => parseDocument({ ...metadata, law_full_text: { ...tree, children: [{ tag: 'Text' }] } }))
  assert.throws(() =>
    parseSnapshot({
      asOf: '2026-12-17',
      laws: { law: { articles: { 1: { paragraphs: { 1: { text: 42 } } } } } },
    }),
  )
})

test('索引の照合では状態の欠損を記録し、廃止や履歴 ID の変更と分ける', () => {
  const row = (status: string | null, revision = 'law_1') =>
    parseCatalogRow(['law', '法令', '番号', '分類', status, revision, null, 'Act'])
  const active = row('CurrentEnforced')
  assert.deepEqual(catalogDifferences([active], [row(null)]), {
    changed: [],
    statusMissing: ['law'],
    statusAvailable: [],
  })
  assert.deepEqual(catalogDifferences([row(null)], [active]).statusAvailable, ['law'])
  assert.deepEqual(catalogDifferences([active], [row('Repeal')]).changed, ['law'])
  assert.deepEqual(catalogDifferences([active], [row(null, 'law_2')]).changed, ['law'])
  assert.deepEqual(catalogDifferences([active], []).changed, ['law'])
  const next = row('PreviousEnforced', 'law_2')
  const describe = (a: (typeof active)[], b: (typeof active)[]) =>
    explainCatalogChanges(a, b, catalogDifferences(a, b).changed, new Set(['law']))
  assert.deepEqual(describe([active], [row(null)]), [])
  const [change] = describe([active], [next])
  assert.equal(change.selected, true)
  assert.equal(change.change, 'changed')
  assert.deepEqual(change.fields, [
    { field: 'status', before: 'CurrentEnforced', after: 'PreviousEnforced' },
    { field: 'revision', before: 'law_1', after: 'law_2' },
  ])
  assert.equal(describe([], [active])[0].change, 'added')
  assert.equal(describe([active], [])[0].change, 'removed')
})

test('履歴の取り違え、現行の重複、施行日のずれ、旧版の欠落を検出する', () => {
  const expected = {
    id: 'law',
    previous: 'law_earlier',
    currentAtCheck: 'law_now',
    from: '2026-12-18',
    priorStatus: 'PreviousEnforced',
  }
  const earlier = { law_revision_id: expected.previous, current_revision_status: expected.priorStatus }
  const current = {
    law_revision_id: expected.currentAtCheck,
    amendment_enforcement_date: expected.from,
    current_revision_status: 'CurrentEnforced',
  }
  const history = (...revisions: unknown[]) => ({ law_info: { law_id: 'law' }, revisions })
  checkRevisionHistory(history(earlier, current), expected)
  checkRevisionHistory(history(current), { ...expected, previous: null, priorStatus: null })
  for (const data of [
    null,
    { ...history(earlier, current), law_info: { law_id: 'other' } },
    history(current),
    history(earlier),
    history(earlier, current, current),
    history(earlier, { ...current, law_revision_id: 'law_wrong' }),
    history(earlier, { ...current, amendment_enforcement_date: '2026-12-19' }),
    history({ ...earlier, current_revision_status: null }, current),
  ])
    assert.throws(() => checkRevisionHistory(data, expected))
})
