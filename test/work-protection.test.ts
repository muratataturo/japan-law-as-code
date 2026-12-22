import assert from 'node:assert/strict'
import { test } from 'node:test'
import { decide, getRule } from '../src/registry.ts'
import { answer, progress, proposals, start } from '../src/consult/dialog.ts'
import { optionsFor } from '../src/consult/options.ts'
import { readReply } from '../src/consult/reply.ts'
import { mayLeaveUnconfirmed } from '../src/consult/prompts.ts'
import { workProtectionIds, workProtectionRequests } from '../src/router/work-protection.ts'
import { protectionReplies } from '../src/consult/work-protection-inputs.ts'
import { workProtectionRules } from '../src/rules/workProtection.ts'
import { single } from '../checks/questions.ts'
import { observe } from '../checks/external/score.ts'
import { workProtectionExamples } from '../checks/compound.ts'
import { inspectQuestion } from '../checks/compound-report.ts'
const today = '2026-12-18'
const cut = getRule('wagecut')!
const pick = (s: string) => observe(s).selected.filter((id) => workProtectionIds.has(id))
const amounts = { avgDaily: 10000, grossPeriod: 200000, largestCut: 5001, allCuts: 20001 }
const q = '平均賃金1万円、賃金総額20万円、減給最大5001円、減給合計2万1円。減給の上限は？'

test('単独の題名・質問を選び、複合12問では判定の取りこぼしと関係ない金額の流用がない', () => {
  assert.deepEqual(new Set(workProtectionRules.map((r) => r.id)), workProtectionIds)
  for (const { name, id, question } of workProtectionRules)
    for (const s of [name, question, ...single.filter((x) => x.id === id).map((x) => x.question)])
      assert.deepEqual(observe(s).selected, [id], s)
  assert.equal(workProtectionExamples.length, 12)
  for (const e of workProtectionExamples) assert.ok(inspectQuestion(e).match, e.question)
})

test('確定した整数円を候補にする。月給・手取り・年収を平均賃金や支払期の総額に置き換えない', () => {
  assert.deepEqual(proposals(cut, q), amounts)
  assert.deepEqual(
    proposals(
      cut,
      '平均賃金は１日１万円、今月の賃金総額は２０万円、最大の１件５，００１円、減給総額２万１円',
    ),
    amounts,
  )
  assert.deepEqual(proposals(cut, '月給20万、平均賃金1万円、減給最大5000円、総額1万'), {
    avgDaily: 10000,
    largestCut: 5000,
  })
  for (const s of [
    '年収5000万円の会社員、日給1万円、月給40万円の減給',
    '手取り20万円、賃金総額30万円くらい',
    '減給。1か月の平均賃金45万円',
    '平均賃金10000円30銭',
    '平均賃金1万円から2万円の間',
    '平均賃金は5000円以上',
    '平均賃金1万か2万',
    '平均賃金20000円、平均賃金10000円',
    '減給後の賃金総額30万円',
    '平均賃金10000.4円、減給1件100.5円',
    '最大の減給1億1円、減給の総額12億円くらい',
  ])
    assert.deepEqual(proposals(cut, s), {}, s)
})
test('不足は減給の前提だけ。両上限を独立に表示し、欠勤控除や前提不明で金額を要求しない', () => {
  const d = start(cut, q)
  assert.equal(progress(d).key, 'cutScope')
  const resolved = progress(answer(d, 'cutScope', 'discipline'))
  assert.equal(resolved.stage, 'ready')
  assert.equal(resolved.decision.status, 'unmet')
  assert.deepEqual(resolved.decision.values, {
    singleLimit: 5000,
    totalLimit: 20000,
    singleOver: 1,
    totalOver: 1,
  })
  assert.ok(resolved.decision.refs.includes('labor.91.1'))
  for (const scope of ['other', 'review']) {
    const review = progress(answer(start(cut), 'cutScope', scope))
    assert.equal(review.stage, 'review')
    assert.deepEqual(review.decision.values, {})
  }
  for (const [n, t] of [
    [0, 1],
    [11, 10],
  ]) {
    const invalid = decide('wagecut', { ...amounts, cutScope: 'discipline', largestCut: n, allCuts: t })
    assert.equal(invalid.status, 'invalid')
    assert.deepEqual(new Set(invalid.fieldsToCheck), new Set(['largestCut', 'allCuts']))
  }
})

