import assert from 'node:assert/strict'
import test from 'node:test'
import { observe } from '../checks/external/score.ts'
import {
  missingDetails,
  detailQuestion,
  checkDetail,
  needsPicture,
  splitMissingSubject,
  type DetailPrompt,
} from '../src/consult/missing-details.ts'
import { readRequests } from '../src/consult/plan/requests.ts'
import { guidesFor } from '../src/consult/guides.ts'

type Kind = Exclude<NonNullable<DetailPrompt['retain']>['kind'], 'subject'>
const prompts: Record<Kind, string[]> = {
  desk: [
    '匿名で相談できますか？',
    '短時間でも相談してよい？',
    'どんな支援を受けられる？',
    '相談したらどんな手続がいる？',
    '何でも相談できるんでしょうか？',
    '相談は無料？',
    '電話で相談できますか？',
    '相談の予約は必須ですか？',
    'お名前を出さずに相談できますか？',
  ],
  absence: ['職場で肩身が狭く、急に欠勤しがちです。', '職場で突然の早退が続き、同僚に申し訳ないです。'],
  sign: [
    '次の標識は何を表していますか？',
    'この標識はどういう意味？',
    'この標識が表すのは何？',
    '次の道路標識は何を示す？',
  ],
  diagram: [
    '図の交差点ではどの車が先ですか？',
    'この図の場合は一時停止しないといけませんか？',
    'この写真の道は自転車で通れますか？',
    '図のような交差点の手前30mで追い越してもよい？',
    'この信号の色で自転車は進める？',
    'この図の無信号の横断歩道で追い越しできますか？',
  ],
}
const expected: Record<Kind, string[]> = {
  desk: ['labor-hotline', 'care-tokyo', 'labor-desk'],
  absence: ['care-balance', 'childcare', 'sick', 'labor-desk'],
  sign: ['sign-stop', 'sign-slow', 'sign-no-entry'],
  diagram: [],
}
const guides = (q: string) => guidesFor(q).map((x) => x.id)

