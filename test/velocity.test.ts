import test from 'node:test'
import assert from 'node:assert/strict'
import { decide, getRule } from '../src/registry.ts'
import { speedRow, speedBands, speedInactive } from '../src/rules/velocity.ts'
import { velocityRequest } from '../src/router/velocity.ts'
import { speedConflict, speedFacts, speedReplies } from '../src/consult/velocity.ts'
import { readRequests } from '../src/consult/plan/requests.ts'
import { readReply } from '../src/consult/reply.ts'
import { acceptsText } from '../src/consult/fields.ts'
import { velocityExamples } from '../src/examples/velocity.ts'
import { issue, digest, replay } from '../src/receipt.ts'
import { inspectQuestion } from '../checks/compound-report.ts'
import { checkVariants } from '../checks/compound-variants.ts'
import { velocityExamples as queries, velocityJourneys } from '../checks/velocity-consult.ts'
import type { Facts } from '../src/engine.ts'
const rule = getRule('speedfine')!
const id = rule.id
const direct = { paceUse: 'plain', paceMode: 'over', paceCar: 'car', paceRoad: 'street' }
const pair = { paceUse: 'plain', paceMode: 'pair', paceCar: 'car', paceRoad: 'street' }
const find = (e: string) => velocityExamples.find((x) => x.id === id + '-' + e)!
const selected = (q: string) =>
  readRequests(q).flatMap(({ initial: x }) =>
    x.kind === 'dialog'
      ? [x.session.rule.id]
      : x.kind === 'plan'
        ? x.plan.items.map((i) => i.session.rule.id)
        : [],
  )
