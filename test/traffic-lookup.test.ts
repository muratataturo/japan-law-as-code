import assert from 'node:assert/strict'
import test from 'node:test'
import { trafficLookup } from '../src/consult/traffic-lookup.ts'
import {
  initialLookup,
  trafficRow,
  issueTraffic,
  verifyTraffic,
  type LookupRequest,
  type TrafficRecord,
} from '../src/traffic-record.ts'
import {
  findTrafficEntry,
  pointEntries,
  rateEntries,
  roadTables,
  tariffAt,
  vehicleCodes,
} from '../src/traffic-grid.ts'
import { digest } from '../src/receipt.ts'
import { verifyFile } from '../src/check-log.ts'
const group = '年収5000万円の会社員の税金と、普通車の無灯火と泥はね運転の反則金と点数をそれぞれ知りたい'
function lookup(q: string, ids: string[] = []) {
  const result = trafficLookup(q, ids)
  assert.ok(result, q)
  return result
}
test('施行令と警視庁の種別名を質問する。表の対応は確認済みの組だけを採用する', () => {
  let tally = 0
  const ask = (q: string) => lookup('普通車の' + q + 'の反則金と基礎点数は？')
  for (const e of rateEntries) {
    for (const name of [e.name, ...(e.police ? [roadTables.police.fines.rows[e.police - 1][0]] : [])]) {
      const data = ask(name)
      assert.equal(data.slots.length, 1, name)
      assert.deepEqual(data.slots[0].codes, [e.code], name)
      assert.equal(data.slots[0].exact, true)
      tally++
    }
  }
  for (const e of pointEntries) {
    for (const name of [e.name, ...e.police.map((k) => roadTables.police.points.rows[k - 1][0])]) {
      const data = ask(name)
      assert.equal(data.slots.length, 1, name)
      const chosen = findTrafficEntry(data.slots[0].codes[0])!
      assert.ok(
        'group' in chosen
          ? vehicleCodes.some((v) => tariffAt(chosen, v).points?.code === e.code)
          : chosen.code === e.code,
        name,
      )
      tally++
    }
  }
  assert.equal(tally, 451)
})
test('109種別 × 6車種。除外・通行制限と反則金を区別し、原表の欄と照合する', async () => {
  let excluded = 0,
    motorway = 0,
    fees = 0,
    linked = 0
  for (const e of rateEntries)
    for (const v of vehicleCodes) {
      const item = { code: e.code, codes: [e.code], vehicle: v }
      const record = await issueTraffic({
        items: [item],
        criminal: 'none',
        readTariff: true,
        truncated: false,
      })
      const row = record.record.rows[0]
      const ref = tariffAt(e, v)
      assert.equal(row.entry?.name, e.name)
      assert.equal(await verifyTraffic(record), 'match')
      if (row.status === 'excluded' || row.status === 'motorway') {
        assert.ok(!('yen' in row) && !('points' in row))
        if (row.status === 'excluded') {
          assert.ok(ref.excluded)
          excluded++
        } else {
          assert.ok(ref.restricted)
          motorway++
        }
        continue
      }
      assert.equal(row.status, 'tariff')
      assert.equal(row.yen, ref.source?.yen)
      assert.ok(row.yen > 0)
      const p = row.source.police
      if (p) {
        const cells = roadTables.police[p.kind].rows[p.row - 1]
        assert.equal(row.yen, Number(cells[p.column - 1]) * 1000)
      }
      fees++
      if (row.points) {
        linked++
        assert.equal(row.points.points, ref.points?.points)
      }
      if (v === 'bike') assert.equal(row.points, undefined)
    }
  assert.deepEqual(
    { fees, linked, excluded, motorway },
    { fees: 544, linked: 444, excluded: 88, motorway: 22 },
  )
})
test('点数表132行を直接参照し、警視庁表がある場合は列を照合する。勝手に反則金を埋めない', async () => {
  for (const e of pointEntries) {
    const item = {
      code: e.code,
      codes: [e.code],
      ...(e.name === '座席ベルト装着義務違反' ? { seat: 'front' as const } : {}),
    }
    const log = await issueTraffic({ items: [item], criminal: 'none', readTariff: true, truncated: false })
    const row = log.record.rows[0]
    assert.equal(row.status, 'points')
    assert.equal(row.points.points, e.points)
    assert.equal(row.points.part, e.part)
    assert.equal(row.points.row, e.row)
    assert.deepEqual(
      row.points.police.map((x) => x.row),
      e.police,
    )
    for (const p of row.points.police) assert.equal(p.points, row.points.points)
    assert.equal('yen' in row, false)
    assert.equal(await verifyTraffic(log), 'match')
  }
})
test('年収と2つの違反。原表の行、警視庁の行番号、欠けている点数、自由記述を含まないこと', async () => {
  const source = lookup(group, ['salary'])
  const saved = await issueTraffic(initialLookup(source))
  assert.equal(await verifyTraffic(saved), 'match')
  assert.deepEqual(await verifyFile(saved, 'test'), { kind: 'traffic', result: 'match' })
  const [a, b] = saved.record.rows
  assert.equal(a.status, 'tariff')
  assert.equal(b.status, 'tariff')
  assert.deepEqual([a.yen, a.points?.points, a.source.police?.row, a.source.police?.column], [6000, 1, 56, 3])
  assert.deepEqual(
    [b.yen, b.points?.points, b.source.police?.row, b.source.police?.column],
    [6000, undefined, 66, 3],
  )
  assert.ok(!('points' in b))
  assert.doesNotMatch(JSON.stringify(saved), /年収|5000万|会社員|それぞれ知りたい/)
  assert.deepEqual(saved, await issueTraffic(initialLookup(lookup('普通車の無灯火と泥はね運転の反則金は？'))))
})
test('車種の切替、行の中の車名、車種が不明な場合、既存の個別判定が受け持つ問', () => {
  for (const [q, vs] of [
    ['普通車の無灯火と泥はね運転、自転車の並進禁止違反でそれぞれ何点？', ['car', 'car', 'bike']],
    ['普通車の無灯火と自転車の無灯火の反則金は？', ['car', 'bike']],
    ['普通車と大型車の無灯火で反則金は？', [undefined]],
    ['無灯火と普通車の泥はね運転は何点？', [undefined, 'car']],
    ['友人の普通車の定員外乗車。反則金は？', [undefined]],
    ['原動機付自転車の無灯火の反則金は？', [undefined]],
    ['自転車制動装置不良違反で反則金はいくら？', [undefined]],
    ['自転車道通行義務違反の反則金は？', [undefined]],
    ['自転車で一方通行を逆走したら何点？', ['bike']],
    ['普通車ではない。無灯火の反則金は？', [undefined]],
    ['軽自動車の無灯火で何点？', ['car']],
    ['無灯火の反則金と点数は一般原付なら？', ['moped']],
  ] as const)
    assert.deepEqual(
      lookup(q).slots.map((s) => s.vehicle),
      vs,
      q,
    )
  assert.equal(trafficLookup('横断歩行者等妨害等の点数は？', ['walkrate']), undefined)
  assert.equal(trafficLookup('免許証不携帯の点数は？', ['licfine']), undefined)
  assert.equal(trafficLookup('普通車で通行帯違反は何点？', ['bandrate']), undefined)
  assert.deepEqual(
    lookup('信号無視の点数と通行禁止違反の反則金は？', ['sigrate']).slots.map((x) => x.label),
    ['通行禁止違反'],
  )
  assert.deepEqual(
    lookup('無灯火ではなく、泥はね運転の反則金は？').slots.map((x) => x.label),
    ['泥はね運転'],
  )
})
test('近い言葉は選ぶ前に金額を出さない。警音器の2種類と駐車の8種類を区別する', () => {
  for (const [q, n] of [
    ['クラクションの反則金は？', 2],
    ['初心者マークの車に幅寄せしたら何点？', 2],
    ['あおり運転の点数は？', 2],
    ['駐車違反の点数と金額は？', 8],
    ['自転車でライトをつけ忘れた。青切符はいくら？', 1],
  ] as const) {
    const item = initialLookup(lookup(q)).items[0]
    assert.equal(item.codes.length, n, q)
    assert.equal(item.code, undefined)
    assert.equal(trafficRow(item, false).status, 'choice')
  }
  const [horn] = initialLookup(lookup('普通車のクラクション違反は何点？')).items
  assert.deepEqual(
    horn.codes.map((code) => {
      const row = trafficRow({ ...horn, code }, false)
      assert.equal(row.status, 'tariff')
      return [row.entry?.name, row.yen, row.points?.points]
    }),
    [
      ['警音器吹鳴義務違反', 6000, 1],
      ['警音器使用制限違反', 3000, undefined],
    ],
  )
})

