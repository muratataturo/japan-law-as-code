import test from 'node:test'
import assert from 'node:assert/strict'
import { getRule, decide } from '../src/registry.ts'
import { issue, replay, digest } from '../src/receipt.ts'
import { termExamples } from '../src/examples/term.ts'
import { termIds } from '../src/rules/term.ts'
import { fixedReplies } from '../src/consult/term.ts'
import { termRequests } from '../src/router/term.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { acceptsText, replaceFact } from '../src/consult/fields.ts'
import { parts } from '../checks/compound-journeys.ts'
import { fixedExamples, fixedJourneys } from '../checks/fixed-consult.ts'
import { inspectQuestion } from '../checks/compound-report.ts'
import { readReply } from '../src/consult/reply.ts'
import { proposals } from '../src/consult/dialog.ts'
import { begin, offers, createPlan, focusTopic, itemFor, reuse } from '../src/consult/plan/index.ts'
import { clarify } from '../src/consult/clarify.ts'
import { articleIntent } from '../src/consult/articles.ts'
import { cite } from '../src/source.ts'
const n = 'termnotice',
  l = 'termletter',
  r = 'termrenew'
const ids = (q: string) => topicsFor(q).topics.map((x) => x.id)
const fill = (id: string, q: string) => proposals(getRule(id)!, q, '2026-12-18')
const notice = { termScene: 'end', termPrior: 'no', termCount: 'many' }
const dates = { ...notice, termMode: 'dates', termEnd: '2026-03-31', termTold: '2026-03-02' }
test('告示の予告期間を暦日で数える。全月末、うるう日、年越しと早すぎる日付を確認', () => {
  for (let y = 2025; y <= 2030; y++)
    for (let month = 1; month <= 12; month++)
      for (const lead of [0, 1, 28, 29, 30, 31, 60]) {
        const iso = (days: number) => new Date(Date.UTC(y, month, -days)).toISOString().slice(0, 10)
        const d = decide(n, { ...dates, termEnd: iso(0), termTold: iso(lead) })
        assert.equal(d.status, lead < 30 ? 'unmet' : 'met', iso(0))
        assert.equal(d.values.termDeadline, iso(30))
        assert.equal(d.values.actualLead, lead)
        assert.equal(d.values.daysShort, Math.max(0, 30 - lead))
        assert.ok(!('allowance' in d.values))
      }
  for (const termEnd of ['2023-02-28', '2024-04-30', '2210-01-01']) {
    const d = decide(n, { ...notice, termMode: 'deadline', termEnd })
    assert.equal(d.status, 'review')
    assert.deepEqual(d.values, {})
  }
  assert.equal(decide(n, { ...dates, termEnd: '2026-02-30' }).status, 'invalid')
  assert.equal(decide(n, { ...dates, termEnd: '2026-03-01' }).status, 'review')
})
test('告示の予告・証明に共通の条件と第4条の異なる条件を確認', () => {
  const input = { termCount: 'one', termPrior: 'no', termService: 'over' }
  assert.equal(decide(n, { ...input, termScene: 'end', termMode: 'rule' }).status, 'met')
  assert.equal(decide(l, { ...input, letterStage: 'told', letterAsked: 'yes' }).values.articlePart, 1)
  assert.equal(decide(l, { ...input, letterStage: 'ended', letterAsked: 'no' }).values.articlePart, 2)
  assert.equal(decide(l, { ...input, letterStage: 'ended', letterAsked: 'unsure' }).status, 'review')
  assert.equal(decide(n, { termScene: 'end', termPrior: 'yes' }).values.noticeRequired, 0)
  assert.equal(
    decide(n, { termScene: 'end', termPrior: 'no', termService: 'over', termMode: 'rule' }).status,
    'met',
  )
  assert.equal(decide(n, { termScene: 'end', termCount: 'two', termService: 'year' }).status, 'unmet')
  for (const termService of ['year', 'under'])
    assert.equal(decide('termlong', { extendPlan: 'yes', termCount: 'many', termService }).values.longer, 0)
  assert.equal(
    decide('termlong', { extendPlan: 'yes', termCount: 'one', termService: 'over' }).values.longer,
    1,
  )
})
test('更新の条件に日数違反や更新回数を流用しない。裁判例は判決要旨の法的評価を前提に入力する', () => {
  const examples = termExamples.filter((e) => e.kind === 'case')
  assert.equal(examples.length, 2)
  assert.match(cite('contract.19.1').text, /承諾/)
  for (const e of examples) {
    assert.equal(e.rule, r)
    assert.equal(decide(r, e.facts).status, e.status)
    assert.match(e.source!.note, /判決|仮定/)
  }
  assert.deepEqual(fill(r, '29回更新して雇止め。期待する理由があると思う。会社の理由はおかしい'), {})
  for (const renewOffer of ['planned', 'unknown'])
    assert.equal(decide(r, { renewFocus: 'apply', renewOffer }).status, 'review')
  for (const renewGround of ['expect', 'equal', 'both'])
    assert.equal(
      decide(r, { renewFocus: 'apply', renewOffer: 'after', renewGround, renewRefusal: 'unknown' }).status,
      'review',
    )
  assert.equal(decide(r, { renewFocus: 'apply', renewOffer: 'by', renewGround: 'unknown' }).status, 'review')
})
test('更新の条件を変えたときは矛盾した後続回答を外し、不正な入力のまま記録することを拒む', () => {
  for (const [id, e, key, v] of [
    [n, 'late', 'termPrior', 'yes'],
    [n, 'late', 'termScene', 'self'],
    [l, 'ended', 'letterStage', 'pending'],
    ['termcap', 'set', 'capKind', 'single'],
    ['termlong', 'once', 'extendPlan', 'no'],
    [r, 'hakuhodo', 'renewOffer', 'planned'],
  ] as const) {
    const facts = termExamples.find((x) => x.id === id + '-' + e)!.facts
    const { facts: a, cleared } = replaceFact(getRule(id)!, facts, key, v)
    assert.ok(cleared.length, id)
    assert.equal(decide(id, { ...facts, [key]: v }).status, 'invalid', id)
    assert.ok(!['missing', 'invalid'].includes(decide(id, a).status), id)
  }
})
test('公開70件で条文、告示、参照先と入力を保存。出典と期限の差し替えを検出', async () => {
  assert.equal(termExamples.length, 70)
  for (const e of termExamples) {
    const receipt = await issue(e.rule, e.facts, 'test', e.id)
    assert.equal(receipt.record.decision.status, e.status)
    assert.deepEqual(receipt.record.decision.values, e.expected, e.id)
    assert.ok(receipt.record.reading.some((x) => x.url.includes(e.rule === r ? '00tc3845' : '73aa5469')))
    assert.equal(await replay(receipt, 'test'), 'match')
  }
  const sample = await issue(n, dates, 'test')
  sample.record.decision.values.termDeadline = '2026-03-02'
  assert.equal(await replay(sample, 'test'), 'modified')
  sample.sha256 = await digest(sample.record)
  assert.equal(await replay(sample, 'test'), 'mismatch')
})
test('更新回数の仮入力では契約の通算回数、更新の上限や予定、他の期間や他人の履歴を使わない', () => {
  for (const q of [
    '今が3回目の契約',
    '契約の3回目',
    '更新は3回未満',
    '更新2回以下',
    '更新を3回予定',
    '3回更新予定',
    '更新は3回目',
    '再来月に3回更新できる',
    '2回か3回更新した',
    '1〜3回更新した',
    '更新回数の上限を3回に変更',
    '3回更新したのは前職',
    '同僚は3回更新した',
    '更新2回、更新は3回',
    '2回更新したかもしれない',
    'あと3回更新する予定',
    '3回更新のつもり',
    '更新は3回が上限',
    '3回更新したとは言っていない',
    '更新3回は例です',
  ])
    assert.equal(fill(n, q + '。雇止め予告の対象ですか').termCount, undefined, q)
  for (const q of [
    '勤続1年以上',
    '契約期間は2年',
    '空白期間があるが同じ会社で2年',
    '別の会社で勤続1年半',
    '勤続10か月から1年',
    '継続勤務1年弱',
    '勤続1年程度',
    '勤続1年3か月くらい',
    '継続勤務1年を超えない',
    '勤続2年の予定',
    '勤続1年と半年のどちらか',
  ])
    assert.equal(fill(n, q + '。雇止め予告の対象ですか').termService, undefined, q)
  for (const [q, v] of [
    ['更新は1回', 'one'],
    ['更新2回', 'two'],
    ['三回更新した', 'many'],
    ['更新は10回', 'many'],
    ['まだ更新していない', 'zero'],
  ])
    assert.equal(fill(n, q + '。雇止め予告の対象ですか').termCount, v)
})
test('解雇予告の日数と雇止めの予告を混ぜず、送付日は到達日に使わない', () => {
  const samples: [string, number | undefined, number | undefined][] = [
    ['解雇予告は20日前、雇止めは7日前に通知。それぞれの予告期間は？', 20, 7],
    ['雇い止めの予告は満了3日前にされた。これと解雇予告手当を知りたい', undefined, 3],
    ['雇止めの予告と解雇予告手当を教えて。解雇を20日前に予告された', 20, undefined],
    ['満了の29日前に雇止めを通知された。予告日数と解雇予告手当は？', undefined, 29],
    ['雇止めと解雇予告手当を教えて。予告は20日前でした。', undefined, undefined],
    ['雇い止めの予告は30日前に通知。解雇の予告日は不明。', undefined, 30],
  ]
  for (const [q, a, b] of samples) {
    assert.equal(fill('notice', q).notice, a, q)
    assert.equal(fill(n, q).termLead, b, q)
  }
  for (const q of [
    '予告日は2026年3月2日ごろ',
    '通知日は2026年3月2日と2026年3月5日',
    '雇止めの通知日は2026年2月29日',
    '予告日は2026年3月1日に発送',
    '会議は2026年3月2日',
    '雇止めの予告を発送、2026年3月2日投函',
    '昨日予告したのは前職',
    '2026年3月2日以降の予告',
  ])
    assert.equal(fill(n, q).termTold, undefined, q)
  assert.equal(fill(n, '雇い止めで30日前に予告しないといけない？').termLead, undefined)
})

