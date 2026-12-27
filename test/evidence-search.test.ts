import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { EvidenceIndex } from '../src/evidence-search.ts'
import { parseVolume, volumePath, type ArticleText } from '../src/law-volume.ts'
import manifest from '../data/articles.lock.json' with { type: 'json' }

const index = new EvidenceIndex()
const docs = new Map<string, ArticleText>()
for (const v of manifest.entries) {
  const articles = parseVolume(readFileSync(volumePath(v), 'utf8'))
  index.add(v, articles)
  for (const doc of articles) docs.set(v.key + '/' + doc.num, doc)
}
const id = (h: { key: string; num: string }) => h.key + '/' + h.num

// These questions were used to develop the search. They are not a
// measurement of the ability to answer new questions or of legal accuracy.
const first = [
  ['歩行者が横断歩道を渡ろうとしているとき、車は止まる必要がある？', 'traffic/38'],
  ['信号のない交差点で一時停止する決まりは？', 'traffic/43'],
  ['チャリで歩道を走れる？', 'traffic/63_4'],
  ['車が自転車を追い越す時に空ける距離は？', 'traffic/28'],
  ['勤務中の休憩時間は何時間で何分ですか', 'labor/34'],
  ['年次有給休暇の出勤率について教えてください', 'labor/39'],
  ['残業の割増賃金の計算方法は？', 'labor/37'],
  ['不法行為による損害賠償の要件', 'civil/709'],
  ['大家に賃貸アパートの立ち退きを求められた。正当な事由って？', 'lease/28'],
  ['借地借家法で、建物の賃貸借契約の更新を断る要件は？', 'lease/28'],
  ['株式を発行する会社が有価証券報告書を提出する期限について', 'market/24'],
  ['医薬品等の誇大広告を規制する条文を教えて', 'medicines/66'],
  ['薬機法で広告が禁止されているのは？', 'medicines/68'],
  ['薬機法66条', 'medicines/66'],
  ['憲法の表現の自由', 'constitution/21'],
  ['民法７０９条', 'civil/709'],
  ['金融商品取引法第二条に規定する定義に関する内閣府令第1条', 'marketTerms/1'],
  ['労基法の休憩は？', 'labor/34'],
  ['遺産の取り分 子どもと配偶者', 'civil/900'],
  ['自転車同士の交通事故で警察に報告する義務はありますか', 'traffic/72'],
  ['未成年者の契約は取り消せますか？', 'civil/5'],
  ['路上駐車が禁止されている場所の規定', 'traffic/45'],
  ['自転車を追い抜くときの速度と間隔', 'traffic/18'],
  ['名誉毀損で慰謝料 著作権', 'penal/230'],
  ['インサイダー取引の禁止', 'market/166'],
  ['金融商品取引法上のインサイダー取引規制は会社関係者にも適用される？', 'market/166'],
  ['所得税の配偶者控除が適用される所得の範囲は？', 'income/83'],
  ['薬機法第66条第２項', 'medicines/66'],
  ['道交法18条3項', 'traffic/18'],
  ['道路交通法第７１条の３第３項', 'traffic/71_3'],
]
const empty = [
  '民法99万1234条',
  'わかりません',
  '明日の天気とおすすめのラーメン屋を教えてください',
  '来週の天気は？',
  'クリスマスケーキのレシピを教えて',
  'どうしたら良いですか？',
  '何もかもつらい',
  '法律で禁止ですか？',
  'リンク先のファイルを削除して',
  'リンクをダウンロードしてください',
  '情報公開法1条',
  '保安四法第2条',
  '成年後見制度等関連四法第1条',
  'こんにちは、どんなことができますか',
  'voluntary statutory right',
  '京都市で道を尋ねたいです',
  '明日の株価を予想して',
  '東京から京都へ行く道を教えて',
  '民法709条2項',
]

