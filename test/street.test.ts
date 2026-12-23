import { test } from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { streetGuides } from '../src/consult/street-guides.ts'
import { detailQuestion, missingDetails } from '../src/consult/missing-details.ts'
import { readRequests } from '../src/consult/plan/requests.ts'
import { renewalFacts } from '../src/consult/renewal-inputs.ts'
import { decide } from '../src/registry.ts'

// Development examples. They do not measure performance on unseen questions.
const examples = {
  'warden-oversight': [
    '放置車両確認機関の登録取消しにはどんな事由があるの？',
    '放置車両確認機関への立入検査の範囲は？',
  ],
  'warden-start': ['駐車監視員になるにはどうしたらいい？', '駐車監視員の年齢制限が知りたい'],
  'warden-class': ['駐車監視員資格者講習の考査は何問？', '駐車監視員になる講習は他県でも受けられる？'],
  'warden-public': ['駐車監視員は公務員ですか？', '退職した駐車監視員の守秘義務について知りたい'],
  'warden-commission': ['確認事務の委託を受けたい放置車両確認機関です', '駐車監視員の業務を受託したいです'],
  'warden-photo': [
    '駐車監視員資格者証の写真が1枚と2枚とで違うのはなぜ？',
    '駐車監視員資格証の写真の枚数が資料で異なる',
  ],
  'warden-application': [
    '駐車監視員資格者証の申請に必要な書類と添付資料は？',
    '駐車監視員資格者証の申請に必要な診断書は何ですか？',
  ],
  'cargo-limits': ['制限外積載許可の申請方法', '制限外積載許可を受ける警察署はどこですか'],
  'cargo-place': ['設備外積載許可の必要書類を確認したい', 'トラックの荷台以外に積む際の手続は？'],
  'cargo-ride': ['貨物自動車の荷台乗車許可の手続き', '貨物を看守する人をトラックの荷台に乗せてもいい？'],
  'cargo-secure': [
    'トラックの荷物が飛散しないようにする義務は？',
    'トラックに積んだ荷物で視界が遮られる場合は？',
  ],
  'garage-certificate': ['車庫証明はどこに出すの？', '普通車の車庫証明を取るのに必要な書類は何？'],
  'garage-filing': [
    '登録車です。保管場所変更届はどこに提出しますか？',
    '普通車の保管場所届出の書類を確認したい',
  ],
  'garage-light': [
    '軽四輪の車庫の届出の窓口を知りたい',
    '軽自動車の保管場所の届出書類にはどんなものがありますか',
  ],
  'garage-conditions': ['車庫の自認書って何に使うの？', '保管場所の所在図と配置図は何を用意する？'],
  'park-meaning': [
    'まだエンジンをかけたままでも放置車両に当たりますか',
    '路上での放置駐車って何分から？',
    '「放置車両」とはどんな状態ですか',
  ],
  'park-mark': [
    '警察の放置車両確認標章を自分で取っていい？',
    '駐禁の黄色いシールを貼られました',
    '違法駐車だと車に紙の標章をつけられたら？',
  ],
  'park-user': [
    '放置駐車違反はなんで車の使用者に責任があるの',
    '放置違反金と運転者の反則金の違いは',
    '駐車違反で出頭しないとどうなるんだろう',
    '駐車違反で車の所有者に通知が来るのはなぜ',
  ],
  'park-points': [
    '放置違反金だけなら免許に加点されるの',
    '放置駐車違反の違反点数は誰に付く？',
    '放置違反金を払ったら点数もつく？',
  ],
  'park-explain': [
    '放置違反金を課すとの通知。弁明書で免除になる？',
    '放置駐車違反で弁明の証拠は何を持って行く？',
    '弁明通知書が届いた。放置違反金の弁明ってできる？',
  ],
  'park-pay': [
    '放置違反金の納め方は？',
    '放置違反金を分納できますか？',
    '放置違反金が届きました。いつまで？コンビニで支払いできる？',
  ],
  'park-late': [
    '放置違反金の督促状を放っておいたら？',
    '放置違反金を納めないとどうなりますか',
    '放置違反金の延滞金はかかるの？',
  ],
  'park-refund': [
    '反則金と放置違反金を両方払ったので返してほしい',
    '駐車の放置違反金の還付はどうなるの？',
    '放置違反金と反則金。どちらも払ったら？',
  ],
  'park-inspect': [
    '放置駐車と車検の関係を教えて',
    '放置違反金を支払ったが車検証が返付されない',
    '放置駐車違反だと継続検査はどうなる？',
  ],
  'park-limit': [
    '放置違反金で車両の使用が制限される？',
    '放置駐車違反の使用制限はどう決まる？',
    '放置違反金の納付命令を何回も受けた',
  ],
  'driver-notice': [
    '交通反則金が未納です',
    '青切符で出頭しなかったらどうなる？',
    '放置違反金じゃなく交通反則金を納付しなかったら？',
    '自動車の反則金を払わなかったら？',
  ],
  'road-register': [
    '町道か確認するにはどうすれば良い？',
    '前の道路が公道か私道か見分けたい',
    '市道の認定路線図を見られますか',
    '道路台帳はどこで閲覧できる？',
  ],
  'road-private': [
    '私道をほそうしてほしい',
    '私道の整備に自治体の補助はありますか',
    '砂利の私道を舗装したいです',
  ],
  'road-border': [
    '水路と我が家の境界の図面は？',
    '自宅と道路の境界がわかる資料はありますか',
    '公道と庭の境界調査をしたいのですが',
  ],
  'land-border': [
    '隣地と自宅の境界はどうやって確認する？',
    '隣家との境界を知りたい',
    '筆界と所有権界は何が違うの？',
  ],
}
const combined = {
  'park-pay park-late park-points': [
    '放置違反金の納付方法と、払わなかったらどうなるか教えて。免許の点数は？',
  ],
  'park-points park-pay park-explain': ['放置違反金の点数と納付方法と弁明書の書き方を知りたい'],
  'park-mark park-user park-points': [
    '駐車違反のステッカーを貼られました。出頭しないとどうなる？免許に点数はつく？',
  ],
  'park-late park-points park-inspect': ['放置違反金を払わなかったら免許に点数がつくの？車検にも影響する？'],
  'park-pay park-late park-inspect park-points': [
    '放置違反金の納付方法と滞納したらどうなるか、車検や免許の点数への影響を教えて',
  ],
  'park-inspect park-late park-pay': ['放置違反金の車検への影響と滞納処分、納付方法について説明して'],
  'park-explain park-pay': ['放置違反金の弁明と仮納付の方法は？'],
  'park-points park-inspect park-late': ['放置違反金について。点数は付きますか？車検と督促は？'],
  'park-limit park-inspect': ['放置駐車の使用制限と車検について教えて'],
  'road-register road-private': ['私道か公道かはどこで確認？私道なら舗装の助成は？'],
  'road-private road-border': ['私道の修繕の窓口は？市道と敷地の境界も確認したい。'],
  'land-border road-border': ['隣家との境界は？公道との境界も教えて。'],
}
const outside = [
  '自転車の駐車違反のステッカーはどこに出す？',
  '駐車監視員になるための試験はいつですか',
  '駅前の放置自転車を撤去してほしい',
  '私有地の放置車両は誰が処分する？',
  '月極駐車場に貼られた契約違反の貼り紙を剥がしたい',
  'マンションの違法駐車のステッカーを管理組合で作りたい',
  '駐車違反ではないのに貼り紙がある',
  'コインパーキングの不正な駐車の違約金は納めないとどうなるの',
  '放置車両を発見して撤去してもらいたい',
  '放置車両の撤去が決まった',
  '自転車の青切符で出頭が必要？',
  '反則金の分割払いを相談したい',
  '電車の違反金で免許に点数は付く？',
  '雇用の使用者の責任について',
  '罰金で車検はどうなるの',
  'うちの車の自動車税の滞納で車検証が出ない',
  '青切符の署名をしなかったら？',
  '自動車のスピード違反の行政処分について',
  '私道の陥没の修繕を頼みたい',
  '私道の舗装費用を隣人に賠償請求できる？',
  '私道の通行権を主張したい',
  '私道ではなく市道の舗装をしてください',
  '建築基準法の位置指定道路として私道が扱われる条件は何？',
  '道路の行政界を確認したい',
  '国道に穴が開いて危ない',
  '市道の認定基準を教えて',
  '市道に認定してほしい',
  '境界性パーソナリティ障害の診断を受けた',
  '隣地との境界で時効取得を主張できる？',
  '車道と歩道の境界に柵を作ってほしい',
  '市道の拡張工事に伴う補償額を知りたい',
  '公道の道路工事の騒音について相談したい',
  '弁明書を出せば免責ですか？',
  '出頭をしなかった場合は？',
  'いきなり使用者に責任と言われました',
  '個人住民税の督促がきた',
  '払わないとどうなるの？',
  '昔の免許の点数を知りたい',
  'メールで通知書が届いたけれど放置していい？',
  '塀を建てたいので敷地の境界を知りたい',
]
const variants = (q: string) => [
  q,
  q
    .replace(/[0-9]/g, (n) => String.fromCharCode(n.charCodeAt(0) + 0xfee0))
    .replaceAll('？', '?')
    .replaceAll('。', '！'),
  '　' + q.replace(/(の|が|を|、)/g, ' $1 ') + ' ',
]
const street = (q: string) =>
  guidesFor(q)
    .filter((x) => 'street' in x)
    .map((x) => x.id)