test('後部座席は道路も確認し、一般道で1点を流用しない', () => {
  for (const [q, result] of [
    ['後部座席', 'seat'],
    ['後部座席と前席', 'seat'],
    ['一般道で後部座席', 'rear-local'],
    ['高速道路で後部座席', 'points'],
    ['助手席', 'points'],
    ['運転席', 'points'],
  ] as const) {
    const [a] = initialLookup(lookup(q + 'のシートベルトは何点？')).items
    const row = trafficRow({ ...a, code: a.codes[0] }, false)
    assert.equal(row.status, result, q)
    if (row.status === 'points') assert.equal(row.points.points, 1)
    else assert.ok(!('points' in row))
  }
})
test('刑事罰の金額と原表を混同せず、例外がある相談で数値を出さない', async () => {
  for (const [q, key] of [
    ['15歳の自転車で無灯火。反則金は？', 'minor'],
    ['酒気帯び無灯火の点数と罰金は？', 'drink'],
    ['免停中の無灯火は何点？', 'licence'],
    ['同時に無灯火と急ブレーキ禁止違反で反則金はいくら？', 'combined'],
    ['自転車の無灯火で事故を起こした。点数は？', 'injury'],
    ['電動キックボードの無灯火は何点？', 'other'],
    ['普通車の無灯火の罰金は？', undefined],
  ] as const) {
    const request = initialLookup(lookup(q))
    assert.equal(request.restriction, key, q)
    const log = await issueTraffic(request)
    assert.ok(log.record.note)
    for (const row of log.record.rows) {
      assert.equal(row.status, 'held')
      assert.ok(!('yen' in row) && !('points' in row))
    }
    assert.equal(await verifyTraffic(log), 'match')
    if (key === undefined)
      assert.equal((await issueTraffic({ ...request, readTariff: true })).record.rows[0].status, 'tariff')
  }
  const bike = await issueTraffic(initialLookup(lookup('16歳の自転車の無灯火はいくら？')))
  const row = bike.record.rows[0]
  assert.equal(row.status, 'tariff')
  assert.equal(row.yen, 5000)
  assert.ok(!row.points)
})
test('管轄、年、納付方法、商品価格、任意保険、技能試験、明示的な除外を誤読しない', () => {
  const unrelated = [
    '無灯火ではなく遺産相続の税金はいくら？',
    '昨年の無灯火の反則金はいくら？',
    '平成29年の無灯火違反は何点？',
    '2026年3月の自転車の無灯火は青切符何円？',
    '米国の無灯火はいくら？',
    'フランスで駐車違反の点数は？',
    'ゲームの無灯火で何点？',
    '無灯火を英訳。反則金とは？',
    '無灯火の反則金を納付する方法は？',
    '無灯火の反則金の納付期限はいつ？',
    '無灯火の点数は不要です',
    '無灯火の反則金は聞いていない',
    '無灯火の反則金はいりません',
    '無灯火の反則金を払い忘れて再発行したい',
    '開けたドアで事故を起こした。過失割合と修理費はいくら？',
    'シートベルトの車を買いたい。金額は？',
    'シートベルト交換の金額が知りたい',
    'クラクションが壊れたので交換したい。いくら？',
    'シートベルトで保険料の割引はいくら',
    'シートベルトの過失割合はいくら',
    '無灯火の点数はいつ消えるの？',
    '免許更新、無灯火があれば手数料はいくら？',
    '反則金はいらない。無灯火になる時間は？',
    '採点アプリでシートベルトをしたら何点？',
    '一方通行 方向の変え方',
    '自転車無灯火の違反金をクレジットカードで払える？',
    'あおり運転をされた。損害賠償はいくら？',
    '無保険の点数で生命保険料はいくら？',
    '兵庫県の無灯火の検挙件数は？',
    '無灯火で検挙されたら何点で免停になるの？',
    'チャイルドシートはいくらで買える？',
    'チャイルドシートの補助金はいくら？',
    'シートベルトで減点、教習所の試験に落ちる？',
    '自転車ライトの点数を楽天で調べたい',
  ]
  for (const q of unrelated) assert.equal(trafficLookup(q), undefined, q)
})
test('選択の上限と途中記録、複数行を保存する。検証時は全項目を再生成する', async () => {
  const long = lookup(
    rateEntries
      .slice(0, 25)
      .map((e) => e.name)
      .join('、') + 'の点数は？',
  )
  assert.equal(long.slots.length, 12)
  assert.ok(long.truncated)
  const log = await issueTraffic(initialLookup(long))
  assert.equal(await verifyTraffic(log), 'match')
  const request = initialLookup(lookup('無灯火とクラクションと後部座席のシートベルトの反則金を教えて'))
  const second = await issueTraffic(request)
  assert.equal(await verifyTraffic(second), 'match')
  assert.deepEqual(
    second.record.rows.map((x) => x.status),
    ['vehicle', 'choice', 'choice'],
  )
  const saved = await issueTraffic(initialLookup(lookup(group)))
  const alter = (f: (r: TrafficRecord) => void) => {
    const x = structuredClone(saved)
    f(x)
    return x
  }
  for (const invalid of [
    alter((x) => (x.record.request.items[0].vehicle = 'large')),
    alter((x) => Object.assign(x.record.rows[0], { yen: 1234 })),
    alter((x) => Object.assign(x.record.rows[1], { points: 0 })),
    alter((x) => Object.assign(x.record.rows[1].entry!, { link: 'https://example.com' })),
    alter((x) => x.record.rows.reverse()),
    alter((x) => Object.assign(x.record.sources, { order: 'https://example.com' })),
    alter((x) => Object.assign(x.record, { extra: true })),
    alter((x) => (x.record.request.restriction = 'combined')),
  ]) {
    assert.equal(await verifyTraffic(invalid), 'modified')
    invalid.sha256 = await digest(invalid.record)
    assert.equal(await verifyTraffic(invalid), 'mismatch')
  }
  const old = alter((x) => (x.record.revision = 'old'))
  old.sha256 = await digest(old.record)
  assert.equal(await verifyTraffic(old), 'version')
  for (const invalid of [
    null,
    [],
    {},
    { ...saved, extra: 1 },
    { ...saved, format: 'x' },
    { ...saved, sha256: 'broken' },
  ])
    assert.equal(await verifyTraffic(invalid), 'invalid')
  for (const invalid of [
    { items: [] },
    { items: [{ codes: ['f18-16'], code: 'f18-26' }] },
    { items: [{ codes: ['f18-26', 'f18-26'] }] },
    { items: [{ codes: ['f18-16'], seat: 'street' }] },
    { items: [{ codes: ['fake'] }] },
    { restriction: 'constructor' },
    { items: [{ codes: ['f18-26'], vehicle: '__proto__' }] },
    { items: [{ codes: ['f18-26'], q: 'x' }] },
    { readTariff: false },
    { truncated: true },
    { criminal: 'maybe' },
    { question: 'x' },
  ])
    await assert.rejects(issueTraffic({ ...request, ...invalid } as LookupRequest))
})

