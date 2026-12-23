import test from 'node:test'
import assert from 'node:assert/strict'
import { readRequests } from '../src/consult/plan/requests.ts'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { clarify } from '../src/consult/clarify.ts'
import { garageFacts } from '../src/consult/garage-inputs.ts'
import { garageIds } from '../src/router/garage.ts'
import { readReply } from '../src/consult/reply.ts'
import { decide, getRule } from '../src/registry.ts'
import { issue, replay, digest } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'
import { garageExamples } from '../src/examples/garage.ts'

// Development set. Some examples are paraphrases of known public questions.
const within = {
  garagefit: [
    '車庫の要件を確認したい',
    '普通車の車庫・距離は？',
    '自宅と保管場所はどれだけ離れていてもいいの',
    '軽自動車の車庫は何キロまで',
    '自家用車の保管場所はどんな条件があるの？',
    '車庫証明を取るための駐車場の条件は？',
    '自宅から車庫まで直線で２．００１ｋｍです。距離は大丈夫？',
    '車庫までの距離は直線か、道のりか',
    '使用の本拠と車庫は直線で2キロ以上あってもいい？',
    '家と車庫の距離制限が知りたい',
    '月極駐車場は家から何キロまで車庫として使えますか',
    '車庫って車がはみ出てたらダメですか',
    '自家用普通車の保管場所の条件を教えて',
  ],
  garageproof: [
    '普通車を新しく買った。車庫証明はいるの？',
    '車庫証明書は必要ですか',
    '普通車で車庫を変えたら届出が必要？',
    '自家用車の車庫証明の要否は？',
    '普通自動車は移転登録で車庫証明を取るの？',
    '自家用の登録車を新規登録。使用の本拠は適用地域内です。車庫証明は必要？',
    '登録車で保管場所だけを変えたらいつまでに届ける？',
    '車庫証明の要否を判定',
    '普通車の保管場所届出が必要なのは',
    '登録車の使用の本拠も車庫も変えず移転登録、車庫証明は必要？',
    '本拠はそのまま、普通車で車庫のみ変更、届けは何日以内？',
  ],
  garagekei: [
    '自家用軽自動車の届出が必要なのは？',
    '軽自動車に車庫証明っていりますか？',
    '軽にも車庫証明が必要？',
    '軽四輪の車庫を変更したらいつまでに届ける？',
    '軽自動車で保管場所届出をする必要がありますか？',
    '四輪の軽自動車で車庫の変更は何日以内？',
    '軽自動車で保管場所を変更したら届出は？',
    '軽自動車の車庫証明はいらない？',
    '自家用軽自動車に車庫証明って必要なの？',
    '軽の車庫証明は必要？',
    '軽に乗り換えました。保管場所を届け出ますか？',
  ],
  '@garage-certificate': [
    '車庫証明の申請方法を教えて',
    '自家用自動車の保管場所証明申請はどのようにすればいいの？（軽自動車以外）',
    '車庫証明を取るにはどうすればよいですか',
    '普通車の車庫証明の手続きの流れは？',
    '車庫証明のためにそろえるものは？',
    '自動車保管場所証明書の提出先はどこ？',
  ],
  '@garage-light': [
    '自家用軽自動車の保管場所の届出手続はどのようにすればいいの？',
    '軽自動車の車庫の届けはどこにする？',
    '軽自動車の保管場所届出の必要書類',
    '軽の車庫証明を取る手順',
    '軽自動車の車庫の届け出は、どの警察署に出せばいいですか',
    '軽四輪の車庫の届出のやり方',
  ],
  '@garage-filing': [
    '普通車の車庫だけを変更した場合の届出の出し方',
    '普通車の保管場所変更届はどこに提出するの？',
    '登録車の車庫の変更届の必要書類は何？',
    '登録車の保管場所の届出手続きはどうすればいいですか？',
  ],
  '?': [
    '駐車場を変えたらどうする？',
    '車庫を変えたら？',
    '保管場所の変更届はどこに出す？',
    '車庫の変更を届出する必要があるの？',
    '車庫届出の書類を教えて',
  ],
}
const outside = [
  '郵便物の保管場所を変更したい',
  '危険物の保管場所の条件は？',
  'トランクルームの保管場所証明とは？',
  '産廃保管場所の要件',
  '家から車庫の前に駐車して何メートルまでですか',
  '車庫の出入口のそばに駐車していい距離は？',
  '車庫の入口の前に止めると駐車禁止？',
  '駐車場の出入り口から何メートルは駐車禁止？',
  '車庫の前に無断駐車された',
  '近所の車庫の前に車を置いたら罰金いくら',
  '放置車両の確認標章を車庫で発見した',
  '車庫のシャッター交換の補助金',
  '車庫の高さ制限は？',
  '車庫の幅は何メートル必要ですか（建築）',
  '車庫証明の手数料は何円',
  '車庫証明は何日で交付されますか',
  '車庫証明が届かない',
  '車庫証明を申請して何日後にもらえますか？',
  '車庫証明を再発行したい',
  '車庫証明書の有効期限を教えて',
  '保管場所標章はいつ廃止？',
  '軽自動車税の届出が必要になるのは？',
  '事業用貨物自動車の車庫は何キロまで？',
  'バイクに車庫証明は必要？',
  '盗難の届出と車庫証明の罰金は？',
  'アメリカで車庫証明は必要？',
  '台湾で車庫はどのくらい離せる？',
  '車庫証明じゃなくて印鑑証明が必要なのか聞きたい',
  '車庫ではなく自転車の保管場所変更届',
  '車庫から何キロ走ったらガソリンが無くなる',
  '駐車場を変えたら賃料はどうなる？',
  '駐車場を変える契約書を作成したい',
  '車庫を建て替えたい。どんな条件？',
  '車庫を借りたら敷金の返還は？',
  '賃貸契約を解約して駐車場を変更',
  '軽自動車の保管場所の届出の日数を過ぎました。罰則は？',
  '普通車の保管場所届出の代理申請をしたい',
  '駐車場に登録車が放置されている',
  '普通車を路上に駐車したらいつから違反？',
  '車庫証明なしで車を登録できた。違法？',
  '申請書のダウンロードで車庫証明を偽造',
  '車庫証明を紛失したらどうする',
  '車庫証明の必要書類を委任する費用',
  '車庫証明の電子申請でエラーが出た',
  '車庫証明の取り消し手順',
  '車庫証明の受付は土日もしていますか',
  '普通車の車庫証明は郵送でも取れますか',
  '車庫の保管場所を警察に虚偽申請したらどうなる',
  '車庫証明を英語に翻訳して',
  '会社が持つ他人の車を移動したら保管場所の届出対象になりますか',
]
const variants = (q: string) => [
  ...new Set([q, q.normalize('NFKC'), '教えてください。' + q, q + '　よろしくお願いします。']),
]
test('車庫の条件、手続の要否、書類の案内を分け、車種が曖昧なときは聞き返す', () => {
  for (const [id, rows] of Object.entries(within)) {
    for (const q of rows.flatMap(variants)) {
      const { selected } = observe(q)
      const guides = guidesFor(q).map((x) => x.id)
      if (id === '?') {
        assert.deepEqual(selected, [], q)
        assert.match(clarify(q)?.prompt ?? '', /どの車の保管場所/, q)
      } else if (id.startsWith('@')) {
        assert.deepEqual(selected, [], q)
        assert.deepEqual(guides, [id.slice(1)], q)
      } else assert.deepEqual(selected, [id], q)
    }
  }
  const choices = clarify('駐車場を変えたらどうする？')!.options
  assert.deepEqual(
    choices.map((c) => observe(c.question).selected),
    [['garageproof'], ['garagekei'], ['garagefit']],
  )
})
test('否定、他分野、車庫前の駐車、対象外の費用・処理時間で車庫の判定を起動しない', () => {
  for (const q of outside.flatMap(variants)) {
    const o = observe(q)
    assert.deepEqual(
      o.selected.filter((k) => garageIds.has(k)),
      [],
      q,
    )
    assert.deepEqual(
      guidesFor(q).filter((g) => g.id.startsWith('garage')),
      [],
      q,
    )
    assert.ok(!clarify(q)?.prompt.includes('どの車の保管場所'), q)
  }
})
test('道路の距離と時速は別。明示された並列質問は残す', () => {
  for (const [q, ids] of [
    ['軽自動車の車庫は何キロまで、一般道での最高速度は？', ['garagefit', 'speedlimit']],
    ['車庫の直線距離と車庫前の駐車禁止距離を教えて', ['garagefit', 'nopark']],
    ['車庫証明は不要、年収5000万の税金を教えて', ['salary']],
    ['年収5000万円の税金と車庫の広さと軽自動車の車庫の届出期限', ['salary', 'garagefit', 'garagekei']],
    ['軽自動車の車庫証明は不要？', ['garagekei']],
    ['普通車と軽自動車の車庫証明の要否', ['garageproof', 'garagekei']],
  ] as const)
    assert.deepEqual(new Set(observe(q).selected), new Set(ids), q)
  const pair = readRequests('普通車の車庫証明は必要？別件で軽自動車の車庫の届出期限は？')
  assert.equal(pair.length, 2)
  assert.deepEqual(
    pair.map((r) => observe(r.question).selected),
    [['garageproof'], ['garagekei']],
  )
})
test('直線であることと単位が必要。概算、走行距離、範囲や矛盾は確定値にしない', () => {
  const r = getRule('garagefit')!
  const fields = { applicability: 'standard', offroad: 'yes', access: 'yes', right: 'yes', whole: 'yes' }
  assert.equal(decide('garagefit', { ...fields, metres: '2km' }).status, 'invalid')
  assert.deepEqual(readReply(r, 'metres', {}, '2km'), { kind: 'answer', value: 2000 })
  assert.equal(readReply(r, 'metres', {}, '2km/h').kind, 'error')
  for (const m of [0, 1, 2, 10, 101, 999, 1000, 1001, 1099, 1500, 1999, 2000, 2001, 3000000]) {
    for (const s of [
      m + 'm',
      m.toLocaleString('ja-JP') + 'メートル',
      (m / 1000).toFixed(3) + 'km',
      (m / 1000).toFixed(3) + 'キロ',
    ]) {
      assert.equal(garageFacts('garagefit', '車庫の距離は直線で' + s + 'です')!.metres, m, s)
      assert.deepEqual(readReply(r, 'metres', {}, s), { kind: 'answer', value: m }, s)
    }
  }
  for (const s of [
    '約2km',
    '2km程度',
    '車で2km',
    '道のり2km',
    '1910～2000m',
    '1.9999km',
    '1.1m',
    '-2km',
    '1,23m',
    '1 000m',
    '2km/h',
    '1.8',
    '3mか4m',
    '2kmですか',
    '2km以上',
    '2000mではなく2010m',
    '2kmを超えている',
  ]) {
    assert.equal(garageFacts('garagefit', '車庫まで直線で' + s)!.metres, undefined, s)
    assert.notEqual(readReply(r, 'metres', {}, s).kind, 'answer', s)
  }
  for (const s of [
    '駐車場までは900m',
    '走行距離は2km',
    '本拠から車庫は2キロ',
    '直線2km、道のりは2.8km',
    '直線はおよそ1.5km',
    '直線距離未確認',
  ])
    assert.equal(garageFacts('garagefit', s)!.metres, undefined, s)
})
test('車種、適用地域、変更事由を他の車両や料金・市区町村名から推定しない', () => {
  for (const q of [
    '車庫は適用地域内？',
    '現在は東京に住む',
    '本拠は適用地域内ですか',
    '本拠は適用地域内か不明',
    '変更前の本拠は適用地域内、変更後の本拠は適用地域外',
    '普通車と軽自動車。本拠は適用地域内',
    '車庫が適用地域内',
  ]) {
    for (const k of ['garageproof', 'garagekei']) assert.deepEqual(garageFacts(k, q), {}, q)
  }
  for (const q of [
    '新規登録しない',
    '車庫を変更しない',
    '登録車を変更登録か移転登録',
    '証明済みの車庫だけ変更しません',
    '新規登録後に移転',
    '名義変更と引っ越し',
  ])
    assert.equal(garageFacts('garageproof', q)!.event, undefined, q)
  for (const q of ['軽四輪の名義変更', '保管場所だけ変更した', '初めて運行に使わない', '車庫も変更しない'])
    assert.equal(garageFacts('garagekei', q)!.event, undefined, q)
  assert.deepEqual(garageFacts('garageproof', '自家用の登録車を新規登録。使用の本拠は適用地域内'), {
    applicability: 'standard',
    zone: 'inside',
    event: 'new',
  })
  assert.deepEqual(garageFacts('garagekei', '自家用軽四輪を初めて運行に使う。使用の本拠は適用地域外'), {
    applicability: 'standard',
    zone: 'outside',
    event: 'start',
  })
  assert.deepEqual(garageFacts('garagekei', '自家用軽自動車の車庫証明は必要？'), {})
})
test('提出区分を相互に置き換えず、初回届出に15日を出さない。附則を本則と区別する', async () => {
  for (const e of garageExamples) {
    const d = decide(e.rule, e.facts)
    assert.equal(d.status, e.status, e.id)
    assert.deepEqual(d.values, e.expected, e.id)
    for (const k of e.absent ?? []) assert.ok(!Object.hasOwn(d.values, k), e.id)
  }
  const given = { applicability: 'standard', zone: 'inside' }
  const proof = await issue('garagekei', { ...given, event: 'start' }, engineId, 'garagekei-start')
  assert.equal(await replay(proof, engineId), 'match')
  assert.equal(proof.record.decision.values.days, undefined)
  assert.ok(
    proof.record.citations.some((c) => c.key === 'storage.root_body.2' && c.label.endsWith('附則第2項')),
  )
  assert.ok(
    proof.record.citations.some((c) => c.key === 'storageOrder.root_body.2' && c.label.endsWith('附則第2項')),
  )
  for (const k of ['days', 'citation'] as const) {
    const log = structuredClone(proof)
    if (k === 'days') log.record.decision.values.days = 15
    else log.record.citations[0].text = '根拠改変'
    assert.equal(await replay(log, engineId), 'modified')
    log.sha256 = await digest(log.record)
    assert.equal(await replay(log, engineId), 'mismatch')
  }
  assert.equal(decide('garagekei', { ...given, event: 'start', address: '不要な欄' }).status, 'invalid')
  const invalid = decide('garagekei', { ...given, event: 'inward', zone: 'outside' })
  assert.equal(invalid.status, 'review')
  assert.deepEqual(invalid.values, {})
})
