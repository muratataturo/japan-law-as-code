import assert from 'node:assert/strict'
import test from 'node:test'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { residentCaseViews } from '../src/consult/resident-case-views.ts'
import { residentFacts } from '../src/consult/resident-inputs.ts'
import { salaryFacts } from '../src/consult/plan/salary-input.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { clarify } from '../src/consult/clarify.ts'
import { readRequests } from '../src/consult/plan/requests.ts'

const cards = (q: string) => guidesFor(q).map((g) => g.view ?? g.id)
const topics = (q: string) => observe(q).selected
const questions: Record<keyof typeof residentCaseViews, string[]> = {
  'payroll-report': [
    '自分で税の申告をしたことがない会社員です。給料から住民税を天引き。どんな資料で決まりますか。',
    '会社の給与から市民税が引かれています。計算する元はどういう書類？',
    '区民税は勤務先で天引き。額は何を根拠に決めるの？',
  ],
  'first-payroll-tax': [
    '新卒で入社した翌年の6月、給料から区民税を急に引かれました',
    '就職2年目で住民税を天引き。なぜ今年から？',
    '社会人二年目。住民税が引かれ始めて手取りが減った理由は？',
    '入社2年目になり給与から住民税が引かれるようになった。なぜ今？',
  ],
  'pension-filing': [
    '公的年金を受給し始めました。住民税の手続はありますか？',
    '先月から年金を受け取るようになった。市民税は何をすればよい？',
    '老齢年金の受給開始で市民税の手続きを知りたい',
  ],
  'no-income-filing': [
    '私は去年は無収入です。個人住民税の申告はいる？',
    '所得がゼロの人も町民税は申告しないとだめ？',
    '昨年中に収入が全くなかった。住民税は申告が必要なの？',
  ],
  'municipal-rates': [
    '住民税は自治体による違いがあるの？',
    '住む市によって住民税は変わるの？',
    '地域ごとに個人住民税の金額は異なりますか？',
  ],
  'couple-tax': [
    '妻はパート勤務です。私と妻の税金はどう変わりますか',
    '配偶者が働き始めました。夫婦それぞれの税金はどうなる？',
    '夫のパート収入が増えたら私の住民税にも影響がある？',
    '僕の妻の給与収入が120万になる予定。夫婦の税金はどう変わる？',
  ],
  'dependent-bill': [
    '扶養内で働いたのに住民税の納税通知書が来た。なぜ？',
    '配偶者に扶養されているのに市県民税の納付書を受け取りました。どうして？',
    '扶養の範囲で調整したのに町民税の通知が届いた',
  ],
  'tax-free-benefits': [
    '失業給付に所得税はかかりますか',
    '障害基礎年金や遺族厚生年金に税金はかかる？',
    '雇用保険の基本手当と遺族年金は非課税ですか？',
    '失業保険の給付金と障害年金に税金が掛かるの？',
  ],
  'taxes-on-severance': [
    '退職手当から引かれる税金を知りたいです',
    '退職金にどんな税金がかかりますか？',
    '退職金の税金について説明してほしい',
  ],
}

// New paraphrases for development. None are new held-out observations.
test('税額や申告の要否を決める相談と、通知や所得の仕組みを知りたい相談を区別する', () => {
  for (const [key, qs] of Object.entries(questions)) {
    const view = residentCaseViews[key as keyof typeof residentCaseViews]
    for (const q of qs) {
      assert.deepEqual(topics(q), [], q)
      const g = guidesFor(q).find((g) => g.view === key)
      assert.ok(g, q)
      for (const prop of ['id', 'answer', 'title', 'limit', 'refs', 'sources'] as const)
        assert.deepEqual(g[prop], view[prop], q + ' ' + prop)
    }
  }
  assert.deepEqual(
    new Set(cards('失業手当と遺族年金にも税金がかかりますか')),
    new Set(['tax-free-benefits', 'resident-exempt-income']),
  )
  assert.deepEqual(cards('雇用保険の基本手当に市民税が掛かりますか'), ['resident-exempt-income'])
  assert.deepEqual(cards('障害年金には所得税がかかる？'), ['tax-free-benefits'])
  assert.deepEqual(
    new Set(cards('退職金から住民税を天引きされたのに翌年に納税通知書が届きました')),
    new Set(['resident-retirement-pay', 'tax-year-local']),
  )
  assert.deepEqual(cards('家屋敷の市民税の納付書が2通届いた。均等割は二重？'), ['resident-enquiry'])
  assert.deepEqual(
    new Set(cards('区民税の申告をしたい。どのような申告方法を選べますか')),
    new Set(['resident-return', 'resident-form']),
  )
})