test('速度超過86件の入力、判定区分と結果。保留・未入力・不正な入力に金額を付けない', async () => {
  assert.equal(velocityExamples.length, 86)
  assert.equal(new Set(velocityExamples.map((e) => e.id)).size, 86)
  assert.equal(velocityExamples.filter((e) => e.kind === 'table').length, 34)
  assert.equal(velocityExamples.filter((e) => e.id.includes('-stale-')).length, 7)
  const counts: Record<string, number> = {}
  for (const e of velocityExamples) {
    const d = decide(id, e.facts)
    counts[d.status] = (counts[d.status] ?? 0) + 1
    assert.equal(d.status, e.status, e.id)
    assert.deepEqual(d.values, e.expected, e.id)
    const receipt = await issue(id, e.facts, 'scope', e.id)
    assert.equal(receipt.record.schedule !== undefined, d.status === 'calculated', e.id)
    assert.equal(await replay(receipt, 'scope'), 'match', e.id)
    if (d.status === 'calculated') {
      const refs = new Set(d.refs)
      for (const ref of ['traffic.125.1', 'traffic.125.2', 'traffic.75_3.1'])
        assert.ok(refs.has(ref), e.id + ' ' + ref)
    }
  }
  assert.deepEqual(counts, { calculated: 47, unmet: 3, invalid: 16, review: 12, missing: 8 })
})
test('法令と警察の表を独立に確認。普通車の29・30・34・35・39・40・49・50km/h境界', () => {
  for (const [n, street, sp, express, ep] of [
    [1, 9000, 1, 9000, 1],
    [14, 9000, 1, 9000, 1],
    [15, 12000, 1, 12000, 1],
    [19, 12000, 1, 12000, 1],
    [20, 15000, 2, 15000, 2],
    [24, 15000, 2, 15000, 2],
    [25, 18000, 3, 18000, 3],
    [29, 18000, 3, 18000, 3],
    [30, undefined, 6, 25000, 3],
    [34, undefined, 6, 25000, 3],
    [35, undefined, 6, 35000, 3],
    [39, undefined, 6, 35000, 3],
    [40, undefined, 6, undefined, 6],
    [49, undefined, 6, undefined, 6],
    [50, undefined, 12, undefined, 12],
    [500, undefined, 12, undefined, 12],
  ] as const) {
    const a = speedRow('street', n, 'car'),
      b = speedRow('express', n, 'car')
    assert.equal(a.fee?.yen, street)
    assert.equal(b.fee?.yen, express)
    assert.equal(a.point?.points, sp)
    assert.equal(b.point?.points, ep)
  }
  for (const n of [-1, 0, 10.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])
    assert.throws(() => speedRow('street', n, 'car'))
  for (const v of ['bike', 'moped'] as const) assert.throws(() => speedRow('express', 1, v))
})
test('全車種で1〜500km/hの各整数を1行だけで扱う。1件ずつ引いた結果と表の一致', () => {
  for (const v of ['car', 'moto', 'large', 'special', 'moped', 'bike'] as const) {
    for (const road of ['street', 'express'] as const) {
      if (road === 'express' && (v === 'moped' || v === 'bike')) continue
      const bands = speedBands(road, v)
      for (let n = 1; n <= 500; n++) {
        const matches = bands.filter(
          ({ interval: i }) => i && i.lower <= n && (!i.upperExclusive || n < i.upperExclusive),
        )
        assert.equal(matches.length, 1)
        const b = matches[0],
          r = speedRow(road, n, v)
        assert.equal(b.point?.code, r.point?.code)
        assert.equal(b.fee?.entry.code, r.fee?.entry.code)
        assert.equal(b.fee?.yen, r.fee?.yen)
        assert.equal(!!b.point, v !== 'bike')
        if (b.fee) {
          assert.ok(b.fee.corroborated)
          assert.equal(Number(b.fee.check?.value) * 1000, b.fee.yen)
        }
      }
    }
  }
})
test('判定ログに版、表の行・列・原文のハッシュを残す。再計算で出典のすり替えも判別', async () => {
  const receipt = await issue(id, find('both30').facts, 'build')
  const s = receipt.record.schedule!
  assert.equal(s.version, '335CO0000000270_20260901_506CO0000000248')
  assert.equal(s.rows.length, 2)
  const [street, high] = s.rows
  assert.equal(street.fine, undefined)
  assert.deepEqual(street.basePoints?.police?.rows, [15])
  assert.equal(street.basePoints?.points, 6)
  const src = high.fine!.police!
  assert.deepEqual(
    [high.fine?.code, high.fine?.vehicleGroup, high.fine?.yen, high.basePoints?.points],
    ['f4-1', '普通車', 25000, 3],
  )
  assert.deepEqual([src.row, src.column, src.thousandYen], [2, 3, 25])
  assert.deepEqual(high.basePoints?.police?.rows, [16])
  for (const sha of [
    s.sha256,
    s.limitsSha256,
    src.sha256,
    high.fine!.tableSha256,
    street.basePoints!.tableSha256,
  ])
    assert.match(sha, /^[0-9a-f]{64}$/)
  assert.equal(await replay(receipt, 'old'), 'version')
  src.row += 1
  assert.equal(await replay(receipt, 'build'), 'modified')
  receipt.sha256 = await digest(receipt.record)
  assert.equal(await replay(receipt, 'build'), 'mismatch')
  const bundle = (await issue(id, find('bandsboth').facts, 'build')).record.schedule!
  assert.equal(bundle.rows.length, 14)
  assert.deepEqual(bundle.rows[4].interval, { lower: 30, upperExclusive: 50 })
  assert.deepEqual(bundle.rows.at(-1)?.interval, { lower: 50 })
  assert.ok(!bundle.rows.at(-1)?.fine)
})
test('走行速度を最高速度や超過分として再利用しない。負の差で負の超過幅を作らない', () => {
  for (const f of [
    { ...direct, paceOver: 30 },
    { ...pair, paceLimit: 50, paceActual: 80 },
  ]) {
    assert.deepEqual(decide(id, f).values, { excess: 30, streetPoints: 6 })
  }
  for (const n of [0, 49, 50]) {
    const f = { paceMode: 'pair', paceUse: 'plain', paceLimit: 50, paceActual: n }
    const r = decide(id, f)
    assert.equal(r.status, 'unmet')
    assert.deepEqual(r.values, { excess: 0 })
    assert.ok(speedInactive(f).includes('paceRoad'))
    assert.equal(decide(id, { ...f, paceRoad: 'street' }).status, 'invalid')
  }
  for (const v of ['drink', 'injury', 'combined', 'licence', 'other', 'minor']) {
    assert.equal(decide(id, { paceUse: v }).status, 'review')
    assert.equal(decide(id, { ...direct, paceUse: v, paceOver: 10 }).status, 'invalid')
  }
})
test('46件の複合質問。100論点、入力候補184欄、保留253欄を区別し、表記違い262件を照合', () => {
  assert.equal(queries.length, 46)
  assert.equal(
    velocityJourneys.reduce((a, j) => a + j.cases.length, 0),
    100,
  )
  assert.deepEqual(
    queries.map((e) => e.question),
    velocityJourneys.map((e) => e.question),
  )
  for (const e of queries) {
    const r = readRequests(e.question)
    assert.equal(r.length, 1, e.question)
    assert.equal(r[0].initial.kind, 'plan', e.question)
  }
  const results = queries.map((e) => inspectQuestion(e))
  for (const r of results) assert.ok(r.match, r.question)
  const fs = results.flatMap((r) => r.fieldChecks)
  assert.equal(fs.length, 437)
  assert.equal(fs.filter((f) => f.expected === null).length, 253)
  const variants = queries.map((e) => checkVariants(e.question))
  assert.equal(
    variants.reduce((a, v) => a + v.rows.length, 0),
    262,
  )
  for (const v of variants) assert.equal(v.matched, v.rows.length)
})
test('「別件」は別の相談。年齢、金額、速度、合図を一つの相談の共有欄に移さない', () => {
  const qs = [
    '年収5000万円でそれぞれの税金は？別件です。普通車で一般道を20キロオーバー。反則金と点数は？',
    '高速で30キロオーバーしました。普通車の反則金は？別件で年収5000万の所得税と住民税はいくら？',
    '一般道を普通車で15〜20キロオーバー。反則金は？別件で右に車線変更するときの合図は何秒前？',
    '15歳です。自転車の速度違反の反則金は？別件です。普通車で左に車線変更の合図はいつ？',
  ]
  assert.deepEqual(
    qs.map((q) => readRequests(q).length),
    [2, 2, 2, 2],
  )
  assert.deepEqual(qs.map(selected), [
    ['salary', id],
    [id, 'salary'],
    [id, 'siglane'],
    [id, 'blueticket', 'siglane'],
  ])
  for (const q of qs) {
    const cases = readRequests(q)
    for (const entry of cases) {
      if (entry.initial.kind === 'dialog' && entry.initial.session.rule.id === 'salary')
        assert.deepEqual(entry.initial.session.facts, { gross: 50000000 })
    }
  }
})

