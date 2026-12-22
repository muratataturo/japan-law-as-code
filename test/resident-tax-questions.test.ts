import test from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { salaryFacts, salaryScopeWarnings } from '../src/consult/plan/salary-input.ts'
import { begin } from '../src/consult/plan/index.ts'
import { separateTaxRequests } from '../src/consult/plan/tax-questions.ts'

const cases: [string, string[]][] = [
  [
    'salary',
    [
      '年収5000万のそれぞれの税金について教えて',
      '住民税の問合せ先は？ 給与は年収5000万なので税金を試算して',
      '住民税はどこに払う？年収500万の手取りも調べたい',
      'どこに払うかと、年収680万の住民税はいくらか両方聞きたい',
      '税額を試算したい。住民税の証明書についても教えて',
      '確定申告する場合の住民税と所得税を年収480万で試算',
      '年収420万円から住民税の額と内訳を計算してください',
      '市民税はいくら？',
      '国の所得税と県民税それぞれ計算したい',
      '住民税の申告方法と、年収500万の税金を計算して',
    ],
  ],
  [
    'income',
    [
      '課税所得800万の所得税はいくら？住民税の証明はどこで？',
      '住民税の申告はどこで？ 課税所得400万の所得税を計算',
      '所得税を計算したい。別件で住民税の職場への通知について。',
      '課税所得400万の所得税と、住民税の問合せ先',
      '所得税の計算と住民税の申告時期を教えて',
    ],
  ],
  [
    '',
    [
      '個人住民税は誰が納めるの？',
      '市民税の納付先は？',
      '住民税の問い合わせ先',
      '所得税について問い合わせたい',
      '住民税がかかるのは年収いくらから？',
      '住民税が引かれるのは就職後いつからなの',
      '学生で年収150万円、住民税はかかるのかな',
      '住民税を払う市町村が分からない',
      '住民税の控除の対象になる扶養家族は？',
      '年収600万。住民税の通知書の再発行の手続きは？',
      '住民税が非課税のときの給付金の対象ですか？',
      '会社員です。住民税を年金から引くのをやめられる？',
      '配偶者に住民税の滞納があったら？',
      '住民税は何のために使いますか',
      '住民税が去年の倍なのはなぜ？',
      '上場株式の配当は所得税と別の申告方式に出来ますか',
      '住民税がかかり始めるのは何月',
      'どんな人が住民税を払う必要がありますか',
      '住民税の計算用のパンフはありますか',
      '年収400万円で、所得税の相談窓口を探しています',
      '住民税と所得税の違いを知りたい',
      '年収650万の住民税は引越しでどうなる？',
      '所得税の納付窓口はどこ？',
      '住民税の課税証明がほしい',
    ],
  ],
]

test('住民税や所得税の手続、課税方法、課税の有無は給与の試算と区別する', () => {
  assert.deepEqual(observe('年収は5000万円。住民税の額と所得税の内訳と確定申告について').selected, [
    'salary',
    'payfile',
  ])
  assert.deepEqual(observe('年収400万だと住民税の申告は必要？').selected, ['townfile'])
  for (const [expect, rows] of cases)
    for (const question of rows)
      assert.deepEqual(observe(question).selected, expect ? [expect] : [], question)
})

test('就職・退職から前年の所得を案内し、通知への不服は通知の教示を確認する。証明書や他の税の案内を混ぜない', () => {
  const examples: [string, string[]][] = [
    [
      'tax-year-local',
      [
        '新卒で就職したあと、個人住民税はいつからかかりますか',
        '去年の冬に退職したら今年も住民税を払うのですか',
      ],
    ],
    ['appeal-address', ['市民税の税額決定通知書に不服がある場合、どうしたらいい？']],
  ]
  for (const [id, rows] of examples)
    for (const q of rows) {
      assert.deepEqual(observe(q).selected, [], q)
      assert.ok(
        guidesFor(q).some((g) => g.id === id),
        q,
      )
    }
  for (const q of [
    '森林環境税の課税台帳の証明書とは何ですか',
    '区民税の非課税所得にはどんな種類がありますか',
    '市民税の証明書に前年の所得が記載される時期は？',
  ]) {
    assert.ok(
      !guidesFor(q).some((g) => ['untaxed-income', 'forest-purpose', 'tax-year-local'].includes(g.id)),
      q,
    )
  }
})