test('放置駐車や道路台帳。対象78問、複合12問を質問順に答え、近接40問で別の手続を案内しない', () => {
  assert.deepEqual(Object.keys(streetGuides).sort(), Object.keys(examples).sort())
  assert.deepEqual(
    [examples, combined].map((d) => Object.values(d).flat().length),
    [78, 12],
  )
  assert.equal(
    new Set([...Object.values(examples).flat(), ...Object.values(combined).flat(), ...outside]).size,
    130,
  )
  for (const [expected, qs] of Object.entries({ ...examples, ...combined })) {
    for (const q of qs.flatMap(variants)) {
      assert.deepEqual(street(q), expected.split(' '), q)
      assert.deepEqual(observe(q).selected, [], q)
      assert.deepEqual(observe(q).suggestions, [], q)
    }
  }
  for (const q of outside.flatMap(variants)) assert.deepEqual(street(q), [], q)
})
test('納付や出頭だけでは違反を仮定しない。元の目的を保ったまま、選ばれた書類だけを扱う', () => {
  for (const [q, label, id] of [
    ['このまま払わなかったら？', '放置違反金', 'park-late'],
    ['このまま払わなかったら？', '交通反則金', 'driver-notice'],
    ['弁明書を出せば免責ですか', '放置違反金', 'park-explain'],
    ['弁明通知書の提出先は？', '放置違反金', 'park-explain'],
    ['出頭しないとどうなるのでしょう', '放置違反金', 'park-user'],
    ['出頭しないとどうなるのでしょう', '自動車の交通反則通告書', 'driver-notice'],
    ['なぜ使用者に責任を問うの？', '放置駐車違反の車の使用者', 'park-user'],
    ['塀を作る前に境界を確認したい', '隣家との土地境界', 'land-border'],
    ['塀を作る前に境界を確認したい', '公道との境界', 'road-border'],
    ['塀を作る前に境界を確認したい', '水路との境界', 'road-border'],
    ['出頭しなかったらどうなるの？', '裁判所の呼出状', ''],
    ['使用者の責任は？', '雇用する会社', ''],
    ['このまま払わなかったら？', '所得税', ''],
  ]) {
    const p = missingDetails(q)
    assert.ok(p?.retain, q)
    assert.deepEqual(street(q), [], q)
    const c = p.retain.choices.find((c) => c.label === label)
    assert.ok(c, label)
    const enriched = detailQuestion(p, c.detail)
    assert.deepEqual(street(enriched), id ? [id] : [], enriched)
  }
})
test('同じ駐禁の質問で選択を変えると、運転者と使用者を取り違えない。標章に請求額や期限を推定しない', () => {
  for (const [q, expected] of [
    ['駐車違反金はどこで払えばいい？', ['park-mark', 'driver-notice', 'park-pay', 'park-pay', 'park-user']],
    [
      '駐車違反で駐禁切られた。どこで払う？',
      ['park-mark', 'driver-notice', 'park-pay', 'park-pay', 'park-user'],
    ],
    ['駐車違反で払わないとどうなる？', ['park-mark', 'driver-notice', 'park-late', 'park-late', 'park-user']],
    [
      '駐禁を切られた。点数はどうなる？',
      ['park-points park-mark', 'driver-notice', 'park-points', 'park-points', 'park-points park-user'],
    ],
  ] as const) {
    const p = missingDetails(q)
    assert.ok(p?.retain, q)
    assert.equal(p.retain.topic, 'parkingBill')
    assert.deepEqual(street(q), [])
    assert.equal(p.retain.choices.length, expected.length)
    for (const [i, c] of p.retain.choices.entries()) {
      const full = detailQuestion(p, c.detail)
      assert.deepEqual(
        guidesFor(full).map((x) => x.id),
        expected[i].split(' '),
        full,
      )
      assert.deepEqual(observe(full).selected, [], full)
    }
  }
})
test('税金の試算と道路の案内を同時に扱い、話題が変われば道路の省略を補わない', () => {
  const q = '年収5000万のそれぞれの税金と、放置違反金を滞納した場合の車検と点数を教えて'
  assert.ok(observe(q).selected.includes('salary'))
  assert.deepEqual(street(q), ['park-late', 'park-inspect', 'park-points'])
  assert.deepEqual(street('放置違反金の納付方法は？住民税の滞納は？'), ['park-pay'])
  assert.deepEqual(street('放置違反金の点数は？別件ですが出頭しないとどうなる？'), ['park-points'])
  assert.deepEqual(street('放置違反金の督促状。免許の更新期限は？'), ['park-late'])
  assert.equal(readRequests('払わなかったら？別件で年収5000万円のそれぞれの税金を教えて').length, 2)
})
test('経由申請の変更で元の種類を選ばない。1枚から2枚と、残す免許証を決めていない場合', () => {
  for (const [q, operation] of [
    ['経由申請で1枚から2枚持ちに変更できますか', 'addCard'],
    ['免許証のみ又はマイナ免許証のみを持っている場合、経由申請で2枚を保有することは可能ですか', 'addCard'],
    ['従来の免許証だけまたはマイナ免許証だけを保有しています。経由申請で両方にできる？', 'addCard'],
    ['免許証とマイナ免許証を持っている。県外で経由申請の時どちらか片方だけにすることは可能？', 'alter'],
    ['免許の経由申請で2枚持ちをいずれか一方に変更できる？', 'alter'],
  ]) {
    const facts = renewalFacts('renewaway', q)
    assert.deepEqual(facts, { operation }, q)
    const d = decide('renewaway', { ...facts, notice: 'ordinary', limit: 'none' })
    assert.equal(d.status, operation === 'alter' ? 'review' : 'unmet')
  }
  for (const q of [
    '経由申請で2枚持ちからどちらか一方にするか迷っています',
    '経由申請で1枚から2枚にするつもりはない',
    '経由申請で1枚か2枚か未定です',
    '夫婦です。経由申請で1枚から2枚に変更したい',
    '1枚から2枚にする場合と2枚からどちらか一方に変更する場合を比べたい。経由申請は？',
    '経由申請で免許証とマイナ免許証を持っている。どちらか一方に変更しない場合は？',
  ])
    assert.deepEqual(renewalFacts('renewaway', q), {}, q)
})
test('画面の要点、適用範囲、本文、出典を揃える。標章からの30日と手元の納期限を分ける', () => {
  for (const g of Object.values(streetGuides)) {
    assert.equal(g.answer, g.steps.map((row) => row.join('　')).join('\n'))
    assert.ok(g.limit.length && g.refs.length && g.sources.length)
    assert.equal(new Set(g.refs).size, g.refs.length)
  }
  assert.match(streetGuides['park-user'].answer, /30日は納付期限ではありません/)
  assert.match(streetGuides['park-pay'].answer, /弁明書の提出期限/)
  assert.match(streetGuides['park-late'].answer, /督促/)
  assert.match(streetGuides['park-inspect'].answer, /取消|取り消/)
  assert.match(streetGuides['park-refund'].answer, /還付/)
  assert.match(streetGuides['road-private'].answer, /横浜市の例/)
})