test('一覧、走行速度、最高速度、超過幅を40通りの言い方で照合。手続や他の相談も含む', () => {
  const pairs: [string, string][] = [
    ['普通車で時速18キロオーバーしたときの罰金は', 'o18'],
    ['一般道で制限速度50キロのところ68キロ、普通車の反則金と点数は？', 'l50 a68'],
    ['普通車で一般道と高速道路の速度超過の点数と反則金の一覧', 'list'],
    ['スピード違反の早見表が見たい', 'list'],
    ['普通乗用車で高速道路を走り、制限速度の80km/hを超えて時速110kmでした。違反点数は？', 'l80 a110'],
    ['高速で30キロオーバー。普通車で走った。罰金はいくら？', 'o30'],
    ['制限速度を時速30km以上超過すると何点？', '-'],
    ['普通車で一般道を制限速度より30km/hオーバーした場合、青切符の対象？金額は？', 'o30'],
    ['スピード違反は何キロから赤切符になるの？', 'list'],
    ['スピード違反で罰金はいくら？制限は50kmで時速68キロでした。', 'l50 a68'],
    ['普通車、制限速度が時速50キロ、実際は時速75キロで走行しました。どうなりますか？', 'l50 a75'],
    ['高速道路で速度違反。料金所で時速50キロ出したら何点ですか', 'a50'],
    ['普通車で３０ｋｍ／ｈの速度超過。いくら？一般道と高速で比較したい。', 'o30'],
    ['一般道で標識の50km/hを超えた。罰金を確認したい', 'l50'],
    ['速度違反の反則金と支払い期限、分割できるか教えて', '-'],
    ['普通車の速度超過と一時停止違反、合計何点？', '-'],
    ['50キロ制限を72キロで走りました。反則金はいくら？', 'l50 a72'],
    ['一般道の法定速度を19キロ超えたら反則金は何円？', 'o19'],
    ['40キロ制限の道路で時速55キロで走行したら何点？', 'l40 a55'],
    ['時速40km制限のところ、時速60kmで走った。違反の罰則を知りたい', 'l40 a60'],
    ['制限速度30kmの道路で55km出した。何点引かれますか', 'l30 a55'],
    ['高速で100km/h制限のところ135km/hだった。何円？', 'l100 a135'],
    ['一般道で速度制限の標識が40キロ、実測は59キロ。反則金は？', 'l40 a59'],
    ['自動二輪で速度オーバー２９キロ。点数は？', 'o29'],
    ['20km/h超えて走った。違反点数は？', 'o20'],
    ['法定速度を20キロ超過したときの反則金額は', 'o20'],
    ['スピード違反、プラス２０キロ。何点？', 'o20'],
    ['速度違反で20キロ超えています。何点ですか', 'o20'],
    ['普通車で20km/hの超過なら反則金は？', 'o20'],
    ['高速で法定速度を30キロ超えていたら青キップか赤キップか', 'o30'],
    ['スピード違反で赤切符はどのくらいオーバーしたら？', 'list'],
    ['制限は60キロで実際の速度は79キロ、反則金はいくらですか', 'l60 a79'],
    ['一般道の速度違反で、上限は時速50キロ。実測速度は時速65キロ。普通車の点数は？', 'l50 a65'],
    ['一般道路で乗用車で２０ｋｍ／ｈオーバーしたら反則金は？', 'o20'],
    ['一度にふたつ聞きたい。スピード違反の金額を教えて。年収5000万円の税金も教えて', '-'],
    ['時速六十キロ制限の道で八十キロを出した。何点になりますか', 'l60 a80'],
    ['速度超過したら反則金はいくらか。オーバーしたのは毎時二十キロです。', 'o20'],
    ['制限速度の時速40キロを超えた。罰金は？', 'l40'],
    ['スピード違反、制限50キロの場所を65キロで通過して青切符。罰金いくら？', 'l50 a65'],
    ['制限速度50キロ走行速度75キロで罰金は？', 'l50 a75'],
  ]
  for (const [question, expected] of pairs) {
    assert.ok(selected(question).includes(id), question)
    const f = speedFacts(question)
    const v = Object.fromEntries(
      Object.entries(f).filter(([key]) => ['paceMode', 'paceActual', 'paceLimit', 'paceOver'].includes(key)),
    )
    const e: Facts = {}
    if (expected === 'list') e.paceMode = 'bands'
    else if (expected !== '-') {
      e.paceMode = expected.startsWith('o') ? 'over' : 'pair'
      for (const x of expected.split(' '))
        e[x[0] === 'a' ? 'paceActual' : x[0] === 'l' ? 'paceLimit' : 'paceOver'] = Number(x.slice(1))
    }
    assert.deepEqual(v, e, question)
  }
})
test('別の制度、国外・異なる年、否定、試験や重量など60件で速度超過の表へ飛ばさない', () => {
  const negatives = [
    '東京マラソンで制限速度を20キロオーバー。反則金はいくら？',
    'アメリカで普通車を運転し、速度超過。何点？',
    '道路交通法のスピード違反に関する文章を英訳して。何点？',
    'ネット回線の速度超過でいくら払う？',
    '新幹線で速度超過をした場合、罰金はいくら？',
    '高速道路の運送会社が荷物を20キロオーバー。罰金はいくら？',
    '貨物自動車に最大積載量を20キロオーバーして積んだら何点？',
    'トラックの重量が200キロオーバーしたときの罰金は？',
    '航空機の速度超過をした場合の罰金は？',
    'バイクレースで制限速度を20キロ超過するとペナルティ何点？',
    '電動自転車の補助が時速24キロを超えたらいくら？',
    '自転車の車体重量が5キロオーバー。罰金はいくら？',
    'スピード違反の罰金って英語で何という？',
    '自動車学校のテストで速度超過したら何点引かれますか',
    '運転免許試験で速度超過すると何点減点される？',
    'トラックで20kmオーバーの遠回り。高速代はいくら？',
    '鉄道でスピード違反をするといくら？',
    '通販で買ったゲームのスピード違反で何点になるか教えて',
    '自動車の燃費がリッター20キロオーバーだと税金はいくら安くなる？',
    '船の速度超過の反則金は何円？',
    '制限速度の標識を壊したらいくら？普通車で運転中',
    '有料道路の最高速度で走って20キロ走った。料金はいくら？',
    '速度違反ではない。信号無視の点数と反則金は？',
    'スピード違反じゃなくて駐車違反の反則金はいくら？',
    '20キロオーバーしていません。シートベルトの点数は？',
    '車間距離の目安は高速時速100キロなら何m？',
    '制限速度30kmで時速30km出しました。一時停止違反は何点？',
    '免停期間を知りたい。速度超過です',
    'オービスの場所と速度違反で捕まらない方法を教えて',
    '20キロ超過の点数を確認する方法は？',
    'スピード違反で免許更新のときの費用はいくら？',
    'スピード違反をしたら保険料はいくら上がりますか？',
    'スピード違反の反則金をいつまでに支払う？',
    '速度違反の反則金が払えない。分割は可能？',
    '速度違反の点数履歴を照会する方法は',
    '違反者講習は何時間？速度超過の切符をなくした',
    'スピード違反で納付書の再発行はできますか',
    '海外でのスピード違反、罰金と違反点数は？',
    'イギリスの速度超過の点数は？',
    'カナダでスピード違反。いくら？何点？',
    '台湾で速度違反をしたときの反則金は？',
    '2021年に速度超過した時の反則金はいくらだったか？',
    '平成元年の速度違反の罰金はいくら？',
    '来年の法改正で速度超過の点数はどうなる？',
    'スマホの速度制限で時速1キロ換算。いくら？',
    'スピード違反の点数が消えるのはいつ？',
    '制限速度50キロを超えた。過失割合は何点？',
    '体重が20キロオーバー。保険はいくら？',
    '新幹線の手荷物を10キロオーバーしたらいくら？',
    '20キロオーバーの荷物を宅急便で送るといくら？',
    'ランニングで時速20キロオーバーしたら何点？',
    '制限速度以下で運転中に追突。慰謝料はいくら？',
    'スピード違反をしていない。何点で免停になりますか',
    '速度超過の疑いで取り調べ。弁護士費用はいくら？',
    '速度違反で反則金を未納にしたら延滞金はいくら？',
    'スピード違反の点数や罰金は知りたくない。バスの停留所に駐車できる？',
    '制限速度50km/hで走行、車両価格はいくら？',
    '原付の法定速度は何キロですか',
    '普通車で高速道路を80キロで走る。何点から免許停止ですか？',
    '一般道で20キロオーバーしたら過失割合はどうなる？',
  ]
  assert.equal(negatives.length, 60)
  for (const q of negatives) {
    assert.equal(velocityRequest(q), undefined, q)
    assert.ok(!selected(q).includes(id), q)
  }
})
test('本人に帰属しない速度、測定値の幅、桁区切り、矛盾や曖昧な表現で数値を補わない', () => {
  const doubts = [
    '一般道路の普通車、時速-20kmオーバー。反則金は？',
    '速度超過が-２０キロです。何点？',
    '速度違反で+40km/hオーバーした場合の点数',
    '速度超過は20.1km/hのとき何点？',
    '一般道で速度超過15〜20キロ。罰金は？',
    '普通車で一般道を15キロから20キロほど超過したらいくら？',
    '速度超過で30キロと40キロオーバー。それぞれいくら？',
    'オーバーは15か20キロです。速度違反の反則金はいくら？',
    '速度超過、15km/hオーバーじゃなく20km/hオーバー。いくら？',
    '速度超過、50キロ制限のところ70キロ、差は30キロオーバー。罰金は？',
    '制限速度50km/h、前の車は70キロ出した。違反点数はいくら？',
    '友人の自動車は30キロオーバーした。速度違反の反則金はいくら？',
    '速度オーバー。乗っていたのは普通車ではない。罰金いくら？',
    '高速道路ではないと思う。20キロオーバー。何点？',
    '子どもが15歳です。普通車で速度違反の反則金はいくら？',
    '事故を起こしていない。普通車で速度超過、反則金は？',
    '普通車で速度違反。飲酒運転はしていません。何点？',
    '自転車で速度違反。免許はある。点数は？',
    '速度違反だと何点？自賠責の事故ありと同じになる？',
    '給与5000万円の税金は？一般道で速度違反、反則金はいくら？通勤距離は片道20kmです。',
    '速度違反で20キロ超過。訂正します。超過幅は30キロです。何点？',
    '制限速度は30km/hか40km/h、実測50km/hだったら罰金はいくら？',
    '速度超過で20キロオーバーかもしれない。何点？',
    '速度違反25キロオーバーだと思います。反則金は？',
    '速度超過で30キロオーバーくらい。反則金は？',
    '速度違反。超過分はおそらく11キロ。何点？',
    '時速0.5キロオーバー。反則金は？',
    '普通車で一般道を1,020キロオーバー。何点？',
    '一般道で２０キロ以上オーバーの罰金は？',
    '速度違反を1日と2日にした。20キロ超過で合計何点？',
    '一昨日は高速で20キロ超過、今日は一般道で25キロ超過。罰金は？',
  ]
  for (const q of doubts) {
    const f = speedFacts(q)
    assert.equal(f.paceLimit, undefined, q)
    assert.equal(f.paceActual, undefined, q)
    if (!q.includes('普通車ではない') && !q.includes('道路ではない')) assert.equal(f.paceOver, undefined, q)
    if (/普通車ではない/.test(q)) assert.equal(f.paceCar, undefined, q)
    if (/高速道路ではない/.test(q)) assert.equal(f.paceRoad, undefined, q)
  }
  for (const q of [
    '子どもが15歳です。普通車で速度違反の反則金はいくら？',
    '15歳の子どもを同乗させ、普通車で20キロ超過。反則金は？',
    '事故を起こしていない。普通車で速度超過、反則金は？',
    '普通車で速度違反。飲酒運転はしていません。何点？',
    '自転車で速度違反。免許はある。点数は？',
    '速度違反だと何点？自賠責の事故ありと同じになる？',
    '速度違反で時速６０キロで走った。同乗者の年齢は１５歳です。罰則は？',
  ])
    assert.equal(speedFacts(q).paceUse, undefined, q)
  for (const q of [
    '標識が30キロを超えた',
    '最高速度の時速30キロを超えた',
    '制限速度は時速30kmを超えている',
    '最高速度を3 0キロ超えていた',
    '時速2.5キロオーバー',
    '制限50km/hで時速68キロ、15km/h超過',
  ])
    assert.equal(speedFacts(q).paceOver, undefined, q)
})
test('車間の目安で使う速度と別の速度違反を混ぜない', () => {
  const q = '高速道路で時速80キロの車間距離の目安は？一般道で普通車が20キロ超過、いくら？'
  assert.deepEqual(selected(q), ['highgap', id])
  assert.deepEqual(speedFacts(q), { paceMode: 'over', paceOver: 20, paceRoad: 'street', paceCar: 'car' })
  assert.deepEqual(speedFacts('高速道路で時速80キロの車間距離の目安は？速度超過の反則金はいくら？'), {})
})
test('聞き返しには速度の種類に合う答えだけを使う。乗り物の別名や不明も回答できる', () => {
  assert.equal(decide(id, { ...direct, paceOver: '20km/h' }).status, 'invalid')
  assert.deepEqual(readReply(rule, 'paceOver', {}, '20km/h'), { kind: 'answer', value: 20 })
  const reply = (k: string, answer: string) => readReply(rule, k, {}, answer)
  for (const [k, choices] of Object.entries(speedReplies)) {
    const key = k.split('.')[1]
    assert.ok(acceptsText(rule.fields[key], key, rule), k)
    for (const [value, labels] of Object.entries(choices))
      for (const label of labels) {
        assert.deepEqual(reply(key, label), { kind: 'answer', value }, k + ' ' + label)
        assert.equal(reply(key, label + 'とは言っていません').kind, 'error', k + ' ' + label)
      }
  }
  for (const [key, label, value] of [
    ['paceOver', '20キロオーバー', 20],
    ['paceOver', '超過幅は二十九キロです', 29],
    ['paceOver', '０', 0],
    ['paceLimit', '最高速度は50km/h', 50],
    ['paceLimit', '時速八十キロ制限', 80],
    ['paceActual', '実測速度は時速６８キロでした', 68],
    ['paceActual', '75km/hで走りました', 75],
  ] as const)
    assert.deepEqual(reply(key, label), { kind: 'answer', value }, label)
  for (const [k, s] of [
    ['paceOver', '20キロ以下'],
    ['paceOver', '15～20'],
    ['paceOver', '2 0キロ'],
    ['paceOver', '時速18.5キロ'],
    ['paceOver', '最高速度は80キロ'],
    ['paceOver', '時速60キロで走った'],
    ['paceActual', '20km/h超過'],
    ['paceLimit', '時速70kmで走行'],
    ['paceLimit', '0'],
    ['paceOver', '501'],
    ['paceOver', 'マイナス３キロ'],
  ])
    assert.equal(reply(k, s).kind, 'error', s)
})