test('最大の1件から合計を予断せず、同額と上限直後を選べる。ゼロのときも入力を省略しない', () => {
  const fields = { cutScope: 'discipline', avgDaily: 10001, grossPeriod: 200009 }
  const first = optionsFor(cut, 'largestCut', fields, today).map((x) => x.value)
  assert.deepEqual(first.slice(0, 2), [5000, 5001])
  for (const n of [0, 1, 5001, 19999, 1000000000]) {
    const facts = { ...fields, largestCut: n }
    assert.equal(progress(start(cut, '', facts)).key, 'allCuts')
    const items = optionsFor(cut, 'allCuts', facts, today).map((x) => x.value)
    assert.equal(items[0], n)
    assert.ok(items.every((a) => typeof a === 'number' && a >= n))
    if (n === 0) assert.deepEqual(items, [0])
    if (n > 0 && n <= 20000) assert.ok(items.includes(20001))
  }
})
test('労働契約や賃金から近い言葉だけで天引き・賠償予定を判定しない', () => {
  for (const s of [
    '給与から天引きする住民税の徴収方法を変更したい',
    '市民税の納付書を給与天引きへ変えたい',
    '所得税の申告で寮費を給与から控除できますか',
    '特別徴収の税額通知が届きました。年額12万円です。毎月給与から天引きされるのはいくら？',
    '年収5000万円、所得税の控除と手取りは？',
    '健康保険料を給料から引かれている',
    '仕事のミスで修理代を給与から差し引かれています',
    '会社のスマホ解約違約金はいくら？',
    '賃貸契約の解約で不動産会社が請求する違約金',
    '退職金の所得控除',
    '社宅の敷金の控除',
    '取引先への損害賠償額を契約に書きたい',
    '給料日の振込が休日のときは？',
    '給料日を過ぎても入金がない',
    '会社発行の在職証明書の様式',
    '解雇理由証明書を郵送してもらうには',
    '退職後に源泉徴収票をもらえない',
  ]) {
    assert.equal(workProtectionRequests(s).size, 0, s)
    assert.deepEqual(pick(s), [], s)
  }
  assert.deepEqual(pick('アルバイトをやめたら罰金と言われた。大丈夫？'), ['workpenalty'])
  assert.deepEqual(pick('制服代を給与から控除するのに労使協定が要りますか'), ['paydeduct'])
  assert.deepEqual(pick('解雇予告。会社から理由を文書で出してほしい。'), ['dismissproof'])
  assert.deepEqual(pick('解雇予告。欠勤理由の証明書を出したい。'), [])
})
test('日付と証明内容はひとつに特定できるときだけ。請求の有無や法令上の例外を断定しない', () => {
  const pay = getRule('paycycle')!,
    exit = getRule('exitproof')!
  assert.deepEqual(proposals(pay, '普通の給与を毎月25日に支払う'), {
    payPattern: 'fixed',
    payNature: 'ordinary',
  })
  assert.deepEqual(proposals(pay, '給料は毎月第4金曜日に払う'), { payPattern: 'weekday' })
  for (const s of [
    '毎月25日という給与の支払日は？',
    '給料は毎月20日から25日の間',
    '給料は毎月25日か26日',
    '給料は毎月25日、賞与は12月',
    '給与の振込日が毎月25日のときの休日の扱いは？',
  ]) {
    assert.deepEqual(proposals(pay, s), {}, s)
  }
  assert.equal(mayLeaveUnconfirmed(pay, 'payPattern', { payNature: 'award' }), true)
  assert.equal(mayLeaveUnconfirmed(pay, 'payPattern', { payNature: 'ordinary' }), false)
  assert.deepEqual(proposals(exit, '退職証明書に退職理由を書けますか'), { exitField: 'cause' })
  assert.deepEqual(proposals(exit, '退職証明書に業務内容と給与を書いてください'), {})
  assert.deepEqual(proposals(exit, '勤務期間だけを証明してください。給与はいつ支払われる？'), {
    exitField: 'length',
  })
  assert.deepEqual(proposals(getRule('dismissproof')!, '解雇の理由を証明してほしい'), {})
})
test('聞き返しの短い自然文の別名も選択肢と同じ状態になる', () => {
  for (const [path, replies] of Object.entries(protectionReplies)) {
    const [id, key] = path.split('.')
    for (const [value, words] of Object.entries(replies))
      for (const word of words) {
        assert.deepEqual(
          readReply(getRule(id)!, key, {}, word, today),
          { kind: 'answer', value },
          path + ' ' + word,
        )
      }
  }
})