function pairs(left: string[], right: string[], expected: string[], joins: string[]) {
  for (const other of left)
    for (const [i, request] of right.entries())
      for (const join of joins) {
        for (const q of [other + join + request, request + join + other]) {
          assert.deepEqual(observe(q).selected, [expected[i]], q)
          if (request.includes('5000万')) {
            const b = begin(q)
            assert.equal(
              b.kind === 'plan' &&
                b.plan.items.find((p) => p.session.rule.id === 'salary')?.session.facts.gross,
              50000000,
              q,
            )
          }
        }
      }
}
test('二つの相談432通りで、管轄や書類を聞いた後も独立した計算依頼とその入力を残す', () => {
  pairs(
    [
      '住民税の証明書はどこで取る',
      '就職後いつから住民税が課される',
      '去年退職したけど今年も住民税がかかるの',
      '住民税の問い合わせ先',
      '住民税の申告時期',
      '配当は住民税で別の課税方式を選べるか',
      '市民税に不服がある時はどこへ',
      '住民税の納税通知書はなぜ届く',
      '市民税の申告方法',
    ],
    [
      '年収5000万のそれぞれの税金について教えて',
      '給与年収840万だと手取りはいくら',
      '課税所得480万円の所得税はいくら',
      '所得税を計算したい',
      '贈与税を計算したい',
      '法定の休憩時間を知りたい',
    ],
    ['salary', 'salary', 'income', 'income', 'gift', 'break'],
    ['。', '？', 'と、', '、それから'],
  )
})

test('並列する名詞句を分離し、税目の列挙、条件の「だと」、千区切りを維持する', () => {
  pairs(
    ['住民税の問い合わせ先', '住民税の申告時期', '市民税の申告方法'],
    ['年収5000万の税金の内訳', '給与年収900万の手取りの試算', '課税所得600万の所得税の計算', '贈与税の計算'],
    ['salary', 'salary', 'income', 'gift'],
    ['と'],
  )
  for (const q of ['年収5,000万円だと、所得税と住民税は？', '住民税と所得税の内訳を年収5000万で試算']) {
    assert.equal(separateTaxRequests(q), q)
    assert.deepEqual(observe(q).selected, ['salary'])
  }
})

test('前年の給与に試算年を当てはめない。別の退職時期を切り離せても年の確認は残す', () => {
  for (const q of [
    '去年の年収500万円、住民税はいくら？',
    '前年に退職して年収600万だけど住民税はかかる？',
    '昨年の所得です。年収800万の住民税を計算',
    '住民税がかかるか、去年の給与は年収500万です',
  ])
    assert.equal(salaryFacts(q).gross, undefined, q)
  const q = '前年に退職した人に住民税がかかるのはなぜ？年収500万の税金を試算して'
  assert.equal(salaryFacts(q).gross, 5000000)
  assert.ok(salaryScopeWarnings(q).some((t) => t.includes('年の指定')))
})

test('年収と住宅ローン控除の事情を先に書いた場合は、試算の範囲外と分かるようにする', () => {
  for (const q of [
    '年収5000万円で扶養と住宅ローン控除があります。住民税は？',
    '住民税は？給与収入は600万で医療費控除がある',
  ]) {
    const b = begin(q)
    assert.equal(b.kind, 'plan', q)
    if (b.kind === 'plan') {
      assert.deepEqual(
        b.plan.items.map((p) => p.session.rule.id),
        ['salary'],
      )
      assert.equal(b.plan.items[0].session.facts.profile, undefined)
      assert.ok(
        b.plan.notices.some((t) => t.includes('反映できません')),
        q,
      )
    }
  }
  assert.deepEqual(observe('年収600万で住宅ローン控除の申告先は？住民税は？').selected, [])
})