test('矛盾は確認画面に限って提示する。上限と実測の差が一致しない時はどの数字も判定に使わない', () => {
  const q = '一般道の普通車です。制限50km/hで時速68キロ、15km/h超過。通常の1件で反則金と点数は？'
  assert.deepEqual(speedConflict(q), { paceLimit: 50, paceActual: 68, paceOver: 15 })
  assert.deepEqual(speedFacts(q), { paceUse: 'plain', paceCar: 'car', paceRoad: 'street' })
  const same = q.replace('15km/h', '18km/h')
  assert.equal(speedConflict(same), undefined)
  assert.deepEqual(speedFacts(same), { ...direct, paceOver: 18 })
  assert.deepEqual(speedFacts('制限速度は50km/hで走行中。速度違反は何点？'), {
    paceMode: 'pair',
    paceLimit: 50,
  })
  assert.equal(speedConflict('一般道で150キロ超過。たぶん制限50キロのところ80キロ？'), undefined)
  for (let n = 5; n <= 150; n += 5) {
    for (const delta of [14, 15, 19, 20, 24, 25, 29, 30, 34, 35, 39, 40, 49, 50]) {
      const correct = '制限' + n + 'キロのところ' + (n + delta) + 'キロで走行。'
      const prefix = '速度違反の反則金は？' + correct
      assert.equal(speedFacts(prefix + delta + 'キロオーバー').paceOver, delta, prefix)
      for (const diff of [delta - 1, delta + 1]) {
        const s = prefix + diff + 'キロオーバー'
        assert.deepEqual(speedFacts(s), {}, s)
        assert.deepEqual(speedConflict(s), { paceLimit: n, paceActual: n + delta, paceOver: diff }, s)
      }
    }
  }
})

