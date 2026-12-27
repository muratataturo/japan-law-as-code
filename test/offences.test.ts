import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getRule, decide } from '../src/registry.ts'
import { offenceExamples } from '../src/examples/offences.ts'
import { rateEntries, pointEntries } from '../src/traffic-grid.ts'
import { issue, digest, replay } from '../src/receipt.ts'
import { offenceFacts, offenceReplies } from '../src/consult/offences.ts'
import { offenceRequests, offenceIds } from '../src/router/offences.ts'
import { readReply } from '../src/consult/reply.ts'
import { acceptsText } from '../src/consult/fields.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { salaryFacts } from '../src/consult/plan/salary-input.ts'
import { ticketFacts } from '../src/consult/ticket-inputs.ts'
import { readRequests } from '../src/consult/plan/requests.ts'
import { speedFacts } from '../src/consult/velocity.ts'
import { offenceSuites } from '../checks/offences.ts'
import { offencesExamples, offencesJourneys } from '../checks/offences-consult.ts'
import { inspectQuestion } from '../checks/compound-report.ts'

const find = (id: string) => offenceExamples.find((e) => e.id === id)!
const ids = (q: string) => topicsFor(q).topics.map((t) => t.id)
const ordinary = { rateUse: 'plain', rateCar: 'car' }
test('17テーマの通常・境界・保留・不正・不足を再計算。判定できたときだけ表の行を記録する', async () => {
  assert.equal(offenceIds.size, 17)
  assert.equal(offenceExamples.length, 380)
  assert.equal(offenceSuites.length, 17)
  const ok = new Set<string>()
  for (const e of offenceExamples) {
    const r = await issue(e.rule, e.facts, 'test', e.id)
    const { decision: d, schedule } = r.record
    const given = decide(e.rule, e.facts)
    assert.deepEqual(d, given, e.id)
    if (d.status === 'calculated') {
      ok.add(e.id)
      assert.ok(schedule, e.id)
      assert.ok(schedule.rows.length)
      assert.ok(d.refs.includes('trafficOrder.45.1'))
      for (const row of schedule.rows) {
        assert.ok(row.fine?.police, e.id)
        assert.equal(row.fine.yen, row.fine.police.thousandYen * 1000, e.id)
        if (e.facts.rateCar === 'bike') assert.equal(row.basePoints, undefined, e.id)
        else assert.ok(row.basePoints?.police, e.id)
      }
    } else {
      assert.equal(schedule, undefined, e.id)
      assert.deepEqual(d.values, {}, e.id)
    }
    assert.equal(await replay(r, 'test'), 'match', e.id)
  }
  assert.equal(ok.size, 145)
})
test('点灯と点滅の反則金は別行、点数は同一行。表の改変と古い版を区別する', async () => {
  const r = await issue('sigrate', find('sigrate-compare-car').facts, 'test')
  const s = r.record.schedule!
  assert.deepEqual(
    s.rows.map((row) => [
      row.fine!.code,
      row.fine!.police!.row,
      row.fine!.police!.column,
      row.fine!.yen,
      row.basePoints!.code,
      row.basePoints!.points,
    ]),
    [
      ['f16-2', 12, 3, 9000, 'p1-10-3', 2],
      ['f17-1', 13, 3, 7000, 'p1-10-3', 2],
    ],
  )
  assert.equal(await replay(r, 'before'), 'version')
  s.rows[0].fine!.police!.column += 1
  assert.equal(await replay(r, 'test'), 'modified')
  r.sha256 = await digest(r.record)
  assert.equal(await replay(r, 'test'), 'mismatch')
})
test('単独の確認と例外の優先順位。高速の比較に一般原付や自転車を入れず、不用になった車種はエラー', () => {
  assert.deepEqual(decide('stoprate', { ...ordinary, rateScene: 'compare' }).values, {
    signYen: 7000,
    signPoints: 2,
    railYen: 9000,
    railPoints: 2,
    gateYen: 12000,
    gatePoints: 2,
  })
  assert.deepEqual(decide('gaprate', { ...ordinary, rateScene: 'compare' }).values, {
    streetYen: 6000,
    streetPoints: 1,
    expressYen: 9000,
    expressPoints: 2,
  })
  for (const rateCar of ['bike', 'moped']) {
    for (const rateScene of ['compare', 'express'])
      assert.equal(decide('gaprate', { ...ordinary, rateScene, rateCar }).status, 'review')
    assert.equal(decide('gaprate', { ...ordinary, rateScene: 'street', rateCar }).status, 'calculated')
  }
  for (const id of offenceIds) {
    for (const rateUse of ['injury', 'drink', 'licence', 'minor', 'combined', 'other']) {
      assert.equal(decide(id, { rateUse }).status, 'review')
      assert.equal(decide(id, { rateUse, rateCar: 'car' }).status, 'invalid')
    }
  }
})
test('すべての選択欄で言い換えを単独回答として認識。否定した文、わからない、あとでを分ける', () => {
  let fields = 0
  for (const [name, answers] of Object.entries(offenceReplies)) {
    const [id, key] = name.split('.')
    const rule = getRule(id)!
    fields++
    assert.ok(acceptsText(rule.fields[key], key, rule), name)
    assert.deepEqual(readReply(rule, key, {}, '分からない'), { kind: 'answer', value: 'other' }, name)
    assert.equal(readReply(rule, key, {}, 'あとで').kind, 'skip')
    for (const [value, list] of Object.entries(answers))
      for (const label of list) {
        assert.deepEqual(readReply(rule, key, {}, label), { kind: 'answer', value }, name + ' ' + label)
        assert.equal(readReply(rule, key, {}, label + 'とは言っていません').kind, 'error', name + ' ' + label)
      }
  }
  assert.equal(fields, 38)
})
test('車種はその違反の条件。6車種同士と未確定の語を、並びと区切りを変えて照合する', () => {
  const vehicles = [
    ['普通車', 'car'],
    ['大型車', 'large'],
    ['自動二輪車', 'moto'],
    ['小型特殊車', 'special'],
    ['一般原付', 'moped'],
    ['自転車', 'bike'],
    ['バイク', undefined],
    ['特定小型原付', undefined],
  ] as const
  let count = 0
  for (const [a, x] of vehicles)
    for (const [b, y] of vehicles)
      for (const separator of ['と', '、', '。', '？それと'])
        for (const reverse of [false, true]) {
          const light = a + 'の赤信号無視',
            stop = b + 'の踏切不停止'
          const q = (reverse ? [stop, light] : [light, stop]).join(separator) + 'はそれぞれ何点？'
          const s = offenceFacts('sigrate', q),
            t = offenceFacts('stoprate', q)
          assert.equal(s.rateScene, 'red', q)
          assert.equal(t.rateScene, 'rail', q)
          assert.equal(s.rateCar, x, q)
          assert.equal(t.rateCar, y, q)
          count++
        }
  assert.equal(count, 512)
  const mixed = '自転車で信号無視は何点？それと普通車で一般道を20キロオーバーの反則金は？'
  assert.deepEqual(offenceFacts('sigrate', mixed), { rateCar: 'bike' })
  assert.deepEqual(speedFacts(mixed), { paceCar: 'car', paceMode: 'over', paceRoad: 'street', paceOver: 20 })
})

