import assert from 'node:assert/strict'
import test from 'node:test'
import { observe } from '../checks/external/score.ts'
import { clarify } from '../src/consult/clarify.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { begin } from '../src/consult/plan/index.ts'

// Hand-labelled, original development examples. These do not measure unknown-question accuracy.
// A guide gives a bounded explanation. It is never a substitute for an individual calculation.
const suites: [question: string, topic: string, guide: string][][] = [
  [
    ['介護休暇は何日まで？', 'carebreak', ''],
    ['介護休業は有給ですか？', '', 'care-wages'],
    ['介護休業給付の支給要件は？', '', 'care-benefit'],
    ['介護休業給付金の申請先は？', '', 'care-filing'],
    ['介護休業の個別周知は会社の義務ですか？', '', 'care-business'],
    ['要介護認定を受けていない親でも介護休業は可能？', '', 'care-status'],
    ['介護休業は何回まで分割できる？', 'careleave', ''],
    ['パート収入が年140万円なら税金と手取りはいくら？', 'salary', ''],
    ['自転車で横断歩道の手前の停止車両の横を通ってもいい？', 'crossblind', ''],
    ['年収5000万のそれぞれの税金について教えて', 'salary', ''],
  ],
  [
    ['介護休暇の日数は？', 'carebreak', ''],
    ['介護休業が無給かを聞きたい。', '', 'care-wages'],
    ['介護休業の制度の個別周知は会社の義務ですか？', '', 'care-business'],
    ['介護休業給付金は誰が申請？', '', 'care-filing'],
    ['要介護認定のない家族でも介護休業は利用できる？', '', 'care-status'],
    ['親の介護をしながら働き続けたい。', '', 'care-balance'],
    ['年収600万の所得税と住民税を知りたい。', 'salary', ''],
    ['介護休業給付金の計算をしたい。', 'carepay', ''],
    ['介護保険サービスの利用料はいくら？', '', 'care-service'],
    ['介護休業の記録と保存が必要？', '', 'care-record'],
  ],
]

