import test from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { clarify } from '../src/consult/clarify.ts'
import { residentViews, type ResidentView } from '../src/consult/resident-views.ts'
import { residentPhrases } from '../src/router/resident-context.ts'

const cards = (s: string) => guidesFor(s).map((g) => g.view ?? g.id)
const topics = (s: string) => observe(s).selected
const situations: Record<ResidentView, string[]> = {
  'side-collection': [
    '給与のほかに副業をしています。住民税だけ自分で納めたい',
    '副業分の住民税を会社の天引きではなく自分で払いたい',
    '勤め先が２つある。副業の住民税だけ普通徴収にしたい',
    '本業以外の所得の市民税を自分で支払いたいです',
    'Ｗワークの住民税を自分で納付できますか？',
  ],
  'side-filing': [
    '副業の収入は20万円未満です。申告は必要？',
    '副収入が二十万円以下なら所得税と住民税の申告は不要ですか',
    '兼業での所得は２０万円ちょうど。医療費控除で申告するときに含めるの？',
    '医療費控除を使うとき副業の所得が20万円以下なら申告しなくてもいい？',
    '副業の所得が２００，０００円以下の手続きは何ですか',
  ],
  'yearly-slips': ['普通徴収の納付書をまとめて払っていい？', '普通徴収の4期分を一括で納付したい'],
  'tax-payers': [
    'パートをしていても住民税を払う必要はある？',
    '個人住民税は世帯単位？',
    '住民税は夫の扶養でも通知が来たのはなぜ？',
  ],
  'tax-compare': [
    '所得税と個人住民税を比較したい',
    '住民税と所得税の違いが知りたい',
    '給与の所得税と住民税の違いは？',
  ],
  'resident-groups': [
    '市民税・県民税の課税主体の違いは？',
    '県民税と市民税は同じものですか',
    '都民税分も区の収入ですか',
  ],
  'two-notices': [
    '給料から住民税が天引きされていて、自宅にも納付書が届いた',
    '住民税が給料から引かれているのに、納付書も受け取りました。二重払い？',
    '会社が市民税を特別徴収しているのに自宅にも通知が届きました',
  ],
  'resident-medical-overview': ['医療費控除の仕組みはどうなっていますか', '医療費控除って何ですか？'],
}
test('用語や納め方の質問を税額の計算に置き換えず、条件に合わせた説明を表示', () => {
  for (const [view, questions] of Object.entries(situations)) {
    const expected = residentViews[view as ResidentView]
    for (const q of questions) {
      assert.deepEqual(
        topics(q),
        q === '副収入が二十万円以下なら所得税と住民税の申告は不要ですか' ? ['townfile'] : [],
        q,
      )
      const card = guidesFor(q).find((g) => g.view === view)
      assert.equal(card?.id, expected.id, q)
      assert.equal(card?.title, expected.title, q)
      assert.equal(card?.answer, expected.answer, q)
      assert.equal(card?.limit, expected.limit, q)
      assert.deepEqual(card?.refs, expected.refs, q)
      assert.deepEqual(card?.sources, expected.sources, q)
    }
  }
})
test('金額・対象・通知を混同せず、一文ごとに求められた内容を保つ', () => {
  const cases: [string, string[], string[]][] = [
    ['給与年収5000万円の税金それぞれ、住民税の払い方も教えて', ['salary'], ['resident-direct']],
    [
      '所得税と住民税を比較したい。給与年収900万円の税金も試算して',
      ['salary'],
      ['tax-year-local', 'tax-compare'],
    ],
    [
      '給料は年収5000万。住民税の通知が届かない。所得税と住民税をそれぞれいくら払う？',
      ['salary'],
      ['local-tax-post', 'local-tax-salary'],
    ],
    [
      '給与が年間5000万円。住民税と所得税の内訳は？副業分の住民税を自分で納めるには？',
      ['salary'],
      ['side-collection'],
    ],
    ['所得税と住民税では税率は違いますか？', ['income'], ['tax-compare']],
    ['住民税と所得税の計算方法はどう違うの？', ['income'], ['tax-year-local', 'tax-compare']],
    ['所得税と住民税の申告は別物？', [], ['resident-filing']],
    ['10月から年金の住民税天引きが急に増えたのはなぜ？', ['respension'], ['local-tax-pension']],
    ['退職したのに住民税の通知が届きました。なぜですか？', [], ['tax-year-local']],
    ['住民税を給与の特別徴収から普通徴収に変えたい', [], ['resident-direct', 'resident-salary']],
    ['退職金の住民税と所得税はそれぞれいくら？', [], ['resident-retirement-pay']],
    ['住民税の課税の流れを知りたい', [], ['tax-year-local', 'resident-direct', 'resident-salary']],
    ['退職所得の所得割とは？', [], ['resident-retirement-pay']],
    ['所得割とは何ですか', [], ['resident-parts']],
    ['失業して住民税の納付書が来た理由は？', [], ['tax-year-local']],
  ]
  for (const [q, want, help] of cases) {
    assert.deepEqual(topics(q), want, q)
    assert.deepEqual(cards(q), help, q)
  }
})
test('税目や目的を短い質問から決めつけない。11の選択先が再質問のループや未対応にならない', () => {
  const groups: [string, string[]][] = [
    ['計算方法は？', ['salary', 'income', 'resbill', 'break']],
    ['納付書が届きました', ['resident-direct', 'two-notices', 'tax-year-local', 'tax-slip']],
    ['副業はどうやって税金を払うの？', ['side-filing', 'side-collection', 'tax-return-desk']],
  ]
  for (const [q, expected] of groups) {
    assert.deepEqual(topics(q), [], q)
    assert.deepEqual(cards(q), [], q)
    const x = clarify(q)
    assert.equal(x?.options.length, expected.length, q)
    for (const [i, opt] of x!.options.entries()) {
      assert.equal(clarify(opt.question), undefined, opt.label)
      assert.deepEqual([...topics(opt.question), ...cards(opt.question)], [expected[i]], opt.label)
    }
  }
  for (const q of [
    '税金の納税通知書が届いた。どうして？',
    '市役所から納付書がきた',
    '納税通知書は届いたが金額が分からない',
  ])
    assert.equal(clarify(q)?.subject, 'tax-notice', q)
  assert.equal(clarify('給与と副業の住民税は？')?.options.length, 3)
})
test('他の文の税目や数値を根拠に説明を差し替えない。個人住民税と他制度を区別する', () => {
  const controls = [
    '副業の収入は20万円未満。贈与税の申告は必要？',
    '２０万円のものを買った。申告は必要？',
    '会社で保険料が天引きだけど自宅にも国民健康保険の納付書が来た',
    '市役所から軽自動車税の納付書が届きました',
    '固定資産税の普通徴収の納付書を一括で払いたい',
    '事業所税と法人の市民税の違いは？',
    '法人市民税の均等割とは？',
    '副業ではない給与の住民税を自分で払う',
    '住民税の所得割とは？所得税と贈与税の違いは？',
    '住民税の申告は必要ですか？子どもへ20万円を贈与した。',
    '医療費控除の対象になる交通費は？',
    '区民税のことはどこに相談できますか',
    '健康保険の特別徴収とは？',
    '公的年金の天引きが10月に増えたのはなぜ？',
  ]
  for (const q of controls) {
    assert.deepEqual(
      guidesFor(q).filter((g) => g.view && Object.hasOwn(residentViews, g.view)),
      [],
      q,
    )
    assert.ok(!topics(q).includes('respension'), q)
  }
  for (const q of [
    '法人市民税の均等割とは？',
    '事業所税と法人の市民税の違いは？',
    '固定資産税の普通徴収の納付書を一括で払いたい',
  ])
    assert.deepEqual(
      guidesFor(q).filter((g) => g.id.startsWith('resident-')),
      [],
      q,
    )
  assert.deepEqual(residentPhrases(['副業がある', '贈与税は', '申告は必要']), [
    '副業がある',
    '贈与税は',
    '申告は必要',
  ])
  assert.equal(clarify('軽自動車税の納付書が届いた'), undefined)
  assert.equal(clarify('給与収入が500万円、所得税の計算方法は？'), undefined)
})