test('申込み・予告・理由証明・上限の5つの選択肢に分け、押したときに先に進む', () => {
  for (const q of [
    '契約更新で雇止めの心配がなくなるのはいつ？',
    '契約更新で雇い止めの不安はなくなる？',
    '何回更新すれば雇い止めされませんか？',
  ]) {
    const prompt = clarify(q)
    assert.ok(prompt, q)
    assert.equal(begin(q).kind, 'choose')
    assert.deepEqual(
      prompt.options.map((x) => ids(x.question)),
      [['conversion'], [r], [n], [l], ['termcap']],
    )
    assert.ok(prompt.options.every((x) => begin(x.question).kind !== 'choose'))
  }
  for (const q of [
    '雇止め予告は何日前に必要？',
    '雇止め理由証明書がほしい',
    '雇止めの心配と年収の税金',
    'パートの更新回数の上限を新設してもいい？',
  ])
    assert.ok(!clarify(q))
  assert.equal(articleIntent('労働契約法第19条の条文を見せて')!.lookup, true)
  assert.equal(articleIntent('労働契約法第19条の更新申込みの条件は？')!.lookup, false)
})
test('短い返答の候補だけを受け付け、否定や保留を逆の意味に解釈しない', () => {
  for (const [idField, dict] of Object.entries(fixedReplies)) {
    const [id, key] = idField.split('.')
    const rule = getRule(id)!
    assert.ok(acceptsText(rule.fields[key], key, rule))
    for (const [value, words] of Object.entries(dict))
      for (const s of words) {
        assert.deepEqual(readReply(rule, key, {}, s), { kind: 'answer', value }, idField + ' ' + s)
        assert.equal(readReply(rule, key, {}, s + 'とは言っていない').kind, 'error', idField + ' ' + s)
      }
    assert.equal(readReply(rule, key, {}, 'あとで').kind, 'skip')
  }
  assert.equal(fill(l, '雇止め理由証明書を請求したい').letterAsked, 'no')
  assert.equal(fill(l, '雇止め理由証明書を請求した').letterAsked, 'yes')
  assert.equal(fill(l, '雇止めの通知を受けた').letterStage, 'told')
  assert.equal(fill(l, '雇止め理由証明書を請求したかもしれない').letterAsked, undefined)
})
test('同じ有期契約に限って選択で更新履歴を引継ぎ。契約が違う場合や条件に矛盾がある場合は提案しない', () => {
  function setup(q: string) {
    let plan = focusTopic(createPlan(q, [n, l]), n)
    const item = itemFor(plan)
    item.session = { ...item.session, facts: { ...notice, termMode: 'rule' }, proposed: [] }
    item.confirmed = true
    return focusTopic(plan, l)
  }
  const h = setup('雇止めの予告と理由証明書')
  assert.deepEqual(
    offers(h).map((o) => o.facts),
    [{ termPrior: 'no', termCount: 'many' }],
  )
  const linked = reuse(h, n)
  assert.equal(itemFor(linked).origins.termPrior.from, n)
  assert.equal(itemFor(linked).session.facts.termCount, 'many')
  for (const q of [
    '前職と現職',
    '同僚の雇止め',
    '別の会社',
    '別の契約',
    '夫婦それぞれ',
    'A社とB社',
    '二人の雇止め',
    '別件',
    '前回と今回',
  ])
    assert.deepEqual(offers(setup(q)), [], q)
  const other = setup('')
  itemFor(other).session.facts = { termCount: 'two' }
  assert.deepEqual(offers(other), [])
  itemFor(other).session.facts = { letterStage: 'early' }
  assert.deepEqual(offers(other), [])
})
test('他分野の更新、他の書類、外国の制度、公務、質問していない論点から有期労働契約の判断を始めない', () => {
  const outsiders = [
    '賃貸借契約',
    '定期借家',
    '借地の契約',
    '火災保険',
    '自動車保険',
    '免許',
    'スマホ',
    '携帯',
    '定期券',
    '請負契約',
    'パスポート',
    '入居契約',
    '業務委託契約',
    'サブスク',
    '通信契約',
    'クレジットカード',
    'レンタル',
    '在留資格',
    '会員',
    'ドメイン',
  ]
  for (const q of [
    ...outsiders.flatMap((t) => [
      t + 'の更新上限を短縮する説明は？',
      t + 'の更新回数の上限を新設する理由は必要？',
    ]),
    '契約更新料の支払い',
    '労働契約法第18条の無期転換',
    '国民健康保険の軽減と雇止め',
    '更新の申込期限は免許の有効期限と同じ？',
    '退職証明書に理由を書く？',
    '解雇理由証明書を請求したい',
    '雇止めで失業給付は何日？',
    '派遣先の都合で打ち切り',
    'アメリカで雇い止め予告の期限は？',
    '会計年度任用職員の雇い止め理由証明書',
    '公務員の雇い止めは30日前に通知？',
    '米国法で雇止めの効力は？',
    '雇止めのあと離職票が届かない',
    '雇止めの予告を受け、退職証明書をもらいたい',
    '雇止めによる退職理由の記載は？',
    '雇止めではなく解雇予告手当を確認したい',
    '産休中の解雇は？',
    '退職証明書がほしい',
    '雇止めの予告期限は聞いていない。税金を教えて',
  ]) {
    assert.deepEqual([...termRequests(q)], [], q)
    assert.deepEqual(
      ids(q).filter((k) => termIds.has(k)),
      [],
      q,
    )
  }
  assert.deepEqual(ids('雇止め理由証明書と退職証明書と離職票が欲しい'), [l, 'exitproof', 'jobletter'])
})
test('複合40問の84論点で仮入力と保留を検査し、設例由来の回答を先回りしない', () => {
  const both = fixedJourneys.find((x) => x.id === 'term-both')!
  for (const e of parts(both)) {
    assert.equal(e.facts.termPrior, undefined)
    assert.equal(decide(e.rule, e.facts).status, e.status)
  }
  assert.throws(
    () => parts({ ...both, omitInactive: { 'termnotice-one-year': ['termService'] } }),
    /有効な回答/,
  )
  assert.throws(
    () => parts({ ...both, omitInactive: { 'termnotice-one-year': ['other'] } }),
    /事例にない回答/,
  )
  assert.equal(fixedExamples.length, 40)
  assert.equal(fixedJourneys.filter((x) => x.reuse).length, 8)
  assert.equal(fixedExamples.flatMap((x) => x.expected).length, 84)
  const fields = fixedExamples.flatMap((x) => {
    const report = inspectQuestion(x)
    assert.ok(report.match, x.question)
    return report.fieldChecks
  })
  assert.equal(fields.length, 381)
  assert.equal(fields.filter((x) => x.expected !== null).length, 91)
})