const moves = [
  ['令和8年2月3日に', '福岡市から北九州市へ引っ越しました', '2026-02-03'],
  ['２０２６／１／１付で', '大阪府から兵庫県へ転居しました', '2026-01-01'],
  ['2025年12月31日に', '川崎市に転入', '2025-12-31'],
  ['2026-01-02に、', '宇都宮市から東京に引越し', '2026-01-02'],
  ['令和八年一月二日に', 'A区からB市に転居', '2026-01-02'],
  ['2026年4月1日から', '横浜市に住み始めた。転居後', '2026-04-01'],
  ['2026/2/28に', '県外へ引越した', '2026-02-28'],
  ['２０２６年３月２日に', '他市に住所を移しました', '2026-03-02'],
  ['2025-10-01より', '京都に引っ越したのに', '2025-10-01'],
]
const notDates = [
  '2026年1月2日に転居先を契約した',
  '2026年1月2日に引っ越しの手続きをした',
  '2026年1月2日に転入届を提出',
  '2026年1月2日付けで住民票の異動',
  '2026-01-02に引っ越し業者に頼んだ',
  '2026年1月2日に引越しを決めた',
  '2026年1月2日に届いた転居先の通知',
  '2026年1月2日付の納付書',
  '2026-01-02に転居予定',
  '2026年1月2日に転居したわけではない',
  '転居日は2026年1月2日じゃない',
  '2026年2月29日に岐阜市へ転居',
  '2026年1月2日に兄の家に引越したらしい',
  '私の父は2026年1月2日に仙台市へ引越し',
  '配偶者が2026年1月2日に転居',
  '私と妻は2026年1月2日に移住した',
  '子どもは2026年1月2日に転居した',
  '2026年1月2日に何度も引越し',
  '仮に2026年1月2日に転入したら',
  '2026年1月2日に転居と2026年1月4日に転居',
  '2026年1月2日に転居済、2月にもう一度引越し',
  '2026年1月2日頃に引越した',
  '2026年1月2日に転居していない',
  '2026年1月2日に転居。訂正します',
  '2026年1月2日に転居するか迷う',
  '2026年1月2日に転居できるか不明',
  '2026年1月2日に転居したい',
  '転居日は2026年1月2日より前',
  '2026年1月2日ごろに転居',
  '2026年1月2日から勤務開始で転居を相談',
  '2026年1月2日に発行した証明書を転居先に提出',
  '2026年1月2日に転居する予定だったが延期',
  '2026/1/2にとなりの市へ転入の手続',
  '2026-01-02に引越ししたか覚えていない',
  '2026年1月2日には転居前の市に住んでいました',
  '元の市発行の2026年1月2日の転居証明',
  '転居日は2026年1月2日かもしれない',
  '転居日は2026年1月2日から3日',
  '転居日は2026年1月2日か4日のどちらか',
  '転居日は2026年1月2日と聞いたが違うかも',
]
const bill = (year: string) => '。市役所から' + year + 'の個人住民税の通知が届きました。課税先は？'
const place = (q: string) => residentFacts('resplace', q)!
test('転居と市役所から届いた年度を結びつける。自治体の名前、国内転居の確認は提案しない', () => {
  for (const [d, where, moved] of moves) {
    for (const year of ['令和8年度', '令和八年度', '２０２６年度', 'Ｒ８年度']) {
      const q = d + where + bill(year)
      assert.deepEqual(place(q), { moved, fiscal: 2026 }, q)
      assert.deepEqual(topics(q), ['resplace'], q)
      assert.ok(cards(q).includes('resident-location'), q)
    }
  }
  assert.deepEqual(
    place(
      '2026年1月10日に盛岡市から秋田市へ転居した。市役所から2026年度の住民税の通知。新居側に納めるのではないですか？',
    ),
    { moved: '2026-01-10', fiscal: 2026 },
  )
  for (const q of notDates) assert.equal(place(q + bill('令和8年度')).moved, undefined, q)
  for (const y of [
    '2026年度と2027年度',
    '2025年から2026年度',
    '2026年度から翌年度',
    '去年から2026年度',
    '2026年度〜2027年度',
    '2026年度又は2027年度',
  ]) {
    assert.equal(place('引越しました' + bill(y)).fiscal, undefined, y)
  }
})
test('転居後に届いた通知書の税目を尋ね、元の事実だけを引き継ぐ', () => {
  for (const d of ['2026年1月2日', '令和8年1月2日', '2026/01/02']) {
    const q = d + 'に市外へ引っ越しました。以前の市から令和8年度の納税通知書が届きました。どうして？'
    assert.deepEqual(topics(q), [], q)
    const pick = clarify(q)!
    assert.equal(pick?.subject, 'tax-notice', q)
    assert.deepEqual(
      pick.options.map((o) => o.label),
      ['個人住民税', '固定資産税', '税目が分からない'],
    )
    const [resident, property, unknown] = pick.options.map((o) => o.question)
    assert.deepEqual(topics(resident), ['resplace'], resident)
    assert.deepEqual(place(resident), { moved: '2026-01-02', fiscal: 2026 })
    for (const option of [property, unknown]) assert.deepEqual(topics(option), [], option)
    assert.ok(cards(property).includes('property-tax-post'))
    assert.ok(cards(unknown).includes('tax-slip'))
  }
  for (const q of [
    '引越し後に前の市から住民税の通知が来ました。二重払いですか？',
    '引越し後に新旧二つの市から住民税の納付書が届いた',
    '住民税。転居した後、2通の通知書が来ました。',
  ]) {
    assert.deepEqual(topics(q), [], q)
    assert.ok(cards(q).includes('resident-enquiry'), q)
  }
})

