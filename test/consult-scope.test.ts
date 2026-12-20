import { test } from 'node:test'
import assert from 'node:assert/strict'
import { begin, planNotices, type Plan } from '../src/consult/plan/index.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { directoryFor } from '../src/consult/directory.ts'
import { observe } from '../checks/external/score.ts'

// Regression examples written after inspecting the development-only FAQ split.
// Each pair names the same institution. The request, not the name, differs.
const pairs = [
  ['休憩時間に外出するには上司の許可がいるの？', '休憩時間は最低何分必要？', 'break'],
  ['有給休暇の管理簿の保存について', '有給休暇は何日もらえるの？', 'leave'],
  ['年休5日取得の管理簿はいつまで保管？', '年休の年5日取得の義務はある？', 'designation'],
  ['解雇予告があれば解雇理由は有効ですか', '解雇予告手当は何日分必要ですか', 'notice'],
  ['結婚しました。年金の手続きは必要？', '17歳ですが結婚できますか', 'marriage'],
  ['不在者投票の方法を知りたい', '投票できる年齢を確認したい', 'election'],
  ['出生届と在留資格、どちらの申請が先？', '出生届はいつまで？', 'registry'],
  ['子供が誤って購入しやすいデザインは問題ですか', '未成年者の契約に親の同意が必要？', 'minor'],
  ['所得税法上の優遇制度の適用対象者を教えて', '所得税の税率は？', 'income'],
  ['給与の源泉徴収票の記入方法と住民税の特別徴収の手続', '給与の年収800万円で住民税はいくら？', 'salary'],
  ['転売予定の土地を相続税の評価額で記載していい？', '相続税の総額はどう計算するの？', 'estate'],
  ['贈与税の納税猶予の特例を使えますか', '贈与税はいくら？', 'gift'],
  ['相続人が分割して行う承認申請の書き方', '遺産をどう分ける？', 'inheritance'],
  ['借地権の評価方法を教えて', '借地権の期間は？', 'land'],
  ['建物賃貸借の支払調書の書き方は？', '建物賃貸借の期間について', 'building'],
  ['ローンの利息は必要経費ですか？', 'ローンの利息の上限について', 'interest'],
  ['株主総会の情報を個人情報として扱うべき？', '株主総会の決議要件は？', 'stock'],
] as const
test('同じ単語を含む17組。背景の単語で別の相談を開始しない', () => {
  for (const [other, inScope, id] of pairs) {
    assert.deepEqual(observe(other).selected, [], other)
    assert.deepEqual(observe(inScope).selected, [id], inScope)
  }
})
test('対象外の手続きと扱える日数・金額を同時に尋ねたときは、扱える部分と限界の両方を残す', () => {
  for (const [question, wanted, notice] of [
    ['休憩中の外出は許可制？ 年休の付与日数も気になる', 'leave', '外出'],
    ['年収600万の手取りと贈与税の申告書の書き方は？', 'salary', '税務手続'],
    ['年収800万円の税金、源泉徴収票の再発行は？', 'salary', '税務手続'],
    ['相続税の総額と土地の評価額は？', 'estate', '評価'],
    ['贈与税の税率は？ 申告書の提出先も教えて', 'gift', '税務手続'],
    ['会社が休憩を許可制にしてる。休憩は何分必要？', 'break', '外出'],
    ['結婚後の年金の手続は？それと解雇予告手当は？', 'notice', '年金'],
  ]) {
    const r = begin(question)
    assert.equal(r.kind, 'plan', question)
    const list = (p: Plan) => p.items.map((x) => x.session.rule.id)
    assert.deepEqual(list(r.plan), [wanted], question)
    assert.ok(
      planNotices(r.plan).some((text) => text.includes(notice)),
      question,
    )
  }
})
test('別の検索で取り消したテーマを戻さず、短くても文脈から選べる候補を採用する', () => {
  for (const q of [
    '休憩時間は不要',
    '休憩を除いて',
    '休憩はいらない',
    '所得税ではなく',
    '法定相続分は結構です',
  ]) {
    const r = begin(q)
    assert.equal(r.kind, 'choose', q)
    assert.equal(r.matches.length, 0, q)
  }
  assert.deepEqual(observe('有給は除いて、休憩が何分必要か知りたい').selected, ['break'])
  assert.deepEqual(observe('不服申立て').selected, ['appeal'])
  assert.equal(begin('遅延損害金の上限は？').kind, 'choose')
  const q = '納税猶予の特例の対象となる贈与税と相続税は？'
  assert.equal(topicsFor(q).topics.length, 0)
  assert.deepEqual(observe(q).selected, [])
})
test('案内先は固定した公的機関のURLだけ。相談文をURIの一部にしない', () => {
  for (const [key, term] of Object.entries({
    marriage: '結婚と年金',
    pension: '国民年金の手続き',
    labor: '解雇',
    tax: '確定申告',
    registration: '相続登記',
    consumer: 'クーリングオフ',
    bicycle: '自転車',
  })) {
    const guides = directoryFor(term + ' 50001234円 https://example.com/?q=test')
    assert.equal(guides.length, 1, key)
    const [g] = guides
    assert.equal(g.id, key)
    const u = new URL(g.url)
    assert.equal(u.search + u.hash, '')
    assert.match(g.url, /^https:\/\/[a-z0-9.]+\.go\.jp\//)
    assert.doesNotMatch(g.url, /50001234|example.com/)
  }
  assert.equal(directoryFor('結婚と国民年金の加入手続き').length, 1)
  assert.equal(directoryFor('退職、贈与税、相続登記').length, 2)
  assert.deepEqual(directoryFor('無関係'), [])
  assert.deepEqual(directoryFor('年金保険料'.repeat(61)), [])
})
