import assert from 'node:assert/strict'
import test from 'node:test'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { roadFacts } from '../src/consult/road.ts'
import { clarify } from '../src/consult/clarify.ts'
import { readRequests } from '../src/consult/plan/requests.ts'

// Authored after reviewing the misses. Keep separate from first impressions.
const examples: Record<string, string[]> = {
  'road-office': [
    '県道にミラーを付けてもらう窓口は？',
    '道路のカーブミラーの向きがずれて怖い',
    '歩道をきれいに舗装してもらえますか',
    '市道の側溝のふたを新しく付けてほしい',
    '道路沿いに排水溝を作ってください',
    '町道のカーブに反射鏡を付けてほしい',
    '道の相談室に相談したい、舗装の要望です',
    '歩道の舗装を直せませんか',
  ],
  'road-signal': [
    '通学路に横断歩道を作ってほしい',
    '交差点の横断歩道の白線がかすれたので塗り直してほしい',
    '近所の市道の最高速度を下げてほしい',
    '通学路を一方通行にしてください',
    '横断歩道の白線が見えません。どこに相談すれば？',
    '青信号が短いので調整を依頼したい',
    '規制標示が消えていて危ない',
    '学校の前で車のスピードを制限してほしい',
    '道路の横断歩道が薄くなってきた。どこに連絡を？',
  ],
  'road-maintenance': [
    '道路の草むしりをお願いしたい',
    '路肩に伸びた草木を切ってほしい',
    '側溝の中に泥がたまっています。清掃の相談先は？',
    '市道の排雪を依頼したい',
    '国道の除雪をお願いします',
    '歩道の雪をどけてください',
    '道路に木の枝が出ているので切ってほしい',
    '側溝の泥をさらってもらうには？',
    '路面の雪を取り除いてください',
  ],
  'road-damage': [
    '県道の端で溝ぶたが割れた。どこへ連絡すればいい？',
    '側溝のふたが外れています',
    '道路沿いでグレーチングがずれて危険です',
    '路肩が崩れそうです',
    '県道の穴を見つけたので連絡したい',
  ],
  'road-damage road-office': [
    '崩れた路肩を補修する担当課はどこですか',
    '市道の側溝の蓋が壊れたので修理を依頼します',
    '壊れたガードレールと路面の大きな穴を修繕してもらうには？',
  ],
  'road-occupation road-use': [
    '市道に看板を設置する時の許可は？',
    '公共の道路を通行以外の用途に使いたい',
    '歩道に広告板を出して営業するには申請が必要？',
    '国道に看板を立てたい',
    '道路占用と道路使用の両方の要件は何？',
  ],
  'road-payment': [
    '交通反則切符に指印は必須？',
    '青キップにサインしないとだめ？支払いはいつまで？',
    '交通反則通告制度の流れが知りたい',
    '青切符の供述書には必ず押印するの？',
    '反則金の仮納付の期限を知りたい',
  ],
  'road-control': [
    '青信号は何秒おきに変化するの',
    '赤信号の長さはいつも同じ？',
    '信号機が切り替わる時間は誰が決めてるの？',
    '交通信号機の周期はどう決まる？',
  ],
  'road-signal-origin': ['信号の色が3色なのはなぜ？', '信号機に赤・黄・青を使う理由を知りたい'],
  'bike-vehicle': [
    '道路交通法上の自転車の定義を教えて',
    '手でこぐタイプの車いすも自転車に含まれる？',
    '一輪車は道交法上の自転車なの？',
    '自転車も乗用車と同様に車の一種ですか？',
  ],
  'bike-vehicle electric-check kick-check': [
    '電動アシスト付きの自転車と電動キックボードは自転車に入る？',
    '自転車の定義は？電動キックボード、電動アシスト自転車、車いすも知りたい。',
  ],
  'bike-reverse': [
    '自転車は道路の右と左のどっちでも通れますか？',
    '自転車で車道を走るときは左右どちらでも走れる？',
  ],
  'bike-passenger': [
    'ママチャリの荷台に友達を乗せてもいい？',
    '自転車に乗る際に大人を荷台に乗せるのは禁止でしょうか',
  ],
  'bike-warning': ['自転車の取り締まりはどうなっていますか？', '自転車の利用者への取り締まりの方針は？'],
  '': [
    '私道の除雪を依頼したい',
    '家の庭に伸びた木の枝を切ってほしい',
    '敷地内の排水溝を清掃してもらえませんか',
    '車道の除雪車の運転には何の免許が必要？',
    '道路の看板のデザイン費用を教えて',
    '隣家の塀が壊れたので賠償してほしい',
    '市道に設置した広告板の占用料の金額を計算して',
    '横断歩道を写した写真を修整してほしい',
    '家のカーブミラーが壊れた',
    '横断歩道の絵を描いてほしい',
    '鉄道の信号機の周期を教えて',
    '道路に止めていた車のタイヤが割れた',
    '横断歩道橋を新設してほしい',
    '一時停止の規制標識に何度も違反した',
    'ショッピングモールの駐車場内の側溝の蓋が外れた',
    '原付免許の取り方を教えてください',
    '原付の免許を取得したい。受験方法は？',
    '交通違反の指導取締りの目的は何ですか？',
    '警察はなぜチャイルドシートを取り締まるの？',
    '米国の交通信号の周期と調整は？',
    '一輪車の購入費を知りたい',
    '青い切符を買いたい。領収書にサインは必要？',
    '信号機を模した工作の作り方を教えて',
    '廊下の白線を塗り直してほしい',
    '道路の左か右を通っていた自転車の修理代',
    '路上にある個人のお店の看板を自分で外してもいい？',
    '車いすの選び方の相談をしたい',
    '市道の舗装工事を受注する手続きは？',
  ],
}
const ids = (q: string) =>
  guidesFor(q)
    .map((x) => x.id)
    .sort()
