import test from 'node:test'
import assert from 'node:assert/strict'
import { manoeuvreExamples as examples } from '../src/examples/manoeuvres.ts'
import { movementExamples, movementJourneys } from '../checks/manoeuvre-consult.ts'
import { inspectQuestion } from '../checks/compound-report.ts'
import { checkVariants } from '../checks/compound-variants.ts'
import { checkSignalTable, verifiedDistances, speedSource } from '../checks/signal-table.ts'
import { decide, getRule } from '../src/registry.ts'
import { signalScale } from '../src/rules/manoeuvres.ts'
import { start, answer, proposals, progress } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { clarify } from '../src/consult/clarify.ts'
import { begin } from '../src/consult/plan/index.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { manoeuvreIds } from '../src/router/manoeuvres.ts'
import { asOf } from '../src/source.ts'

const read = (q: string) => {
  const e = begin(q)
  return e.kind === 'dialog'
    ? [e.session.rule.id]
    : e.kind === 'plan'
      ? e.plan.items.map((p) => p.session.rule.id)
      : []
}
const guide = (q: string) => guidesFor(q).map((g) => g.id)
const facts = (rule: string, q: string) => proposals(getRule(rule)!, q, asOf)
const typed = (id: string, k: string, a: string) => readReply(getRule(id)!, k, {}, a, asOf)
test('合図・進路変更の147事例。後から残った8組の不要な入力を生の判定では拒否', () => {
  assert.equal(examples.length, 147)
  assert.equal(examples.filter((e) => e.kind === 'table').length, 34)
  assert.equal(examples.filter((e) => e.status === 'missing').length, 18)
  assert.equal(examples.filter((e) => e.status === 'invalid').length, 19)
  assert.equal(examples.filter((e) => e.status === 'review').length, 23)
  assert.equal(examples.filter((e) => e.id.includes('-old-')).length, 8)
  assert.deepEqual(new Set(examples.map((e) => e.rule)), manoeuvreIds)
  for (const e of examples) {
    const d = decide(e.rule, e.facts)
    assert.equal(d.status, e.status, e.id)
    for (const [k, v] of Object.entries(e.expected)) assert.equal(d.values[k], v, e.id)
    if (['invalid', 'missing', 'review'].includes(d.status)) assert.deepEqual(d.values, {}, e.id)
    assert.notEqual(d.status, 'met', e.id)
    for (const step of d.steps)
      assert.equal(new Set(step.refs).size, step.refs.length, e.id + ' ' + step.label)
  }
})
test('法定の時間と距離。速度1〜120の全点で換算と単位を確認。36km/hだけ同じ', () => {
  for (let speed = 1; speed <= 120; speed++) {
    const d = decide('sigscale', { signalSpeed: speed })
    const c = signalScale(speed)
    assert.equal(d.status, 'calculated')
    assert.deepEqual(d.values, c)
    assert.equal(c.distanceTenths, Math.round((speed * 30) / 3.6))
    assert.equal(c.timeTenths, Math.floor(1080 / speed + 0.5))
    assert.equal(c.relation, speed === 36 ? 'equal' : speed < 36 ? 'shorter' : 'longer')
  }
  for (const x of [0, -1, 121, 1.2, Number.NaN, Infinity, Number.MAX_SAFE_INTEGER, '60km/h', '60']) {
    const d = decide('sigscale', { signalSpeed: x })
    assert.equal(d.status, 'invalid', String(x))
    assert.deepEqual(d.values, {})
  }
  assert.equal(decide('siglane', { signalLane: 'right' }).values.seconds, 3)
  assert.deepEqual(decide('sigturn', { indicatorTurn: 'uturn' }).values, {
    origin: 'return',
    metres: 30,
    side: 'right',
  })
  assert.equal(decide('sigturn', { indicatorTurn: 'outRight' }).values.origin, 'place')
  assert.equal(decide('sigturn', { indicatorTurn: 'right' }).values.origin, 'edge')
})
test('佐賀県警の距離表。途中の丸めの影響と、見出し・丸め・単位・行数・原本変更の検出', () => {
  const html =
    '<table>' +
    [
      ['進行速度', '１秒間に進む距離', '３秒間に進む距離（安全な車間距離）'],
      ['40km/h', '11.11m', '33.33m'],
      ['50km/h', '13.89m', '41.67m'],
      ['60km/h', '16.67m', '50.01m'],
    ]
      .map((row) => '<tr>' + row.map((c) => '<td><p>' + c + '</p></td>').join('') + '</tr>')
      .join('') +
    '</table>'
  const checked = checkSignalTable(html)
  assert.deepEqual(
    checked.map((r) => r.differenceCm),
    [0, 0, 1],
  )
  assert.deepEqual(
    checked.map((r) => r.distanceTenths),
    [333, 417, 500],
  )
  for (const changed of [
    html + html,
    html.replace('進行', '制限'),
    html.replace('50.01m', '50.00m'),
    html.replace('40km/h', '40km'),
    html.replace('11.11m', '11.110m'),
    html.replace('</table>', '<tr></tr></table>'),
  ])
    assert.throws(() => checkSignalTable(changed))
  assert.throws(() => verifiedDistances(new Uint8Array(speedSource.bytes)))
  assert.throws(() => verifiedDistances(new Uint8Array(1)))
})
test('速度を条件として読み取れないときは空欄のまま。選択肢・数値と文章の入力を分離', () => {
  for (const speed of ['時速６０キロ', '60km/h', '毎時60km', '時速六十キロ'])
    assert.equal(facts('sigscale', speed + 'で合図の3秒は何m進みますか？').signalSpeed, 60, speed)
  for (const speed of [
    '制限速度60km/h',
    '制限時速60キロ',
    '時速60.1km',
    '時速6,000km',
    '時速60〜80キロ',
    '時速30か50km',
    '時速60キロと毎時70キロ',
    '時速50km以上',
    '時速60キロ以下',
    '時速60mph',
    '時速-60km',
    '時速0600km',
    '時速120kmから減速',
    '時速60kmくらい',
    '秒速60m',
    '1秒60m',
    '121km/h',
    '0km/h',
    '約60km/h',
  ])
    assert.equal(facts('sigscale', speed + 'で合図の3秒は何m進みますか？').signalSpeed, undefined, speed)
  for (const raw of ['時速60km', '６０キロ', '六十', '60km/h', '60'])
    assert.deepEqual(typed('sigscale', 'signalSpeed', raw), { kind: 'answer', value: 60 })
  for (const raw of ['60.2', '121', '1.5km', '時速30か50km', '制限速度60キロ', '0'])
    assert.equal(typed('sigscale', 'signalSpeed', raw).kind, 'error', raw)
})
test('前提を直すと不要な項目が消え、禁止や例外のどちらにも古い値が残らない', () => {
  const lane = start(getRule('lanechange')!, '', {
    lanePurpose: 'reason',
    laneDanger: 'clear',
    laneLine: 'yellow',
    laneException: 'blocked',
  })
  assert.equal(progress(lane).decision.values.reason, 'blocked')
  const dangerous = answer(lane, 'laneDanger', 'danger')
  assert.deepEqual(dangerous.facts, { lanePurpose: 'reason', laneDanger: 'danger' })
  assert.equal(progress(dangerous).decision.status, 'unmet')
  assert.equal(progress(answer(dangerous, 'laneDanger', 'clear')).key, 'laneLine')
  assert.deepEqual(answer(lane, 'lanePurpose', 'idle').facts, { lanePurpose: 'idle' })
  assert.equal(answer(lane, 'laneLine', 'none').facts.laneException, undefined)
  for (const laneLine of ['center', 'ahead', 'other']) {
    const d = progress(answer(lane, 'laneLine', laneLine)).decision
    assert.equal(d.status, 'review')
    assert.deepEqual(d.values, {})
  }
  const t = start(getRule('turnpath')!, '', { turnPlace: 'right', turnArrows: 'plain', turnStreet: 'one' })
  assert.equal(progress(t).decision.values.approach, 'right')
  assert.deepEqual(answer(t, 'turnPlace', 'circle').facts, { turnPlace: 'circle' })
  const marked = answer(t, 'turnArrows', 'arrows')
  assert.equal(marked.facts.turnStreet, undefined)
  assert.equal(progress(marked).decision.values.approach, 'marked')
  const f = start(getRule('laneassist')!, '', { followMove: 'cross', followSign: 'seen', followAbrupt: 'no' })
  assert.equal(progress(f).decision.values.duty, 'protect')
  const none = answer(f, 'followSign', 'none')
  assert.equal(none.facts.followAbrupt, undefined)
  assert.equal(progress(none).decision.values.duty, 'none')
  assert.deepEqual(answer(f, 'followMove', 'ordinary').facts, { followMove: 'ordinary' })
})
test('分岐で聞いた項目だけを解釈。黄の二重線・工事・標識・方向を区別', () => {
  for (const [id, key, raw, value] of [
    ['sigturn', 'indicatorTurn', '交差点で右折', 'right'],
    ['sigturn', 'indicatorTurn', 'Uターン', 'uturn'],
    ['sigturn', 'indicatorTurn', '左折して駐車場へ', 'outLeft'],
    ['siground', 'ringExit', '２つ目', 'later'],
    ['lanechange', 'laneLine', '白と黄で自分側は黄色', 'parallel'],
    ['lanechange', 'laneLine', '中央線', 'center'],
    ['lanechange', 'laneException', '工事で通れない', 'blocked'],
    ['lanechange', 'laneException', '右折の準備', 'normal'],
    ['turnpath', 'turnStreet', '一方通行ではない', 'two'],
    ['laneassist', 'followSign', '手で合図した', 'seen'],
    ['laneassist', 'followAbrupt', '必要ない', 'no'],
  ])
    assert.deepEqual(typed(id, key, raw), { kind: 'answer', value }, raw)
  for (const [id, key, raw] of [
    ['sigturn', 'indicatorTurn', '右折'],
    ['lanechange', 'laneException', '工事ではない'],
    ['lanechange', 'laneLine', '黄色'],
    ['laneassist', 'followSign', '多分出した'],
  ])
    assert.equal(typed(id, key, raw).kind, 'error', raw)
})
test('出口を比較するか一つに決められないかを区別。曲がった先の一方通行も流用しない', () => {
  for (const [word, expected] of [
    ['最初と二番目の出口', 'both'],
    ['1つ目と2つ目の出口', 'both'],
    ['第1出口と第3出口', 'both'],
    ['最初の出口を過ぎたとき', 'later'],
    ['1つ目の出口ではないとき', 'later'],
    ['1つ目の出口', 'first'],
    ['第3出口', 'later'],
    ['入った直後', 'first'],
    ['1つ目か2つ目の出口', undefined],
    ['出口は未確認', undefined],
  ] as const)
    assert.equal(facts('siground', '環状交差点の' + word + 'での合図はいつ？').ringExit, expected, word)
  for (const q of [
    '交差点を右折して一方通行に入る',
    '交差点を右折する先は一方通行の道',
    '一方通行道路へ右折する交差点',
  ])
    assert.equal(facts('turnpath', q).turnStreet, undefined, q)
  assert.equal(facts('turnpath', '一方通行から交差点を右折').turnStreet, 'one')
})