test('訂正していない第三者の速度と曖昧な値は超過幅の候補にしない', () => {
  for (const s of [
    '制限50キロ、実測70キロ、たぶん超過幅は15キロ',
    '制限50キロの道路、友人は68キロ。15キロオーバー。',
    '制限50キロの道路で実測68キロ、20キロ超過らしいが誤差がある',
  ]) {
    assert.deepEqual(speedFacts(s), {}, s)
    assert.equal(speedConflict(s), undefined)
  }
})

test('速度の項目名があるとき、時速という接頭語で超過分や制限を走行速度に変えない', () => {
  for (const n of [1, 10, 30, 40, 50]) {
    for (const label of [
      '最高速度を超えた分',
      '制限速度を越えた幅',
      '法定速度を超えた分',
      '超過幅',
      '超過分',
      '速度超過',
    ]) {
      const q = `${label}は時速${n}kmです`
      assert.deepEqual(speedFacts(q), { paceMode: 'over', paceOver: n }, q)
    }
    for (const label of ['最高速度', '制限速度', '法定速度', '規制速度', '速度制限']) {
      const q = `${label}は時速40kmで走行速度は時速${40 + n}kmです`
      assert.deepEqual(speedFacts(q), { paceMode: 'pair', paceLimit: 40, paceActual: 40 + n }, q)
      assert.deepEqual(speedFacts(q + `。超過幅は時速${n}kmです`), { paceMode: 'over', paceOver: n }, q)
      assert.deepEqual(
        speedConflict(q + `。超過幅は時速${n + 1}kmです`),
        { paceLimit: 40, paceActual: 40 + n, paceOver: n + 1 },
        q,
      )
    }
  }
  assert.deepEqual(speedFacts('超過分はおよそ時速10kmです'), {})
})