test('公表する質問32件で、行の順序、個別の判定、表示しない例を照合する', async () => {
  const { trafficPrompts, inspectTrafficPrompts, runTrafficPrompt } =
    await import('../checks/traffic-prompts.ts')
  const rows = inspectTrafficPrompts()
  assert.equal(rows.length, 32)
  assert.equal(new Set(rows.map((row) => row.p.id)).size, rows.length)
  for (const row of rows) {
    assert.ok(row.ok, row.p.title)
    assert.deepEqual(row.p.expected, row.actual)
    if (row.request) assert.equal(await verifyTraffic(await issueTraffic(row.request)), 'match')
    if (row.p.expected.length) {
      assert.equal(runTrafficPrompt({ ...row.p, expected: [] }).ok, false)
    } else assert.equal(runTrafficPrompt({ ...row.p, expected: trafficPrompts[0].expected }).ok, false)
  }
  const first = rows[0].p
  assert.equal(runTrafficPrompt({ ...first, expected: first.expected.slice().reverse() }).ok, false)
  assert.equal(runTrafficPrompt({ ...first, rules: ['wrong'] }).ok, false)
  assert.equal(runTrafficPrompt({ ...first, restriction: 'minor' }).ok, false)
  for (const alter of [
    { state: 'excluded' as const },
    { vehicle: 'bike' as const },
    { codes: ['p1-1-4'] },
    { yen: 5000 },
    { points: 2 },
  ]) {
    const expected = first.expected.slice()
    expected[0] = { ...expected[0], ...alter }
    assert.equal(runTrafficPrompt({ ...first, expected }).ok, false)
  }
})
test('指定通行区分とバスや牽引の通行帯、放置違反金の相談は個別の表を二重に開かない', () => {
  for (const [q, ids] of [
    ['交差点で指定された通行区分違反、いくら？', ['arrowrate']],
    ['バス優先通行帯違反は何点？', ['priorityrate']],
    ['けん引自動車本線車道通行帯違反で何円になりますか', ['towrate']],
    ['牽引自動車の本線車道の通行帯違反なら何点？', ['towrate']],
    ['けん引車の本線車道通行帯違反の反則金はいくら？', ['towrate']],
    ['放置駐車違反で車の使用者が納める放置違反金はいくら？', ['parkamount']],
    [
      '放置違反金と反則金をどちらも納めたときの還付条件と、放置駐車の使用制限で車を使えなくなる回数基準を教えて',
      ['parkcredit', 'parkuse'],
    ],
  ] as const)
    assert.equal(trafficLookup(q, ids), undefined, q)
})

test('年齢の単位・同乗者の年齢・事故の否定を切り分け、原文と条項の変更も検出する', async () => {
  for (const who of [
    '二十歳',
    '三十五歳',
    '四十歳',
    '5歳の子を乗せた',
    '15歳の同乗者が同乗',
    '事故なし、飲酒なしの',
  ])
    assert.equal(lookup(who + '普通車の無灯火の反則金は？').restriction, undefined, who)
  for (const who of ['十五歳', '五歳', '１５才', '中学生', '十六歳未満', '16歳未満'])
    assert.equal(lookup(who + 'の自転車で無灯火、反則金はいくら？').restriction, 'minor', who)
  assert.equal(lookup('15歳の子どもが自転車で無灯火の時の反則金は？').restriction, 'minor')
  const record = await issueTraffic(initialLookup(lookup('普通車の無灯火の反則金は？')))
  const person = record.record.provisions.find((p) => p.key === 'traffic.125.2')!
  assert.match(person.text, /十六歳/)
  person.text = '変更後'
  record.sha256 = await digest(record.record)
  assert.equal(await verifyTraffic(record), 'mismatch')
})