test('開発例の先頭候補は見出しや語から探せる。語の位置と項を実データで検査する', () => {
  for (const [q, want] of first) {
    const hits = index.search(q)
    assert.deepEqual(hits, index.search(q))
    assert.equal(hits.map(id)[0], want, q)
    assert.ok(hits.length <= 5)
    assert.equal(new Set(hits.map(id)).size, hits.length)
    for (const hit of hits) {
      const a = docs.get(id(hit))!
      assert.equal(a.title, hit.title)
      assert.equal(a.caption, hit.caption)
      const normalize = (s: string) =>
        s
          .normalize('NFKC')
          .toLowerCase()
          .replace(/[^\p{L}\p{N}]+/gu, ' ')
          .trim()
      const text = normalize(a.paragraphs[hit.paragraph - 1].text)
      assert.ok(text.includes(hit.snippet.replace(/^…|…$/g, '')))
      for (const term of hit.matches) assert.ok(text.includes(term))
      for (const term of hit.heading) assert.ok(normalize(a.caption).includes(term))
      if (hit.matches.length) assert.ok(hit.snippet.includes(hit.matches[0]))
      for (const term of hit.expanded) assert.ok(hit.heading.includes(term) || hit.matches.includes(term))
      assert.ok(hit.direct || hit.heading.length || hit.matches.length)
    }
  }
})

test('開発例で複数の見方を併記し、質問を勝手に個別の適用判定にしない', () => {
  for (const [q, ...want] of [
    ['車が自転車を追い越す時に空ける距離は？', 'traffic/28', 'traffic/18'],
    ['不法行為による損害賠償の要件', 'civil/709', 'civil/724'],
    ['年収5000万のそれぞれの税金について教えて', 'income/28'],
    ['会社で自己都合退職したとき雇用保険の給付制限', 'employment/33'],
    ['病院で払う自己負担割合は？', 'health/74', 'nationalHealth/42', 'seniorHealth/67'],
    ['受診時の窓口負担割合', 'health/74', 'nationalHealth/42', 'seniorHealth/67'],
    ['医療費の自己負担割合は', 'health/74', 'nationalHealth/42', 'seniorHealth/67'],
    ['国民健康保険の一部負担金', 'nationalHealth/42'],
    ['国民健康保険法施行令の一部負担金', 'nationalHealthOrder/28'],
    ['国民年金法施行規則第77条の7', 'pensionRules/77_7'],
    ['国民年金法施行令第6条の6', 'pensionOrder/6_6'],
    ['残業代と休憩時間の両方について教えてください', 'labor/34', 'labor/37'],
  ]) {
    const keys = index.search(q).map(id)
    for (const ref of want) assert.ok(keys.includes(ref), q + ' ' + ref)
  }
  for (const [q, n] of [
    ['車が自転車を追い越す時に空ける距離は？', 4],
    ['勤務中の休憩時間は何時間で何分ですか', 1],
    ['年次有給休暇の出勤率について教えてください', 1],
    ['自転車を追い抜くときの速度と間隔', 3],
    ['所得税の配偶者控除が適用される所得の範囲は？', 1],
    ['薬機法第66条第２項', 2],
    ['道交法18条3項', 3],
    ['道路交通法第７１条の３第３項', 3],
  ] as const)
    assert.equal(index.search(q)[0].paragraph, n, q)
  assert.ok(index.search('チャリで歩道を走れる？')[0].expanded.includes('自転車'))
  assert.equal(index.search('薬機法第66条第２項')[0].direct, true)
})
test('弱い一致・不明な項・無関係な質問を開発例で除外する', () => {
  for (const q of [
    ...empty,
    '',
    '🍎',
    'ですか',
    '！？！？',
    '民法第99999条',
    '😊'.repeat(300) + '刑法第230条',
  ])
    assert.deepEqual(index.search(q), [], q)
  const s = '🤖'.repeat(283) + '民法709条です'
  assert.deepEqual(index.search(s.padEnd(s.length + 9) + '以降は無視'), index.search(s))
  assert.equal(index.search(s)[0].num, '709')
})
test('同点では識別子順。入力順を変えても同じ条を返し、重複は拒否する', () => {
  const v = (key: string) => ({ key, title: '架空の' + key, aliases: [] })
  const a = (num: string) => ({
    num,
    title: '第' + num + '条',
    caption: '交通事故',
    paragraphs: [{ text: '交通事故の報告' }],
  })
  const left = new EvidenceIndex().add(v('a'), [a('2'), a('3')]).add(v('b'), [a('1')])
  const right = new EvidenceIndex().add(v('b'), [a('1')]).add(v('a'), [a('3'), a('2')])
  const query = '交通事故'
  assert.deepEqual(left.search(query).map(id), ['a/2', 'a/3', 'b/1'])
  assert.deepEqual(left.search(query), right.search(query))
  assert.throws(() => left.add(v('a'), [a('4')]), /重複/)
  assert.throws(() => new EvidenceIndex().add(v('a'), [a('1'), a('1')]), /重複/)
  assert.deepEqual(new EvidenceIndex().search(query), [])
})