test('違反額の質問がない場合、別の時点・地域、納付だけ、免許試験、否定の60例には提案しない', () => {
  const inputs = [
    '赤信号を無視したが一時停止標識に従う方法は？',
    '踏切がいつ開くか知りたい',
    '赤信号の意味を教えて',
    '信号無視の反則金は聞いていない。赤ならどこで止まる？',
    '信号無視じゃなくて踏切の一時停止は必要？',
    '赤信号無視の反則金以外の話をしています',
    '普通車の信号無視で免停期間は何日',
    '信号無視の点数はいつ消えますか？',
    '信号無視をしていません。罰金を払う義務は？',
    '一時停止違反に不服があります。支払う必要がありますか？',
    '一時不停止で青切符を切られたけど納付期限は',
    '赤信号無視の反則金を支払えなかった場合',
    '一時不停止の反則金はどこで納める？',
    '一時停止違反は何点で免停になる？',
    '信号無視の罰金がいくらか海外の事例を知りたい',
    'ハワイの一時停止違反の切符はいくら？',
    '米国で信号無視なら反則金は何円？',
    'タイで信号無視だといくら？',
    'イギリスで信号無視の罰金はいくら',
    '去年の駐車違反と信号無視の反則金額は',
    '平成30年の一時停止違反の反則金は？',
    '2024年の追越し違反は何点？',
    '原付の路上試験で一時停止違反は何点減点？',
    'ウインカーを出し忘れたら卒業検定で何点減点になる？',
    '運転免許の技能試験で車間距離不保持は何点の減点？',
    '一時停止違反で何点ですか、を英語で',
    'レースゲームの信号無視で何点引かれる？',
    '信号無視で事故に遭った。慰謝料はいくら？',
    '歩行者妨害で人身事故の過失割合は何点？',
    '自転車の信号無視で壊れた車の修理代いくら',
    'ウインカーを出していた車と接触、修理費はいくら？',
    '方向指示器を交換する金額',
    '赤信号で止まったら駐車違反の罰金はいくら？',
    '赤信号で停止中にスマホを使ったら何点？',
    '横断歩道で止まっている普通車。追い越されて罰金はいくらですか',
    '急な割り込みをされた。こちらの車間距離は何m空ければいい？',
    '高速道路で割り込まれた時の過失は何点になるの',
    '高速道路の追い越し車線は何キロまで何点ですか',
    '車線変更は何秒前から合図しないとだめ？',
    'ウインカーの修理料金はいくら？出し忘れではない',
    '通行帯の標示を直す料金はいくら？',
    '信号無視の取締場所はどこ？',
    '歩行者を優先したのに後ろから追突。賠償金額？',
    '停留所のバスの発車時刻は何時、運賃はいくら？',
    '路面電車に乗るといくらですか？',
    '市電に割り込み乗車すると何円？',
    'CPUの割り込み処理の点数は？',
    'スーパーのレジで割り込んだ人に罰金いくら？',
    '安全運転義務って何？自動車税はいくら？',
    '一時停止を無視した運転手を見かけた。私の所得税はいくら？',
    '信号無視の切符を落としたので再発行にいくらかかる？',
    '標識がない交差点で止まる必要はある？信号無視は何点かは不要',
    '自転車で右側通行は違反？罰金ではなくルールが知りたい',
    '安全運転義務違反で受講する講習の手数料はいくら',
    '信号無視で訴訟になり弁護士費用はいくら',
    '一時停止違反をしていないのに青切符を切られた。どこに異議を申し立てる？',
    '信号無視で交付された青切符への不服申立てをしたい',
    '信号無視の点数を照会する方法は？',
    '通行区分違反で保険料はいくら変わりますか？',
    '車間距離不保持は違反になる？ 年収5000万の税金は？',
  ]
  assert.equal(inputs.length, 60)
  for (const q of inputs) {
    assert.equal(offenceRequests(q).size, 0, q)
    assert.equal(
      ids(q).some((id) => offenceIds.has(id)),
      false,
      q,
    )
  }
  assert.deepEqual(ids('信号無視じゃなくて踏切の一時停止は何点？'), ['stoprate'])
  assert.deepEqual(ids('青切符で一時不停止の反則金の納付期限は？'), ['ticketdays'])
  assert.deepEqual(
    ids('青切符で信号無視の反則金はどこへ払う？').filter((id) => offenceIds.has(id)),
    [],
  )
  assert.deepEqual(
    ids('一般道を普通車で時速75キロで走った。スピード違反の反則金は？納付期限と分割も教えて。').sort(),
    ['speedfine', 'ticketdays', 'ticketpay'],
  )
})
test('給与と勤務先、申告と税額、住民税の納付と反則金の納付を区別する', () => {
  const q = '年収5,000万円の会社員です。所得税と住民税、確定申告も教えて。'
  assert.deepEqual(ids(q).sort(), ['payfile', 'salary'])
  assert.deepEqual(ids('年収5000万の所得税と住民税の申告は必要ですか？').sort(), ['payfile', 'townfile'])
  assert.deepEqual(salaryFacts(q), { gross: 50000000 })
  for (const k of ['会社', '職場', '勤め先', '勤務先']) {
    const other = '年収5000万円の' + k + 'で働いています。私の住民税と所得税、確定申告も教えて。'
    assert.equal(salaryFacts(other).gross, undefined, other)
    const requests = readRequests(other).flatMap(({ initial: i }) =>
      i.kind === 'plan' ? i.plan.items.map((p) => p.session) : i.kind === 'dialog' ? [i.session] : [],
    )
    assert.ok(
      requests.some((p) => p.rule.id === 'payfile'),
      other,
    )
    for (const session of requests) {
      assert.equal(session.facts.filingPay, undefined, other)
      assert.equal(session.facts.gross, undefined, other)
    }
  }
  assert.deepEqual(ticketFacts('ticketpay', '住民税は分割で納めた。反則金の納付方法は？'), {})
  assert.deepEqual(ticketFacts('ticketpay', '住民税は一括です。反則金は分割払いできますか？'), {
    plan: 'parts',
  })
  assert.deepEqual(ticketFacts('ticketpay', '住民税と反則金を分割で払いたい'), {})
})
test('70件154論点の質問。未記載の条件を空欄にして違反名、車両、申告、年収の候補を別々に検査する', () => {
  assert.equal(offencesJourneys.length, 70)
  assert.equal(offencesExamples.length, 70)
  assert.equal(
    offencesJourneys.reduce((n, r) => n + r.cases.length, 0),
    154,
  )
  let fields = 0,
    proposed = 0
  for (const q of offencesExamples) {
    const x = inspectQuestion(q)
    assert.ok(x.match, q.question)
    fields += x.fieldChecks.length
    proposed += x.fieldChecks.filter((c) => c.expected !== null).length
  }
  assert.deepEqual([fields, proposed], [402, 161])
})

