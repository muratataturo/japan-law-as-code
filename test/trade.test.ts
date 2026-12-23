import { test } from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { tradeRequests, type TradeGuide } from '../src/router/trade.ts'
import { tradeSteps, tradeGuides, noticeExample, showNotice } from '../src/consult/trade-guides.ts'
import { getRule } from '../src/registry.ts'
import { proposals } from '../src/consult/extract.ts'

// Newly written regression examples. They do not contribute to an unseen score.
const requests: Record<string, string[]> = {
  '@cancel-address': [
    '代表取締役の氏名を知らなくてもクーリングオフ通知を出せる？',
    'クーリングオフの通知はクレジット会社にも送りますか',
    'クーリング・オフの宛名は誰宛？',
  ],
  '@cancel-details': [
    'クーリングオフのはがきに自分の電話番号って必要ですか？',
    'クーリングオフ通知には何を書きますか',
    'クーリングオフの書面は押印が要りますか',
  ],
  '@cancel-next': [
    'クーリングオフの通知後はどうなるの？',
    'クーリングオフの連絡をした後の流れを教えて',
    'クーリングオフした後の返金は？',
  ],
  '@cancel-sent': [
    'クーリング・オフの通知は必着ですか',
    'クーリングオフのはがきは8日目の消印でも大丈夫ですか',
    'クーリングオフのメールはいつ届けばいい？',
  ],
  '@cancel-missing': [
    '訪問販売で契約書がない。業者の連絡先を知らずに困っている',
    '訪問販売。書面が届かず解約したい',
    '訪問販売の書類をもらっていない。通知先がわからない',
  ],
  '@cancel-other': [
    'クーリングオフについて。特定商取引法以外でもできますか',
    '特商法の適用外のクーリング・オフはどんなもの？',
    '宅建業法にもクーリングオフはありますか',
  ],
  'cooling @cancel-used': [
    '訪問販売で鍋を買って使ったけどクーリングオフの対象かな',
    '訪問販売で買った寝具が使用済みです。クーリングオフは可能でしょうか',
    '訪問販売の化粧品を一部使いました。クーリングオフは？',
  ],
  'cooling @cancel-work': [
    'リフォームが終わってもクーリングオフできる？訪問販売です',
    '訪問販売で契約した工事が始まった後、クーリングオフできますか',
    '訪問販売の修繕工事が完成。クーリング・オフしたい',
  ],
  'cooling @cancel-session': [
    '契約したエステに一度通った。施術を受けてもクーリングオフできる？',
    'エステを1回利用後にクーリングオフ可能？',
    'エステで施術済みです。クーリングオフできますか',
  ],
  '@purchase-hold': [
    '訪問購入で品物は手元に置いておけますか',
    '家に買取業者が来た。品物をすぐ渡す義務はある？',
    '訪問買取の引渡し拒否はできますか',
    '訪問購入で指輪をまだ渡したくないです',
  ],
  '@purchase-resale': [
    '訪問買取で指輪を第三者に売られました',
    '出張買取で売った時計が転売された。どうしたらいいかな',
    '押し買いされた品をほかの人に売られたらどうする？',
  ],
  '@purchase-visit': [
    '買取業者が自宅にいきなり来て困っています',
    '出張買取を断ったのにしつこく来る',
    '訪問購入で査定しか頼んでいないのに売るよう勧められた',
  ],
  'cancellation @sale-charge': [
    '土地の売買契約を解除したら違約金を払う必要がありますか',
    '中古住宅の購入をやめた場合に支払う違約金の上限は？',
    'マンション購入の契約を解約すると違約金がかかる？',
  ],
  '@rent-reserve': [
    '賃貸住宅の申込金は、契約前に撤回したら返ってきますか？',
    '不動産屋に預けた申込証拠金が戻らない',
    '賃貸の契約前に渡した預り金を返してもらえる？',
  ],
  '@rent-advert': [
    '賃貸アパートの仲介会社から広告料を要求されました',
    '仲介手数料と広告費を両方払うのですか。賃貸の貸主です',
    '貸主が不動産業者に支払う広告料にルールはありますか？',
  ],
  '@condo-notify': [
    '分譲マンションを売却した場合、管理組合に知らせるの？',
    '賃貸に出す前に管理組合への届け出は必要か',
    'マンションの部屋を人に貸すときに管理組合に出す誓約書は？',
  ],
  '@rent-restore': [
    '賃貸で無断設置した物置。退去時の撤去費用を請求できる？',
    '賃借人が勝手に改造。退去の際に請求することは可能？',
    'アパートを許可なく改装。明渡し時に費用を払うの？',
  ],
}
const outside = [
  '訪問看護で使う血圧計の購入を申し込みたい',
  '自宅のリフォームを申し込むフォームを送信したい',
  '工事完了検査の通知の書き方',
  '通販で購入した布団の返品はいつまで',
  'クーリングオフ期間の数え方を教えて',
  '訪問販売で商品の引渡しを拒否。購入した品物の引取りの費用は？',
  '店頭で家電を買った。クーリングオフできる？',
  '家に置く棚をリフォーム会社のサイトで注文。使った後の返品は？',
  '中古品を業者に転売したときの確定申告',
  '自宅に買取業者が来たので査定を依頼した。課税対象？',
  '訪問購入業者に代金を渡した。契約金額について',
  '出張買取の求人票を見た。勤務中の交通費について',
  'エステの中途解約料を計算。回数券で3回利用しました',
  'エステの予約だけをキャンセルするには？',
  '印鑑登録の廃止届の記載方法',
  'クーリングオフをした後で取り消したい',
  '住宅ローンの事前審査に必要なものは',
  '不動産業者の従業員が広告料を給与から引かれる',
  'マンションの家賃を払わない借主に延滞損害金を請求',
  'アパートに入るときの敷金は戻ってくるの？',
  '賃貸住宅の退去時に払う清掃料はいくら',
  '新築住宅の購入資金を贈与したときの税金',
  '参加したオークションの申込金を返してほしい',
  'ネット通販で広告と違う物が届いた',
  '仲介業者に支払うマンションの売買手数料',
  '賃貸の契約期間9か月は有効か',
  '介護施設の入居時の申込金が返ってこない',
  '分譲マンションを売却したので税務署に届出が必要ですか',
  '自宅を売却したい。登記の手続はどこですか',
  '不動産屋の広告料の確定申告をしたい',
  '自宅を事務所にした。マンション管理規約の変更手続について',
  '訪問購入をクーリングオフしたい。通知はいつまでに送る？',
  '賃貸物件の退去。勝手に住所変更されたから慰謝料を請求したい',
  'リフォームした家の火災保険に関する解約料',
  '中古住宅の賃貸に住む人の解約違約金は有効？',
  'ネットの申込フォームから退職通知を送信しました',
  'クーリングオフの利用件数の統計は？',
  '契約書をもらってから8日目までにクーリングオフを通知。訪問販売では期間内ですか',
  'クーリングオフをしていないのに会社から通知がきた。誰宛の請求？',
  '訪問販売で買った服を二度着た後は、どこに相談できますか',
]

