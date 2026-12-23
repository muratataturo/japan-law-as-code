import test from 'node:test'
import assert from 'node:assert/strict'
import { readRequests } from '../src/consult/plan/requests.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { observe } from '../checks/external/score.ts'

function facts(q: string) {
  return readRequests(q).flatMap(({ initial: start }) => {
    if (start.kind === 'choose') return []
    const rows = start.kind === 'dialog' ? [start.session] : start.plan.items.map((p) => p.session)
    return rows.map((x) => [x.rule.id, x.facts])
  })
}
const guides = (q: string) => guidesFor(q).map((x) => x.id)
test('勧誘を受けた場所と、商品を契約した場所を分ける', () => {
  const uncertain = [
    '屋根の無料点検の後、業者に強引に除湿機を契約させられました',
    '販売員が来て新聞購読を強く勧められ契約しました。景品はどうなる？',
    '無料プレゼントの販売会に行って高価な健康器具を買ってしまった',
    'SNSで知り合った人に誘われ、勧められて絵画を購入しました',
    '排水管の点検を口実に高額な浄水器を契約させられた。後悔している',
  ]
  for (const q of uncertain) assert.deepEqual(facts(q), [['visitkind', {}]], q)
  const entered = '駅前でアンケートに答えたら店舗に連れて行かれて高額な教材を購入しました'
  assert.deepEqual(facts(entered), [['visitkind', { place: 'store', undertaking: 'agreed' }]])
  const stopped = '路上で呼び止められ、販売業者の事務所に案内され、高価な教材を購入しました'
  assert.deepEqual(facts(stopped), [
    ['visitkind', { place: 'store', undertaking: 'agreed', invitation: 'specific' }],
  ])
})
test('別の場所、帰宅後の通販、話だけ、訪問介護を訪問販売としない', () => {
  for (const q of [
    '路上で呼び止められて店舗に連れて行かれたが、翌日ネットで教材を購入しました',
    '訪問介護の契約をしました。機器を使うように勧められた',
    '自宅に来た父に絵画を勧められたが買わなかった',
    '駅前でアンケートに答えた。高額の教材を勧められたが契約はせず帰った',
    '販売会の景品に興味がある。誘われたら商品を買いたい',
    '販売員が来て高額の新聞購読を勧められたけど契約していない',
    '点検商法で高額な機器を購入した人が出てくる小説の翻訳',
    '屋根の点検で不安になり高額な機器をネットで購入した',
    '退職後の雇用契約。会社の機器を点検する予定です',
  ])
    assert.ok(!observe(q).selected.includes('visitkind'), q)
})
test('思い出の品を売った事実と依頼した査定を区別し、回収の可否は断定しない', () => {
  for (const q of [
    '自宅に来た古物業者に結婚記念の時計を強引に買い取られた。取り戻したい',
    '自宅に来た業者が衣類ではなく「時計はありませんか？」と聞いてきた。強引に時計を買い取られたが返してほしい',
    '家に来た買取業者に強引に結婚指輪を売らされた。返してほしい',
  ]) {
    assert.deepEqual(facts(q), [['cooling', { method: 'purchase' }]], q)
    assert.deepEqual(guides(q), ['purchase-visit'], q)
  }
  for (const q of [
    '自宅の査定に来た業者と価格交渉中。結婚記念の家だが売りたくない',
    '業者が家に来た。結婚指輪を査定してもらっただけです',
    '結婚指輪を業者の店に持ち込んで売却した。手元に取り戻したい',
    '結婚式の写真に写った買取業者は友人です',
  ]) {
    assert.ok(!observe(q).selected.some((id) => ['cooling', 'marriage'].includes(id)), q)
    assert.ok(!guides(q).includes('purchase-visit'), q)
  }
  assert.deepEqual(observe('結婚指輪を売った。17歳と19歳で結婚できますか').selected, ['marriage'])
})
test('断った後の現物と、勧誘で返した書面、申込みの撤回を区別', () => {
  for (const q of [
    '電話で勧められた浄水器を断ったけれど商品が代引で届きました。払う必要はある？',
    '電話で勧誘を断った後、購入していない掃除機を送られた',
    '販売会社の電話で断った。翌日に商品が届いたのでクーリングオフしたい',
  ]) {
    assert.deepEqual(facts(q), [], q)
    assert.deepEqual(guides(q), ['consumer-unordered'], q)
  }
  const q = 'セールスの電話で契約を断った。断る書面を記入して返送した後、契約扱いされて請求が来た'
  assert.deepEqual(facts(q), [['cooling', {}]])
  assert.ok(!observe('契約書を返送したら請求されたが電話勧誘ではない').selected.includes('cooling'))
})
test('支払を止める相談と、年収の前提と、品物を売った相談を混ぜない', () => {
  const q = '年収5000万円の税金。別件で、融資前に保証金を振り込めと言われた'
  assert.deepEqual(facts(q), [['salary', { gross: 50000000 }]])
  assert.deepEqual(
    readRequests(q).map((x) => guides(x.question)),
    [[], ['fraud-loan']],
  )
  const sale = '家に来た買取業者に強引に指輪を売らされた。返して。別件です。年収5000万円の税金の内訳は？'
  assert.deepEqual(facts(sale), [
    ['cooling', { method: 'purchase' }],
    ['salary', { gross: 50000000 }],
  ])
  const debt = '消費者金融に金利20％の借金があり返済が苦しい。利息の上限は？'
  assert.deepEqual(guides(debt), ['consumer-debt'])
  assert.deepEqual(observe(debt).selected, ['interest'])
})
test('番号付きで危険を報告しただけでも、他の相談を取り落とさない', () => {
  const income = '年収5000万円の税金は？'
  const alert = '融資の保証金を振り込めと言われた。まだ振り込んでいない'
  for (const q of ['①' + income + '②' + alert, '①' + alert + '②' + income, '1. ' + income + ' 2. ' + alert]) {
    assert.deepEqual(facts(q), [['salary', { gross: 50000000 }]], q)
    const parts = readRequests(q)
    assert.equal(parts.length, 2)
    assert.deepEqual(
      parts.flatMap((x) => guides(x.question)),
      ['fraud-loan'],
    )
  }
  assert.equal(readRequests('①給与収入500万円②控除80万円。税金は？').length, 1)
})