test('手続の資料、死亡退職、給付の対象者、法人のお金を家族の年収や転居として扱わない', () => {
  for (const q of [
    '2年前に就職した会社の住民税の特別徴収義務を知りたい',
    '生活保護の受給中です。市役所に年金を申告しないといけませんか？',
    '老齢年金は課税の対象ですか？',
    '障害年金を受給し始めたので医療費控除の住民税の申告方法を知りたい',
    '遺族年金の源泉徴収票の再発行が必要です',
    '死亡退職金の税金はいくら？',
    '配偶者の退職手当から引かれる所得税の計算は？',
    '障害年金とアルバイトの合計で非課税世帯ですか',
    '年金の所得控除は自治体による違いがある？',
    '引越しで住民票の住所を変更。市役所で発行する課税証明書はいつ届く？',
    '引越先に住民税の通知が届かないので再発行したい',
    '私は法人の市民税を申告したことがない',
    '別件で、前の市で働きました。勤務先の住所に住民税の納付書が届いた',
    '住民税の申告書をどこでもらえるのか知りたい',
  ]) {
    assert.ok(!topics(q).some((id) => ['salary', 'resplace', 'townfile'].includes(id)), q)
    assert.ok(!guidesFor(q).some((g) => g.view && Object.hasOwn(residentCaseViews, g.view)), q)
  }
})