const variants = (q: string) => [
  q,
  q
    .normalize('NFKC')
    .replace(/クーリングオフ/g, 'クーリング・オフ')
    .replace(/[0-9]/g, (n) => String.fromCharCode(n.charCodeAt(0) + 0xfee0)),
  '  ' + q.replace(/。|、|？/g, (x) => ' ' + x + ' ') + '  ',
]
test('申込金、売買、訪問取引。開発用52問の手続と計算を混同しない', () => {
  assert.equal(new Set(Object.values(requests).flat()).size, 52)
  for (const [key, qs] of Object.entries(requests)) {
    for (const q of qs.flatMap(variants)) {
      const hit = observe(q)
      const topics = [...hit.selected, ...guidesFor(q).map((g) => '@' + g.id)]
      assert.deepEqual(topics.sort(), key.split(' ').sort(), q)
      assert.deepEqual(hit.suggestions, [], q)
    }
  }
})
test('近接する40文。介護施設の入居・税・民泊・労働関係を賃貸媒介や訪問購入にしない', () => {
  assert.equal(new Set(outside).size, 40)
  for (const q of outside.flatMap(variants)) {
    assert.deepEqual([...tradeRequests(q).guides], [], q)
    assert.ok(!guidesFor(q).some((g) => 'trade' in g), q)
  }
})
test('工事と電子通知。契約日・8日以内・適用条件は自動確定せず、明示された販売方法のみ提案する', () => {
  const method = (q: string) => proposals(getRule('cooling')!, q, '2026-12-18')
  for (const q of [
    '訪問販売で高い布団を買って使った。クーリングオフ可能？',
    '訪問販売で工事を頼みました。クーリングオフは？',
    '訪問販売でリフォーム工事の契約をした。施工作業は終わったがクーリングオフ可能？',
  ]) {
    assert.deepEqual(method(q), { method: 'door' }, q)
    assert.deepEqual(observe(q).selected, ['cooling'], q)
  }
  assert.deepEqual(method('通信販売で8日以内に返品が可能なら、クーリングオフとは違うのですか？'), {
    method: 'online',
  })
  for (const q of [
    '訪問販売か通信販売か分かりません。返品とクーリングオフの違いは？',
    '訪問販売ではないがクーリングオフしたい',
    '店頭で買った場合は通信販売で8日以内に返品。クーリングオフとは違うのですか？',
    '通信販売で返品できるかも。クーリングオフとは違う？',
    '通信販売で購入したのではない。8日以内の返品はクーリングオフとは違う？',
    'ネットで注文した。訪問販売に該当するかどうか',
    '訪問販売の予定ではなく、電話勧誘で契約。クーリングオフできる？',
  ])
    assert.deepEqual(method(q), {}, q)
  assert.ok(
    observe('訪問販売のクーリングオフは業者のフォームからでも通知できますか？').selected.includes(
      'coolnotice',
    ),
  )
})
test('一般の手続だけで日付の入力を開始しない。別途期限を聞かれれば両方を残す', () => {
  const q = '訪問販売でクーリングオフする通知の宛名は誰宛？'
  assert.deepEqual(observe(q).selected, [])
  const paired = q + '期間はいつまで？'
  assert.deepEqual(observe(paired).selected, ['cooling'])
  assert.deepEqual(
    guidesFor(paired).map((g) => g.id),
    ['cancel-address'],
  )
  assert.deepEqual(observe('マンションを賃貸したい。管理組合への届出は必要？').selected, [])
  assert.ok(
    observe('普通借家の契約期間が11か月だとどうなる？賃貸の申込金を返してもらえる？').selected.includes(
      'building',
    ),
  )
})
test('表示する全ての段落、注意、記入例と引用が保管する案内に含まれる', () => {
  for (const id of Object.keys(tradeSteps) as TradeGuide[]) {
    const record = tradeGuides[id]
    for (const pair of tradeSteps[id]) for (const part of pair) assert.ok(record.answer.includes(part))
    assert.equal(record.answer.includes(noticeExample), showNotice(id))
    assert.ok(record.limit.length > 0 && record.refs.length && record.sources.length)
    assert.equal(new Set(record.refs).size, record.refs.length)
  }
})