test('後続車の危険と自分側の黄線。否定、別の運転者、矛盾を勝手に許容や例外にしない', () => {
  const travel = (q: string) => facts('lanechange', '必要な車線変更です。' + q + '。進路変更できますか？')
  assert.equal(travel('後続車はいない').laneDanger, 'clear')
  assert.equal(travel('後続車に急ブレーキをかけさせるおそれはない').laneDanger, 'clear')
  assert.equal(travel('後続車に急ブレーキをかけさせるおそれがある').laneDanger, 'danger')
  for (const q of [
    '後続車はいないかもしれません',
    '後続車がいないとは言えない',
    '後続車を見たが私が急ブレーキをかける必要はない',
    '後続車に急な操作をさせるおそれがないわけではない',
    '後続車はいないですか',
    '後続車に急ブレーキをかけさせる必要はないが急ハンドルは必要',
  ])
    assert.equal(travel(q).laneDanger, undefined, q)
  for (const [a, b] of [
    ['後続車なし', '後方の車に急ブレーキをかけさせるおそれがある'],
    ['後続車に急な操作をさせるおそれはない', '後続車は急ハンドルが必要'],
    ['後続車がいない', '後ろから車が接近している'],
  ])
    for (const q of [a + '、しかし' + b, b + '。' + a]) assert.equal(travel(q).laneDanger, undefined, q)
  for (const q of [
    '自車側は白。同方向に黄色い実線があります',
    '白と黄の線で自車側は黄色ではない。同方向の実線',
    '自分の通行帯は白側。同方向の黄色い線',
    '現在は白の実線を走り、先に同方向の黄色い線',
    '同方向の黄色い線は見えない',
  ])
    assert.equal(travel(q).laneLine, undefined, q)
  assert.equal(travel('白と黄で自車側が黄色').laneLine, 'parallel')
  assert.equal(travel('同方向の黄色い線。工事だが自分の車線は通れる').laneException, undefined)
  assert.equal(travel('工事で隣の車線が通れない。同方向の黄色い線').laneException, undefined)
  const front = (q: string) =>
    facts('laneassist', '前の車が交差点で右折のために中央に寄る。' + q + '。後ろの私は譲る必要がある？')
  for (const q of [
    '合図をした。急ブレーキが不要だが急ハンドルが必要',
    '急ハンドルが必要だが急ブレーキは不要',
    '急操作は必要ですか',
  ])
    assert.equal(front(q).followAbrupt, undefined, q)
  for (const q of [
    '合図をしたか覚えてない',
    '合図をしたかは不明',
    '合図を出したのか',
    '合図をしていなかった',
    '合図した。合図なし',
  ])
    assert.equal(front(q).followSign, undefined, q)
})
test('曖昧な線・動作・ロータリーから案内と質問へ。対象外に普通車の条件を補わない', () => {
  for (const [q, expected] of [
    ['ウインカーはいつ', ['sigturn', 'siglane', 'sigturn', 'siground', 'siglane,sigturn,sigscale']],
    ['黄色い線', ['lanechange', 'passcentre', 'lanechange']],
    ['駅前ロータリーのウインカーはいつ？', ['siground', 'sigturn']],
  ] as const) {
    const c = clarify(q)!
    assert.equal(c.subject, 'road')
    assert.deepEqual(
      c.options.map((o) => {
        const ids = read(o.question)
        return (ids.length ? ids : guide(o.question)).join(',')
      }),
      expected,
    )
  }
  for (const q of [
    '普通車で手を挙げたい',
    '野球のコーチの手の合図で走る',
    '自転車の手信号で右折するには？',
    '特定小型原付の右折の合図はいつ？',
    '原付の二段階右折でウインカーを出す時期は？',
    'アメリカで車線変更する何秒前に合図？',
    '左折のウインカーを出さない違反は何点？',
    '車のウインカーが故障。右折してもよい？',
    'ハザードで車線変更を知らせていい？',
    '後退灯の球切れを交換したい',
    '黄色い縁石のそばに車を駐車できますか',
    '車線変更時の物損事故での過失割合は？',
    '点字ブロックの黄色い線は何のため？',
    'ダンスでのターンは手の合図から？',
    '交差点で警察官の手信号が出ていたらどうする？',
  ])
    assert.deepEqual(
      read(q).filter((id) => manoeuvreIds.has(id)),
      [],
      q,
    )
  assert.ok(guide('自転車の右折で手の合図はどんな方法？').includes('bike-hand-sign'))
  assert.deepEqual(read('普通車の右折はどっちの側に寄れば良いですか？'), ['turnpath'])
})
test('70件の自然文から145の論点と入力247欄を確認。未確定85欄には推測値を入れない', () => {
  const results = movementExamples.map((x) => inspectQuestion(x))
  assert.equal(results.length, 70)
  for (const r of results) assert.ok(r.match, r.question)
  assert.deepEqual(
    movementJourneys.map((j) => j.question),
    movementExamples.map((x) => x.question),
  )
  assert.equal(
    movementJourneys.reduce((a, j) => a + j.cases.length, 0),
    145,
  )
  const fields = results.flatMap((r) => r.fieldChecks)
  assert.equal(fields.length, 247)
  assert.equal(fields.filter((f) => f.expected === null).length, 85)
  const v = movementExamples.map((x) => checkVariants(x.question))
  assert.equal(
    v.reduce((a, r) => a + r.rows.length, 0),
    358,
  )
  for (const r of v) assert.equal(r.matched, r.rows.length)
})