function check(q: string, topics: string[] = [], guides: string[] = []) {
  const expected = (xs: string[]) => [...new Set(xs.filter(Boolean))].sort()
  assert.deepEqual(observe(q).selected.sort(), expected(topics), q)
  assert.deepEqual(
    guidesFor(q)
      .map((x) => x.id)
      .sort(),
    expected(guides),
    q,
  )
}
test('介護・転職・税・交通の20単独文と180通りの順序付き質問で、別の制度の金額や税を起動しない', () => {
  let count = 0
  for (const suite of suites) {
    for (const [a, x, u] of suite) {
      check(a, [x], [u])
      for (const [b, y, v] of suite) {
        if (a === b) continue
        check(a + ' ' + b, [x, y], [u, v])
        count++
      }
    }
  }
  assert.equal(count, 180)
})
function facts(q: string, id: string) {
  const result = begin(q)
  const sessions =
    result.kind === 'dialog'
      ? [result.session]
      : result.kind === 'plan'
        ? result.plan.items.map((x) => x.session)
        : []
  return sessions.find((s) => s.rule.id === id)?.facts
}
test('単独の年収だけを給与に使い、支給日数と介護休暇の取得済日数を混ぜない', () => {
  const part = suites[0][7][0],
    full = suites[0][9][0],
    benefit = suites[0][2][0]
  for (const [salary, gross] of [
    [part, 1400000],
    [full, 50000000],
  ] as const) {
    for (const q of [salary + benefit, benefit + salary]) assert.deepEqual(facts(q, 'salary'), { gross }, q)
  }
  for (const q of [part + full, full + part]) assert.deepEqual(facts(q, 'salary'), {})
  const taken = '要介護の家族は2人、今年度に介護休暇を3日取得済み。あと何日？'
  assert.deepEqual(facts(taken, 'carebreak'), { familyCount: 2, careUsed: 3 })
  const q = taken + '介護休業給付金の1支給単位の支給日数は？'
  assert.deepEqual(facts(q, 'benefitdays'), {})
  assert.deepEqual(facts(q, 'carebreak'), { familyCount: 2, careUsed: 3 })
})
test('勤務先と休み方とお金の3つの曖昧さを明示し、各選択肢が正しい根拠や判定に進む', () => {
  const prompts: [string, [string[], string[]][]][] = [
    [
      '勤務先が変わり前に介護休業を取った。今の勤め先に引き継ぐ？',
      Array.from({ length: 3 }, (): [string[], string[]] => [[], ['care-employer']]),
    ],
    [
      '介護休業中にもらえるお金は？',
      [
        [[], ['care-wages']],
        [['carepay'], []],
        [['carepay'], ['care-wages']],
      ],
    ],
    [
      '介護のための休みは何日？',
      [
        [['carebreak'], ['care-purpose']],
        [['careleave'], []],
        [['carebreak', 'careleave'], []],
      ],
    ],
  ]
  for (const [q, target] of prompts) {
    check(q)
    const c = clarify(q)
    assert.ok(c?.subject === 'care-work', q)
    assert.equal(c.options.length, target.length)
    for (const [i, option] of c.options.entries()) {
      assert.equal(clarify(option.question), undefined)
      check(option.question, ...target[i])
    }
  }
})
test('申請手続と期限、会社からの賃金と給付、取得日数と支給単位を区別する', () => {
  const scenarios: [string, string[], string[]][] = [
    ['前の会社で介護休業を30日1回取得済みです。転職後に何日取れますか？', [], ['care-employer']],
    ['介護休業の取得記録に日数を記載する必要がありますか？', [], ['care-record']],
    ['介護休業給付金をもらえるのは通算何日まで？', [], ['care-benefit']],
    ['同じ父への介護休業給付は合計何日分出ますか？', [], ['care-benefit']],
    ['介護休業給付の通算支給日数を教えて', [], ['care-benefit']],
    ['介護休業給付を受ける条件は？', [], ['care-benefit']],
    ['前の会社で介護休業給付をもらいました。今の会社で給付対象？', [], ['care-benefit']],
    ['介護休業給付金の1支給単位の支給日数', ['benefitdays'], []],
    ['介護休業の残日数と介護休業給付の支給日数はどれくらい？', ['careleave', 'benefitdays'], []],
    ['介護休業給付はいつ誰がどこに申請？', ['carefile'], ['care-filing']],
    ['介護休業給付の対象と必要な加入期間と申請期限は', ['carefile', 'benefitqual'], ['care-benefit']],
    ['介護休業と介護休暇の給与や日数の違い', ['careleave', 'carebreak'], ['care-wages']],
    ['介護休業給付金の申請で必要な書類は？', [], ['care-filing']],
    ['介護休業中は無給。介護休業給付金っていくらもらえますか？', ['carepay'], ['care-wages']],
    ['介護休業給付の要件と失業給付の所定給付日数は？', ['jobdays'], ['care-benefit']],
    ['介護休業を取ると賃金は出ますか？介護休暇の日数も教えて', ['carebreak'], ['care-wages']],
    ['介護休暇の上限は？介護休業は有給？', ['carebreak'], ['care-wages']],
    ['介護休業中の手当の支給日数と金額', ['carepay', 'benefitdays'], []],
    [
      '介護休業での給与受取と介護休業給付金の申請先と期限を教えて',
      ['carefile'],
      ['care-wages', 'care-filing'],
    ],
    ['介護休業中の自己都合退職には有給休暇が使えますか？', [], []],
    ['介護休業で賃金をもらう。給付は非課税ですか？', ['benefitfree'], ['care-wages']],
    ['介護サービスはどうすれば受けられる？費用の自己負担は？', [], ['care-service']],
  ]
  scenarios.push(['介護保険サービスで消費税が非課税になるのはどのような場合ですか？', [], []])
  for (const row of scenarios) check(...row)
})
test('自己負担の案内は第2号の特定疾病と所得による例外範囲を明記する', () => {
  const [service] = guidesFor('介護サービスの負担は何割？')
  assert.equal(service.id, 'care-service')
  assert.match(service.answer, /65歳以上は所得/)
  assert.match(service.limit, /第2号被保険者は特定疾病.*所得にかかわらず1割/)
  assert.ok(service.sources.includes('careFee'))
})