// The name in the other schedule can be shorter (both signals use
// 信号無視). Keep an independent mapping for both lists in full.
test('反則金表全109種別と基礎点数表全132種別に含まれる別の違反名は流用しない', () => {
  const byName: Record<string, string> = {
    信号無視: 'sigrate',
    '信号無視（赤色等）': 'sigrate',
    '信号無視（点滅）': 'sigrate',
    指定場所一時不停止等: 'stoprate',
    踏切不停止等: 'stoprate',
    遮断踏切立入り: 'stoprate',
    車間距離不保持: 'gaprate',
    高速自動車国道等車間距離不保持: 'gaprate',
    合図不履行: 'winkrate',
    合図制限違反: 'winkrate',
    横断歩行者等妨害等: 'walkrate',
    追越し違反: 'passrate',
    割込み等: 'cutrate',
    乗合自動車発進妨害: 'busrate',
    路面電車後方不停止: 'tramrate',
    追い付かれた車両の義務違反: 'giverate',
    進路変更禁止違反: 'lanerate',
    安全運転義務違反: 'saferate',
    通行区分違反: 'sectionrate',
    通行帯違反: 'bandrate',
    指定通行区分違反: 'arrowrate',
    路線バス等優先通行帯違反: 'priorityrate',
    牽引自動車本線車道通行帯違反: 'towrate',
  }
  assert.deepEqual([rateEntries.length, pointEntries.length], [109, 132])
  for (const group of [rateEntries, pointEntries]) {
    for (const { name } of group) {
      for (const suffix of ['の反則金はいくらですか？', 'で何点？']) {
        const target = byName[name]
        assert.deepEqual([...offenceRequests(name + suffix).keys()], target ? [target] : [], name + suffix)
      }
    }
  }
  for (const title of [
    '指定通行区分違反',
    '指定の通行区分違反',
    '交差点指定通行区分違反',
    'バス優先通行帯違反',
    '路線バス等優先通行帯違反',
    '牽引自動車本線車道通行帯違反',
    '本線車道の通行帯違反',
  ]) {
    assert.deepEqual(
      ids(title + 'は何点？').filter((k) => offenceIds.has(k)),
      title === '本線車道の通行帯違反'
        ? []
        : [title.includes('指定') ? 'arrowrate' : title.includes('バス') ? 'priorityrate' : 'towrate'],
      title,
    )
  }
  assert.deepEqual(
    [...offenceRequests('指定通行区分違反と通行区分違反の反則金は？').keys()],
    ['arrowrate', 'sectionrate'],
  )
})
