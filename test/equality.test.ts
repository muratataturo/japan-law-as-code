import assert from 'node:assert/strict'
import test from 'node:test'
import { getRule, decide } from '../src/registry.ts'
import { progress, answer, start, proposals, selectTopic } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { optionsFor } from '../src/consult/options.ts'
import { begin } from '../src/consult/plan/index.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { equalityIds } from '../src/router/equality.ts'
import { equalityReplies } from '../src/consult/equality-inputs.ts'
import { equalityRules } from '../src/rules/equality.ts'
import { observe } from '../checks/external/score.ts'
import { single } from '../checks/questions.ts'
import { equalityExamples } from '../checks/compound.ts'
import { inspectQuestion } from '../checks/compound-report.ts'

const today = '2026-12-18'
const clinic = getRule('visitweeks')!
const vote = getRule('strikevote')!
test('職場についての単独の題名・質問と18件の複合相談を照合し、個別の前提だけを提案する', () => {
  assert.deepEqual(new Set(equalityRules.map((r) => r.id)), equalityIds)
  for (const { id, name, question } of equalityRules)
    for (const s of [name, question, ...single.filter((e) => e.id === id).map((e) => e.question)])
      assert.deepEqual(observe(s).selected, [id], s)
  assert.equal(equalityExamples.length, 18)
  for (const e of equalityExamples) assert.ok(inspectQuestion(e).match, e.question)
})

test('妊娠中の休みに複数の意味があるときは選択を待つ。健診なら妊娠週数を引き継ぐ', () => {
  const q = '妊娠24週で、どれくらい休める？'
  const entry = begin(q)
  assert.equal(entry.kind, 'choose')
  assert.deepEqual(
    entry.matches.map((x) => x.id),
    ['visitweeks', 'prenatal', 'postpartum'],
  )
  assert.ok(entry.matches.every((m) => !m.direct))
  for (const { id } of entry.matches)
    assert.deepEqual(selectTopic(id, q).facts, id === 'visitweeks' ? { gestation: 24 } : {})
  for (const s of [
    '妊娠24週で、妊婦健診ではどれくらい休める？',
    '妊娠中です。現在２４週。健診で休みたい',
    '妊娠二十四週で会社の健診休暇を申請したい',
    '現在の妊娠週数は24週です。通院時間は？',
  ])
    assert.deepEqual(proposals(clinic, s), { gestation: 24 }, s)
  for (const s of [
    '妊娠24週くらいで健診',
    '妊娠24週目',
    '妊娠24週ごと',
    '出産まで24週',
    '妊婦健診は現在10週後に予約',
    '妊娠24週、妊娠36週の比較',
    '妊娠24週から35週の健診',
    '妊娠二4週',
    '友人が妊娠24週で健診',
    '妊娠46週',
    '妊娠24週でした',
    '妊娠22.5週の健診',
  ])
    assert.deepEqual(proposals(clinic, s), {}, s)
  assert.deepEqual(readReply(clinic, 'gestation', {}, '妊娠第２４週', today), { kind: 'answer', value: 24 })
})

test('健診の間隔は指示がない場合だけ。期間の両端と保留時の聞き返しも確認', () => {
  for (const [gestation, weeks] of [
    [0, 4],
    [23, 4],
    [24, 2],
    [35, 2],
    [36, 1],
    [45, 1],
  ]) {
    const dialog = start(clinic, '妊娠' + gestation + '週、妊婦健診に必要な時間は？')
    assert.equal(progress(dialog).key, 'visitAdvice')
    const r = progress(answer(dialog, 'visitAdvice', 'regular')).decision
    assert.deepEqual(r.values, { weeks })
    assert.deepEqual(r.refs, ['equality.17.1', 'equalityRules.2_5.1'])
  }
  for (const v of ['directed', 'after', 'review']) {
    const state = progress(answer(start(clinic), 'visitAdvice', v))
    assert.equal(state.stage, 'review')
    assert.deepEqual(state.decision.values, {})
    assert.equal(state.key, undefined)
    const withKnownWeek = decide('visitweeks', { visitAdvice: v, gestation: 20 })
    assert.equal(withKnownWeek.status, 'review')
    assert.deepEqual(withKnownWeek.values, {})
  }
})

test('施行前のカスハラを現行制度で判定せず、併記の独立した相談を残す', () => {
  for (const when of ['2026年9月30日', '令和8年9月', '2026-09-10', '昨年', '改正前']) {
    const q = when + 'のカスハラの要件を知りたい。会社にカスハラを相談したら配置転換された。'
    const entry = begin(q)
    assert.equal(entry.kind, 'choose', when)
    assert.deepEqual(entry.matches, [])
    assert.ok('notices' in entry && entry.notices.some((n) => n.includes('2026年10月1日')))
    assert.deepEqual(observe(q + ' 労働組合との団体交渉を会社が拒否できる？').selected, ['bargain'])
  }
  assert.deepEqual(observe('2026年10月1日、顧客の要求はカスハラに該当する？').selected, ['customercheck'])
  for (const s of [
    'カスハラならどこに相談したらいい？',
    'カスハラでどう対応する？',
    'パワハラの相談先は？',
  ]) {
    assert.deepEqual(observe(s).selected, [])
    assert.ok(guidesFor(s).some((g) => g.view === 'work-incident'))
  }
  assert.deepEqual(observe('カスハラになるかと相談窓口を知りたい').selected, ['customercheck'])
})