import { sagaTable, sagaDelivery, sagaSize } from '../scripts/saga-cache.ts'
test('佐賀県警のURL・末尾コメント・実在する日時だけを識別し、数値・追記・余白の変更まで除外しない', () => {
  const block = (stamp: string) =>
    '33.33m\n</html>\n<!-- cache datetime:' + stamp + ', cache file name:koutsu/jikoboshi/_6705.html --> '
  const src = block('2026/12/27 15:38:20')
  const digest = (s: string, url = sagaTable) => sagaDelivery(url, Buffer.from(s))
  const base = digest(src)
  assert.ok(base)
  assert.equal(digest(block('2028/02/29 23:59:59')), base)
  for (const t of [
    '2026/02/29 15:38:20',
    '2026/12/27 24:00:00',
    '2026/12/27 15:60:20',
    '2026/12/27 15:38:20 UTC',
    '2026/12/7 5:08:00',
  ])
    assert.equal(digest(block(t)), undefined)
  for (const s of [
    src + ' ',
    src + '\n',
    src + src,
    src + '注',
    src.replace('6705', '6704'),
    src.replace('</html>', '</body>'),
    src.replace(' datetime', '  datetime'),
  ])
    assert.equal(digest(s), undefined)
  for (const s of [
    '\uFEFF' + src,
    src.replace('33.33m', '33.34m'),
    src.replace('33.33m', '33.33m '),
    src.replace('33.33m', '33.33秒'),
  ])
    assert.notEqual(digest(s), base)
  assert.equal(digest(src, sagaTable + '?x'), undefined)
  assert.equal(digest(src, sagaTable.replace('police', 'www')), undefined)
})

test('佐賀県警の配信時刻コメントなしの例外は照合済みの全21576バイトだけ', () => {
  const hash = 'd85677947ff068baced1eddc5f8f03434c9844bf06f3f11480281801fddb3fd8'
  assert.equal(sagaSize(21576, hash), true)
  assert.equal(sagaSize(21576, hash.replace('d', 'a')), false)
  assert.equal(sagaSize(21575, hash), false)
  assert.equal(sagaSize(21577, hash), false)
  assert.equal(sagaSize(speedSource.bytes, speedSource.sha256), true)
  const altered = Buffer.from(' '.repeat(21576 - 8) + '</html>\n')
  assert.equal(sagaDelivery(sagaTable, altered), undefined)
  assert.throws(() => verifiedDistances(altered))
})
