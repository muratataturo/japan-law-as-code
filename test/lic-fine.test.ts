import test from 'node:test'
import assert from 'node:assert/strict'
import { getRule, decide } from '../src/registry.ts'
import { issue, replay, digest } from '../src/receipt.ts'
import { licFineExamples } from '../src/examples/lic-fine.ts'
import { licenceFineFacts, licenceFineReplies } from '../src/consult/lic-fine.ts'
import { licenceFineRequest } from '../src/router/lic-fine.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { acceptsText, replaceFact } from '../src/consult/fields.ts'
import { readReply } from '../src/consult/reply.ts'
import { cite } from '../src/source.ts'
import { permitExamples, permitJourneys } from '../checks/permit-consult.ts'
import { inspectQuestion } from '../checks/compound-report.ts'

const ids = (s: string) => topicsFor(s).topics.map((x) => x.id)
const id = 'licfine'
const rule = getRule(id)!
const plain = { licenceCase: 'plain' }
const compare = { ...plain, licenceIssue: 'compare' }
const normal = { ...compare, licenceCar: 'car' }
test('不携帯、免許の条件、無免許運転で条文・上限・基礎点数の有無を取り違えない', () => {
  assert.match(cite('traffic.95.1').text, /免許証を携帯して/)
  assert.match(cite('traffic.95_2.7').text, /免許証とみなす/)
  assert.match(cite('traffic.121.1').text, /二万円以下の罰金又は科料.*\n十二\n第九十五条/s)
  assert.match(cite('traffic.119.1').text, /三月以下の拘禁刑又は五万円以下の罰金.*\n二十\n第九十一条/s)
  assert.match(cite('traffic.64.1').text, /効力が停止されている場合を含む/)
  assert.match(
    cite('traffic.117_2_2.1').text,
    /三年以下の拘禁刑又は五十万円以下の罰金.*\n一\n.*免許の効力が停止/s,
  )
  for (const [licenceCar, yen] of Object.entries({
    car: 7000,
    large: 9000,
    special: 5000,
    moto: 6000,
    moped: 5000,
  })) {
    const entry = (licenceIssue: string) => decide(id, { ...plain, licenceIssue, licenceCar })
    const a = entry('forgot'),
      b = entry('condition'),
      c = entry('absent')
    assert.deepEqual(a.values, { forgotYen: 3000, forgotMax: 20000 })
    assert.deepEqual(b.values, {
      conditionYen: yen,
      conditionPoints: 2,
      conditionMax: 50000,
      conditionMonths: 3,
    })
    assert.deepEqual(c.values, { absentPoints: 25, absentMax: 500000, absentMonths: 36 })
    assert.deepEqual(entry('compare').values, { ...a.values, ...b.values, ...c.values })
    assert.ok(a.refs.includes('traffic.95_2.7') && a.refs.includes('traffic.121.1'))
    assert.ok(b.refs.includes('traffic.91_2.2') && b.refs.includes('traffic.119.1'))
    assert.ok(c.refs.includes('traffic.64.1') && c.refs.includes('traffic.117_2_2.1'))
    for (const d of [a, b, c]) assert.equal(d.refs.includes('traffic.128.2'), d !== c)
  }
})
test('36件で表の番号、車種、金額・点数の有無を検査し、異なる欄の転記を検出', async () => {
  assert.equal(licFineExamples.length, 36)
  for (const e of licFineExamples) {
    const a = await issue(id, e.facts, 'test', e.id)
    assert.equal(await replay(a, 'test'), 'match', e.id)
    assert.deepEqual(a.record.decision.values, e.expected, e.id)
    if (e.status !== 'calculated') {
      assert.equal(a.record.schedule, undefined)
      continue
    }
    const rows = a.record.schedule!.rows
    assert.equal(rows.length, e.facts.licenceIssue === 'compare' ? 3 : 1)
    for (const r of rows) {
      assert.equal(r.vehicle, e.facts.licenceCar)
      const forgot = r.title === '不携帯',
        condition = r.title === '条件違反'
      assert.equal(Object.hasOwn(r, 'fine'), forgot || condition)
      assert.equal(Object.hasOwn(r, 'basePoints'), !forgot)
      if (r.fine) {
        assert.equal(r.fine.link, '#laws/traffic/' + (forgot ? 'f20-2' : 'f17-17') + '/' + r.vehicle)
        assert.equal(r.fine.yen, Number(r.fine.police!.thousandYen) * 1000)
      }
      if (r.basePoints)
        assert.equal(r.basePoints.link, '#laws/traffic/' + (condition ? 'p1-10-39' : 'p1-1-1'))
    }
  }
  const r = await issue(id, normal, 'test')
  r.record.schedule!.rows[0].fine!.code = 'f17-17'
  assert.equal(await replay(r, 'test'), 'modified')
  r.sha256 = await digest(r.record)
  assert.equal(await replay(r, 'test'), 'mismatch')
  const x = await issue(id, normal, 'test')
  x.record.decision.values.absentYen = 0
  x.sha256 = await digest(x.record)
  assert.equal(await replay(x, 'test'), 'mismatch')
})
test('事故や複数の違反を選ぶと不要な車種や区分を外す。古い値を残した直接入力は拒否', () => {
  for (const licenceCase of ['injury', 'drink', 'minor', 'combined', 'other', 'foreign']) {
    const a = replaceFact(rule, normal, 'licenceCase', licenceCase)
    assert.deepEqual(a.facts, { licenceCase })
    assert.equal(decide(id, a.facts).status, 'review')
    assert.equal(decide(id, { ...normal, licenceCase }).status, 'invalid')
  }
  const a = replaceFact(rule, normal, 'licenceIssue', 'other')
  assert.deepEqual(a.facts, { ...plain, licenceIssue: 'other' })
  assert.equal(decide(id, a.facts).status, 'review')
  assert.equal(decide(id, { ...normal, licenceIssue: 'other' }).status, 'invalid')
  for (const licenceCar of [undefined, null, ''])
    assert.equal(decide(id, { ...compare, licenceCar }).status, 'missing')
  for (const licenceCar of [0, 7000, true, 'bike', '原付', {}, []])
    assert.equal(decide(id, { ...compare, licenceCar }).status, 'invalid')
})
test('短い返答と否定・保留を区別。免許証が手元にないだけで無免許とは決めない', () => {
  for (const [key, choices] of Object.entries(licenceFineReplies)) {
    const field = key.split('.')[1]
    assert.equal(acceptsText(rule.fields[field], field, rule), true)
    for (const [value, texts] of Object.entries(choices))
      for (const t of texts) {
        assert.deepEqual(readReply(rule, field, {}, t), { kind: 'answer', value }, key + ' ' + t)
        assert.equal(readReply(rule, field, {}, t + 'とは言っていない').kind, 'error', t)
      }
    assert.equal(readReply(rule, field, {}, 'あとで').kind, 'skip')
  }
  for (const s of [
    '無免許ではない',
    '眼鏡',
    '免許が手元にない',
    '免許の条件が分からない',
    '更新を忘れた',
    '持っていない',
    '忘れたとは言っていない',
  ])
    assert.equal(readReply(rule, 'licenceIssue', {}, s).kind, 'error', s)
})
test('運転した車両と、持っている免許の種類を区別。情報不足は候補を付けない', () => {
  for (const s of [
    '免許証を持たずに運転したら罰金いくら？',
    '免許がないまま運転した場合の罰則は？',
    '免許証を携帯せず運転したら罰金は？',
    '免許証がないまま運転したら何点？',
  ]) {
    assert.ok(ids(s).includes(id), s)
    assert.deepEqual(licenceFineFacts(s), {}, s)
  }
  assert.deepEqual(licenceFineFacts('大型車の免許はあるが普通車で免許条件違反の罰金は？'), {
    licenceIssue: 'condition',
    licenceCar: 'car',
  })
  assert.deepEqual(licenceFineFacts('普通車か大型車で無免許運転の点数は？'), { licenceIssue: 'absent' })
  for (const s of [
    '普通車で免停中に運転したら無免許ですか？',
    '免許証を家に忘れたら無免許？',
    'AT限定でマニュアル車を運転した場合の罰則は？',
    '眼鏡等の条件なのに裸眼で運転したら何点？',
  ]) {
    assert.ok(ids(s).includes(id), s)
    assert.equal(licenceFineFacts(s).licenceIssue, 'compare', s)
  }
  assert.deepEqual(licenceFineFacts('通常の1件、普通車で免許条件違反。反則金と点数は？'), {
    licenceCase: 'plain',
    licenceIssue: 'condition',
    licenceCar: 'car',
  })
  assert.deepEqual(licenceFineFacts('普通車で無免許運転と信号無視が同時、合計何点？'), {
    licenceCase: 'combined',
  })
})
test('他の免許、他の人、否定、別地域・別時点や手続のみの60例を免許の料金表に案内しない', () => {
  const qs = [
    '無免許の医療行為の罰則は？',
    '医師が無免許で手術した場合の刑罰',
    '無免許で酒類販売の罰金はいくら',
    '古物商の無免許営業のペナルティ',
    '無免許で犬の美容をやったら罰金は',
    '無免許でフォークリフトを運転したら罰金は？',
    '船舶の無免許運転は何点？',
    '無免許運転でドローンを飛ばした際の罰則は？',
    '無免許で宅地建物の取引をした罰則は？',
    '不動産の無免許営業の罰則は？',
    '無免許で銃砲を所持した場合の刑罰は？',
    'ボートの免許証不携帯の反則金',
    '美容師の無免許の罰則はいくら？',
    'アメリカで無免許運転の罰則は何？',
    '台湾で普通車を無免許運転したら何点？',
    '沖縄でなく香港での免許証不携帯の反則金',
    '去年の免許条件違反の反則金と点数',
    '平成27年の無免許運転の罰則は？',
    '来年の免許条件違反の反則金一覧',
    '令和5年の無免許運転の罰金はいくら',
    '無免許運転の刑罰を英語で',
    '無免許運転の罰則はゲーム内で何点？',
    '運転免許の試験に合格するのに必要な点数',
    '免許を更新するのに費用はいくら？',
    '車検証不携帯の罰金は？',
    '運転免許証を忘れたが運転していない。罰金ある？',
    '運転免許証を家に忘れていないのに不携帯の反則金が届いた',
    '無免許運転ではなく普通車の速度超過は何点？',
    '免許条件違反ではない。赤信号無視の反則金は？',
    '免許不携帯じゃない。シートベルトは何点？',
    '無免許運転の罰金は聞いていない',
    '無免許運転の罰則以外の話',
    '同乗者も無免許運転の罰則を受ける？',
    '無免許運転の友達に車を貸したら罰則はいくら？',
    '無免許運転をさせた会社の責任と罰金',
    '無免許運転の車両提供者の罰則',
    '無免許運転の助手席の人も罰せられる？',
    '無免許運転の罰金の支払いはいつまで',
    '無免許運転の点数が消えるのはいつ？',
    '免許条件違反の点数の確認方法',
    '無免許運転の反則金を分割できるか',
    '普通車で無免許かどうか不明',
    '無免許だと青切符の対象ですか',
    '免停中に安全運転義務違反と追越し違反。反則金はそれぞれいくら？',
    'バイクで無免許で信号無視したら何点？',
    '無免許でながらスマホの反則金はいくら？',
    '無免許運転の欠格期間は何年ですか？',
    '自転車で無免許運転の罰則は？',
    '電動キックボードの無免許運転の罰金',
    '特定小型原付で無免許運転は何点？',
    '運転免許証を紛失したので再交付と住所変更をしたい',
    '免許証の住所変更を忘れたままの罰金',
    '免許証の更新を忘れたらどうしたらいい',
    '免許証の携帯義務の例外',
    'マイナ免許証はスマホで提示できる？',
    '免許証をなくしたので再発行はいくら？',
    '在留カードの不携帯で罰金はいくら？',
    '免許証不携帯の罰金と点数は不要',
    '無免許運転で保険料はいくら上がる？',
    '無免許運転の事故の過失割合を教えて',
  ]
  assert.equal(qs.length, 60)
  for (const q of qs) {
    assert.equal(licenceFineRequest(q), undefined, q)
    assert.ok(!ids(q).includes(id), q)
  }
})
test('34件で同時の違反と比較を分け、ある質問の事情が別の質問に漏れない', () => {
  assert.equal(permitExamples.length, 34)
  assert.equal(permitJourneys.length, 34)
  assert.equal(permitExamples.flatMap((c) => c.expected).length, 72)
  let n = 0,
    fill = 0
  for (const c of permitExamples) {
    const r = inspectQuestion(c)
    assert.equal(r.match, true, c.question)
    n += r.fieldChecks.length
    fill += r.fieldChecks.filter((x) => x.expected !== null).length
  }
  assert.deepEqual([n, fill], [196, 98])
})