test('聞き取れていない要素、時期の近さ、相談の事実だけから不利益の理由を断定しない', () => {
  const p = { powerRelation: 'yes', powerRange: 'no', powerImpact: 'yes' }
  assert.deepEqual(decide('powercheck', p).values, { count: 2, all: 0 })
  assert.equal(decide('powercheck', { ...p, powerImpact: 'review' }).status, 'review')
  const r = { reportTopic: 'customer', reportAction: 'report' }
  assert.equal(decide('reportharm', r).status, 'missing')
  assert.equal(decide('reportharm', { ...r, reportConsequence: 'timing' }).status, 'review')
  assert.deepEqual(decide('reportharm', { ...r, reportConsequence: 'because' }).values, { banned: 1 })
  assert.equal(
    decide('reportharm', { ...r, reportTopic: 'job', reportConsequence: 'because' }).status,
    'review',
  )
  assert.deepEqual(proposals(getRule('reportharm')!, 'カスハラとパワハラの相談をしたら降格された'), {})
  assert.deepEqual(proposals(getRule('reportharm')!, '会社でのセクハラを相談したら異動になった'), {
    reportTopic: 'sexual',
  })
})

test('母数・賛成票の混同を避ける。過半数に必要な票と不足数を示し、議決方法に例外があれば保留', () => {
  for (const q of [
    '100人全員が投票、51人賛成',
    '投票者百名、賛成五十一票',
    '投票した全員の人数は１００名。賛成した人数は５１票',
  ]) {
    assert.deepEqual(proposals(vote, q), { voteMembers: 100, voteYes: 51 }, q)
  }
  for (const s of [
    '投票した全員の人数は1,00人',
    '投票者11人で棄権者5人、賛成6票',
    '全組合員100人中60人が参加、賛成51票',
    '投票者は5人か10人',
    '賛成票が11票足りない',
    '投票者0人',
    '投票者数11000000人',
    '投票者100人、投票者50人',
    '投票者数100人中賛成51人で棄権あり',
  ])
    assert.deepEqual(proposals(vote, s), {}, s)
  assert.deepEqual(proposals(vote, '組合員100人中51人が賛成'), { voteYes: 51 })
  for (const n of [1, 2, 3, 15, 50, 101, 10000000]) {
    const facts = { voteMethod: 'members', voteMembers: n }
    const choices = optionsFor(vote, 'voteYes', facts, today).map((o) => o.value)
    const minimum = Math.trunc(n / 2) + 1
    assert.ok(choices.includes(minimum) && choices.includes(minimum - 1))
    assert.equal(new Set(choices).size, choices.length)
    const r = decide('strikevote', { ...facts, voteYes: minimum - 1 })
    assert.equal(r.status, 'unmet')
    assert.deepEqual(r.values, { minimum, shortfall: 1 })
    assert.equal(decide('strikevote', { ...facts, voteYes: minimum }).status, 'met')
    assert.equal(decide('strikevote', { ...facts, voteYes: n + 1 }).status, 'invalid')
  }
  for (const v of ['stricter', 'other', 'review'])
    assert.equal(progress(answer(start(vote), 'voteMethod', v)).stage, 'review')
})

test('似た言葉でも、異なる制度や職場以外の話を自動で扱わない', () => {
  for (const q of [
    '妊婦健診の助成はいくらですか',
    'アパートの契約更新手当の違いを教えて',
    '健康保険組合に加入したら手当が減った',
    'パワハラ防止研修の要件は？',
    '学校でのいじめはどこに相談？',
    'ストライキ中の給料は？',
    '労働組合を作りたい',
    '免許証の更新に性別の記載は必要？',
    '株主総会の決議で過半数が必要ですか',
    'パートで働いているが、扶養に入れる年収と税金が知りたい',
    'カスハラ対策の義務化はいつから',
  ])
    assert.deepEqual(
      observe(q).selected.filter((id) => equalityIds.has(id)),
      [],
      q,
    )
})

test('短い返答を選択肢に対応させ、分からないことを無理に確定させない', () => {
  for (const [path, replies] of Object.entries(equalityReplies)) {
    const [id, key] = path.split('.')
    for (const [value, words] of Object.entries(replies))
      for (const w of words)
        assert.deepEqual(
          readReply(getRule(id)!, key, {}, w, today),
          { kind: 'answer', value },
          path + ' ' + w,
        )
  }
})