const bundled: [string, string][] = [
  [
    '年収5000万円です。所得税、住民税、申告の要否と、2026年1月2日に千葉市へ引越した場合の2026年度の納付先も知りたい',
    'salary payfile townfile resplace',
  ],
  [
    '年収５千万。住民税・所得税の内訳と確定申告の要否、引越した年の住民税の納付先を知りたい',
    'salary payfile resplace',
  ],
  [
    '年収5000万の所得税と住民税の申告が必要か知りたい。転居後の住民税の納付先はどこ？',
    'payfile townfile resplace',
  ],
  [
    '年収5000万円の手取りと各税額、年末調整の対象と確定申告の要否、住民税の申告の要否を教えてください。',
    'salary yearadjust payfile townfile',
  ],
  [
    '年収5000万の所得税と住民税の内訳。確定申告が必要？引っ越したけど、住民税はどちらに払う？',
    'salary payfile resplace',
  ],
  [
    '給与年収5000万円で住民税と所得税をそれぞれいくら払う？ 退職時の住民税の一括徴収も知りたい。',
    'salary resexit',
  ],
  [
    '年収5,000万円。所得税と住民税の内訳と申告が必要か、納付書の年税額194,500円を普通徴収で4回に分けると各期いくら？',
    'salary payfile resbill',
  ],
  ['年収5000万。住民税と所得税、それぞれの額と確定申告が必要か知りたい', 'salary payfile'],
  [
    '年収5000万円の税金と手取り。年末調整と確定申告、住民税申告は必要？',
    'salary yearadjust payfile townfile',
  ],
  [
    '年収五千万円の所得税、住民税、申告義務と転居後の課税地について知りたい',
    'salary payfile townfile resplace',
  ],
  [
    '給与年収5000万。税金の内訳と年末調整・確定申告の要否、転居した後に住民税を払う市はどちらですか？',
    'salary yearadjust payfile resplace',
  ],
  ['年収5千万で所得税、住民税、確定申告の要否、引越し後の住所地の課税先', 'salary payfile resplace'],
  ['年収5000万円の所得税と住民税の申告先はどこ？', ''],
  ['年収5000万です。引越した年の住民税はどこに納める？', 'resplace'],
  ['年収5000万円の税金の内訳は？住民税は普通徴収で1回ごとにいくらか教えて', 'salary resbill'],
  [
    '年収5000万の所得税、住民税の内訳と確定申告、住民税の申告、年末調整の対象かも知りたい',
    'salary payfile townfile yearadjust',
  ],
  ['給与年収5000万の所得税と住民税。確定申告は済ませたが住民税も申告が必要？', 'salary townfile'],
  ['年収5000万円の所得税と住民税の申告は必要？', 'payfile townfile'],
]
test('申告だけ、別々の税額、住民税の転居・期割を同じ金額に結び付けずに開く', () => {
  for (const [q, ids] of bundled) {
    const picked = ids.split(' ').filter(Boolean)
    assert.deepEqual([...topics(q)].sort(), picked.sort(), q)
    if (picked.includes('salary')) assert.deepEqual(salaryFacts(q), { gross: 50000000 }, q)
  }
  const q = bundled[0][0]
  assert.deepEqual(topics(q), ['salary', 'payfile', 'townfile', 'resplace'])
  assert.deepEqual(place(q), { fiscal: 2026, moved: '2026-01-02' })
  assert.ok(topicsFor(q).notices.some((n) => n.includes('2027年度') && n.includes('1月1日')))
  assert.deepEqual(residentFacts('resbill', bundled[6][0]), { annual: 194500 })
  assert.deepEqual(residentFacts('resexit', '2月に会社を退職。残りの住民税はどう納める？'), {
    timing: 'winter',
  })
  assert.deepEqual(residentFacts('resexit', '秋に会社を退職。残りの住民税はどう納める？'), {})
})

test('別件の2つの相談で案内・税目・条件を混ぜない', () => {
  const items = Object.entries(questions).map(([key, qs]) => [key, qs[0].replace(/[。！!？?]+$/u, '')])
  let count = 0
  for (const [id, q] of items)
    for (const [next, r] of items) {
      if (id === next) continue
      const text = q + '。別件で、' + r + '。'
      const parts = readRequests(text)
      assert.equal(parts.length, 2, text)
      assert.ok(cards(parts[0].question).includes(id), text)
      assert.ok(cards(parts[1].question).includes(next), text)
      for (const p of parts) assert.equal(p.initial.kind, 'choose', text)
      count++
    }
  assert.equal(count, 72)
})