test('補足前に答えを決めず、全候補で元の文を保持する。選んだ窓口・目的・標識だけを開く', () => {
  for (const k of Object.keys(prompts) as Kind[])
    for (const q of prompts[k]) {
      const p = missingDetails(q)
      assert.ok(p?.retain, q)
      assert.equal(p.retain.kind, k, q)
      assert.equal(needsPicture(q), k === 'sign' || k === 'diagram')
      assert.deepEqual(observe(q).selected, [], q)
      assert.deepEqual(guides(q), [], q)
      assert.equal(p.retain.choices.length, expected[k].length)
      for (const [i, { detail }] of p.retain.choices.entries()) {
        assert.equal(checkDetail(p, detail), '', q)
        const merged = detailQuestion(p, detail)
        assert.equal(merged, q + '\n補足　' + detail)
        assert.equal(missingDetails(merged), undefined)
        assert.equal(readRequests(merged).length, 1)
        assert.deepEqual([...observe(merged).selected, ...guides(merged)], [expected[k][i]], merged)
      }
    }
})
test('補足・置換の上限を送信する文全体で判定。空の補足や質問の繰返しは確定しない', () => {
  const prompt = missingDetails(prompts.desk[0])!
  assert.equal(detailQuestion(prompt, '  '), '')
  const n = 300 - detailQuestion(prompt, 'A').length + 1
  assert.equal(checkDetail(prompt, 'あ'.repeat(n)), '')
  assert.match(checkDetail(prompt, 'あ'.repeat(n + 1)), /300/)
  assert.equal(detailQuestion(prompt, '  ほかの相談所　'), prompts.desk[0] + '\n補足　ほかの相談所')
  for (const v of ['わからない', 'はい', '相談窓口', '？？', '匿名で相談できますか？', 'これは違法？'])
    assert.ok(checkDetail(prompt, v), v)
  const replace = missingDetails('これは違法ですか？')!
  assert.equal(detailQuestion(replace, '  年収500万円の税額は？  '), '年収500万円の税額は？')
  assert.match(checkDetail(replace, 'あ'.repeat(301)), /^300/)
})
test('窓口や図が特定済みの相談、事件、相続等の別領域に不足の補完は求めない', () => {
  for (const q of [
    '裁判所に匿名で相談できる？',
    '労基署に匿名で相談するには？',
    '税務課に名前を出さずに相談したい',
    '匿名で相談するために弁護士会に行ける？',
    'この標識に徐行と書いてある。どういう意味？',
    'この標識を撤去してほしい',
    'この標識の前で交通事故が起きた。通報先は？',
    '図のような宅地を相続しました。私道の共有持分も対象ですか？',
    '子どもの病気で突然の欠勤が続き、職場で困っています',
    '会社都合の早退が続いた。賃金に影響する？',
    'この信号は赤点滅。通行するには？',
    '図書館の近くは駐停車禁止？',
  ])
    assert.equal(missingDetails(q), undefined, q)
  for (const q of [
    '東京の職場の介護相談は匿名でできる？',
    '都内の病院に仕事と介護の相談を匿名でしたい',
    '東京都以外の仕事と介護の両立相談は匿名でできる？',
    '社内の窓口に介護しながら仕事を続ける件を相談したい',
  ]) {
    assert.ok(!guides(q).includes('care-tokyo'), q)
  }
})
test('2つの質問で片方が補足待ちならそちらだけを止める。短い続きや同じテーマを切り離さない', () => {
  const salary = '年収5000万円の税金は？'
  for (const question of [
    prompts.desk[0],
    prompts.sign[0],
    prompts.diagram[1],
    '職場で急な欠勤が続いて肩身が狭い。どうすれば？',
  ]) {
    for (const pair of [
      [question, salary],
      [salary, question],
    ]) {
      const parts = readRequests(pair.join(' '))
      assert.deepEqual(
        parts.map((x) => x.question),
        pair,
      )
      const result = parts.find((x) => x.question === salary)!.initial
      assert.ok(result.kind === 'plan')
      assert.deepEqual(
        result.plan.items.map(({ session }) => [session.rule.id, session.facts]),
        [['salary', { gross: 50000000 }]],
      )
      const pending = parts.find((x) => x.question === question)!.initial
      assert.equal(pending.kind, 'choose')
    }
  }
  for (const q of [
    '匿名で相談できますか？総合労働相談コーナーについてです',
    'この標識の意味は？自転車に乗っています',
    'この標識の意味は？同じ標識の下に補助標識もありますか？',
    '「この標識の意味は？」と「年収5000万円の税金は？」を比べる',
    '年収は500万円です。税金は？',
    '匿名で相談できますか？その場合、年収を伝えますか？',
  ])
    assert.deepEqual(splitMissingSubject(q), [q], q)
})
test('説明にある手前の距離は1つだけ提案。曖昧な距離、車間距離、複数値のときは空欄', () => {
  const prompt = missingDetails('この図の無信号の横断歩道で追い越しできますか？')!
  for (const [text, cm] of [
    ['横断歩道の手前２０ｍで走行中の車を追い越します', 2000],
    ['普通車です。横断歩道の手前29.99mです。', 2999],
    ['横断歩道の手前ちょうど30mです', 3000],
    ['横断歩道の手前30メートル1センチ', 3001],
    ['横断歩道の手前20mか30m'],
    ['横断歩道の手前約30m'],
    ['車間距離は20m'],
    ['横断歩道の手前2 0m'],
    ['横断歩道の手前20m。別の車は30m先'],
    ['横断歩道の手前20m以上'],
    ['横断歩道の手前20mではなく30m'],
  ] as const) {
    const q = detailQuestion(prompt, text),
      [part] = readRequests(q)
    assert.ok(part.initial.kind === 'dialog', text)
    const session = part.initial.session
    assert.equal(session.rule.id, 'crosspass')
    assert.deepEqual(session.facts, cm ? { distance: cm } : {}, q)
    assert.deepEqual(session.proposed || [], cm ? ['distance'] : [], q)
  }
})