const expected = (key: string) => key.split(' ').filter(Boolean).sort()
test('設備の要望・通報・手続・運転の区別と対象外の相談を90通りで確認する', () => {
  assert.equal(Object.values(examples).flat().length, 90)
  for (const [targets, qs] of Object.entries(examples)) {
    for (const q of qs) {
      assert.deepEqual(ids(q), expected(targets), q)
      const s = observe(q)
      const needsDate =
        q === '青キップにサインしないとだめ？支払いはいつまで？' || q === '反則金の仮納付の期限を知りたい'
      assert.deepEqual([s.selected, s.suggestions], [needsDate ? ['ticketdays'] : [], []], q)
    }
  }
})
test('明示した別件を前後から独立させ、案内の宛先を逆にしない', () => {
  const choices = Object.entries(examples).map(
    ([key, qs]) => [key, qs[0].replace(/[。！!？?]+$/u, '')] as const,
  )
  let n = 0
  for (const [left, q] of choices)
    for (const [right, r] of choices) {
      if (q === r) continue
      const text = q + '。別件で、' + r + '。'
      const list = readRequests(text)
      assert.deepEqual(
        list.map((p) => ids(p.question)),
        [expected(left), expected(right)],
        text,
      )
      for (const p of list) assert.equal(p.initial.kind, 'choose', p.question)
      n++
    }
  assert.equal(n, 210)
})
test('署名を求める欄、信号周期、冬の対応と側溝、複数の車種に別々の説明と資料を使う', () => {
  for (const [q, v, term, key] of [
    ['県道の除雪と側溝の清掃を依頼したい', 'seasonal-care', '作業が必要な箇所', 'roadSnow'],
    ['交差点の横断歩道が消えかかっています。引き直してください', 'road-marking', '警察', 'roadSignRules'],
    ['青切符の署名は必須？支払いの期限は？', 'ticket-overview', '供述書欄', 'roadTicket'],
    ['路面の雪を取り除いてください', 'winter-service', '除雪の出動基準', 'roadSnow'],
    ['道路の側溝が詰まりました。清掃をお願いしたい', 'drainage-cleaning', '排水用', 'roadDitches'],
    ['公共の道路に木の枝が伸びて困るので切ってください', 'plants', '所有者', 'roadCare'],
    ['信号機の周期はどう決まる？', 'signal-time', '交通量', 'roadClock'],
    ['電動キックボードも車いすも自転車に該当する？', 'bicycle-definition', '一輪車', 'cycleHandbook'],
  ] as const) {
    const g = guidesFor(q).find((x) => x.view === v)
    assert.ok(g, q)
    assert.ok((g.answer + g.limit).includes(term), v)
    assert.ok(g.sources.includes(key))
    assert.ok(g.refs.length)
  }
  for (const q of [
    '反則金の支払いと賃貸契約の署名は？',
    '仮納付の期限はいつ？',
    '青切符の納付方法。別件で契約書に押印が必要？',
  ])
    assert.ok(!guidesFor(q).some((x) => x.view === 'ticket-overview'), q)
  for (const q of ['警察は何故チャイルドシートを取り締まるの？', '指導取締りの目的は？'])
    assert.equal(clarify(q), undefined)
  assert.deepEqual(observe('チャイルドシートは何歳まで必要？').selected, ['childseat'])
})
test('乗る本人を明示したときだけヘルメットの立場を補う', () => {
  for (const q of [
    '自転車の運転者本人にヘルメットが必要？',
    '自転車を運転する時のヘルメットは？',
    '自分で自転車をこぐ場合はヘルメットが必要？',
  ])
    assert.deepEqual(roadFacts('helmet', q), { role: 'driver' }, q)
  for (const q of [
    '自転車のヘルメット着用義務は？',
    '自転車を運転するとき子どもにヘルメットをかぶらせる？',
    '自転車の運転者ではない同乗者のヘルメットは？',
    '自転車の運転者本人と保護者、ヘルメットは誰の義務？',
    '自転車の運転者ではなく、後部座席の人のヘルメットは？',
    '自転車を運転する時にヘルメットを着けるのは運転者と同乗者？',
  ])
    assert.deepEqual(roadFacts('helmet', q), {}, q)
})
test('道路異状と救護が重なれば救護を先に出し、清掃窓口を先にしない', () => {
  const q = '今、目の前で車の事故が起きてけが人がいる。市道の側溝の掃除をどこへ依頼するの？'
  assert.equal(guidesFor(q)[0]?.id, 'road-accident')
})
