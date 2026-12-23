import test from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { copiesIds } from '../src/router/copies.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { start, answer, progress } from '../src/consult/dialog.ts'
import { clarify } from '../src/consult/clarify.ts'
import { copiesFacts } from '../src/consult/copies-inputs.ts'
import { readReply } from '../src/consult/reply.ts'
import { decide, getRule } from '../src/registry.ts'
import type { Facts } from '../src/engine.ts'
import { digest, issue, replay } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'

const topics = {
  copyrequest: [
    '本人が現在の住民票の写しを取るには',
    '別世帯の親が私の住民票の写しを取れますか',
    '同居している母の住民票を請求できるか確認',
    '別の世帯の子の住民票を取りたい',
    '亡くなった父の除票を請求したい',
    '親の除票を代理人が取れますか',
    '住民票を別居中の親から頼まれて代理で取りたい',
    '代理人が委任状を使って住民票をもらえますか',
    '引越した人の住民票の除票を第三者として請求できますか',
    '同じ世帯の人が住民票をとれる？',
    '転出した本人の除票を取りたい',
    '同居だけど別世帯の子供の住民票は取れる？',
    '親族が請求する除票の条件を確認したい',
    '別の世帯の祖父の住民票を取り寄せず窓口で請求したい',
    '同一世帯だった家族が退去後の除票を取れますか',
    '住所地で自分の住民票を取得したい',
  ],
  copyentry: [
    '自分の住民票に続柄を載せたい',
    '除票の写しに故人のマイナンバーを載せたい',
    '祖父の除票に個人番号を載せて欲しい',
    '住民票に住民票コードを印刷できるか確認',
    '自分の住民票の本籍欄を表示してほしい',
    '本人として私が住民票に筆頭者を記載してもらえますか',
    '亡くなった人の個人番号入りの除票は取れる？',
    '第三者が住民票にマイナンバーを載せられる？',
    '住所地で自分の住民票に本籍と筆頭者を載せたい',
    '家族の住民票の続柄を表示したい',
  ],
  copywide: [
    '住民票を住所地以外の役所で取りたい',
    '出先の他市で自分の住民票を取れますか',
    '他県で住民票の写しはもらえる？',
    '住民票を広域交付で請求したい',
    '同一世帯員が広域住民票をとるには？',
    '別の市役所で住民票を交付できますか',
    '代理人でも広域交付の住民票は取れますか',
    '広域住民票の請求資格を確認したい',
    '住民票の広域交付で本籍入りを取れますか',
    '広域交付で除票をもらえますか',
    '住民票記載事項証明書を広域交付で請求したい',
    '他の市町村で住民票を取りたい',
  ],
  familywide: [
    '戸籍謄本の広域交付を申請したい',
    '他の市で祖母の除籍謄本を取れますか',
    '戸籍の附票は広域交付でもらえますか',
    '本籍地以外の役所で戸籍抄本は取れる？',
    '委任状を持った代理人でも戸籍謄本の広域交付を受けられる？',
    '戸籍の広域交付を郵送で請求できますか',
    '戸籍の全部事項証明を本籍地以外で請求したい',
    '改製原戸籍謄本は広域交付で取れますか',
    '別の市区町村で兄の戸籍謄本が取れますか',
    '除籍謄本を広域交付で取得したい',
  ],
}
const nearby = [
  '住民票を移すのは引っ越して何日以内ですか',
  '別の市に引っ越した。住民票の異動の手続はいつまで？',
  '住民票だけ移しました。住民税はどこに払う？',
  '他の市に住民登録を移す必要書類は？',
  '住民票の住所を実家にしたままでも住民税はかかる？',
  '住民票と実際の住所が違う',
  '婚姻届と住民票を異動する届の提出先の違い',
  '結婚すると住民票の世帯は自動で一緒になりますか',
  '住民票の続柄を妻へ変更したい',
  '戸籍を別の区へ移すには？',
  '私の戸籍の本籍地を変更したい',
  '本籍地の変更と住民票の引越しの違いは？',
  '住民票を移した後の選挙権',
  '住所地以外で婚姻届を出すには住民票は必要ですか',
  '本籍地以外で戸籍の届出ができる？',
  '戸籍謄本の翻訳を頼みたい',
  '自分のマイナンバーカードをなくした。住民票は必要？',
  'マイナンバーカードの申請に住民票は必要ですか',
  '住民票の住所変更で免許更新はできますか',
  '免許証の住所変更で住民票の写しが必要ですか',
  '広域交付パスポートの取得方法',
  '住基ネットのセキュリティとは何ですか',
  '年収5000万の税金と住民票の異動届の期限',
  '住民票の写しを偽造するのは何罪？',
  '個人番号カードの有効期限は住民票で確認できる？',
  '住民票の写しの取得手数料はいくら？',
  '住民票のコピーを会社に提出してもいい？',
  '古い住民票の捨て方は？',
  '住民票の写しを拾った場合はどうしたらいい？',
  'マイナンバーを役所の外で教えてしまった。住民票を変える？',
  '固定資産税の納税証明書をコンビニでとることはできますか',
  '車庫証明には住民票の写しも必要ですか',
  '本人確認書類が住民票しかない。銀行口座を開設できる？',
  '人探しのために探偵を雇う費用',
  '住民票の写しを窓口で取る手数料を知りたい',
  '結婚したので親が扶養に入る。住民票は必要ですか',
  '妻の住民票を税務署に提出する必要はある？',
  '外国籍の人の住民票に国籍を記載したい',
  '海外在住者が住民票を取るには？',
  '市役所の電話番号を教えてください',
  '一人暮らしの母と同じ世帯にして住民票をうつすと国保はどうなる',
  '住民票の請求があったら通知してもらえる？',
  '住民票の交付を制限するDV支援措置を利用したい',
  'ストーカー被害で住民票の閲覧を制限したい',
  '転居届のときに住民票が取得できますか',
  '他人が勝手に私の住民票を取った。どこに通報？',
  '貸主が私の住民票の提出を求めています。断れますか',
  '第三者が勝手に住民票を取得したか確認したい',
  '戸籍附票に書かれた地番を地図で調べたい',
  '不在籍証明書と登記簿の違い',
  '第三者が委任状を偽造して住民票を盗んだ',
  'マイナンバーカードを持っていなくても住民票は取れる？',
  '住民票に旧姓を併記したい',
  '隣の市のコンビニでも住民票の写しを取れる？',
  '代理人が婚姻届を出すとき住民票は必要？',
  '戸籍謄本をオンライン申請で請求したい',
  '祖父の住民票を郵送で取り寄せたい',
  '住民票の発行手数料はいつから値上げですか',
  'コンビニが故障して住民票が取れない',
  '住民票上の世帯を分離して介護保険の負担を減らせますか',
]
test('住民票と戸籍の手続48問と周辺60問。転入前の取得、他手続の添付、変更や不正を混同しない', () => {
  for (const [id, qs] of Object.entries(topics))
    for (const q of qs) assert.deepEqual(observe(q).selected, [id], q)
  for (const q of nearby) {
    assert.deepEqual(
      observe(q).selected.filter((k) => copiesIds.has(k)),
      [],
      q,
    )
    assert.deepEqual(
      guidesFor(q).filter((g) => 'copies' in g),
      [],
      q,
    )
  }
  const move = '引越す前に転入手続きして住民票を取りたいのですが'
  assert.deepEqual(
    observe(move).selected.filter((k) => copiesIds.has(k)),
    [],
  )
})
const readings: [string, string, Facts][] = [
  ['copyrequest', '死亡した母の除票を請求したい', { record: 'dead' }],
  ['copyrequest', '現在の住民票を同一世帯員が請求', { record: 'current', caller: 'house' }],
  ['copyrequest', '同居の妻の住民票の写しが必要', {}],
  ['copyrequest', '転出した本人の除票を親族が請求', { record: 'former' }],
  ['copyrequest', '親族だが別世帯で住民票の写しを取りたい', {}],
  ['copyrequest', '父の委任状で住民票の写しを請求する', {}],
  ['copyrequest', '同じ世帯の人が請求するか本人か未確認', {}],
  ['copyrequest', '委任状の有無は未確認', {}],
  ['copyrequest', '自分の住民票を取りたい', { caller: 'self' }],
  ['copyrequest', '死亡した人の除票と現在の住民票を比較', {}],
  ['copyentry', '住所地で自分の住民票の本籍を表示したい', { channel: 'ordinary', mark: 'domicile' }],
  ['copyentry', '死亡した父の除票に個人番号を載せたい', { channel: 'past', mark: 'number' }],
  ['copyentry', '自分の住民票に世帯主の氏名と続柄を載せたい', { mark: 'relation' }],
  ['copyentry', '住民票コードを載せたい', { mark: 'code' }],
  ['copyentry', 'マイナンバーカードで住民票の写しを取りたい', {}],
  ['copyentry', 'マイナンバーと本籍を住民票に載せたい', {}],
  ['copyentry', '住民票に本籍は不要、マイナンバーを載せたい', {}],
  ['copyentry', '住民票に本籍を記載しない', {}],
  ['copyentry', '住民票に載せたい項目は本籍ではなく個人番号', {}],
  ['copyentry', '個人番号なのか住民票コードなのか分からない', {}],
  ['copywide', '同居人が広域住民票を取りたい', {}],
  ['copywide', '同一世帯員が広域住民票を請求', { who: 'house' }],
  ['copywide', '広域交付で除票を取りたい', { paper: 'removed' }],
  ['copywide', '委任状を持つ代理人が広域住民票を取る', { who: 'agent' }],
  ['copywide', '本籍入りの住民票を広域交付で', { paper: 'domicile' }],
  ['copywide', '広域交付で戸籍謄本と住民票の写しが欲しい', {}],
  ['copywide', '同じ住所の家族が広域交付で住民票を請求', {}],
  ['familywide', '代理人が戸籍の広域交付で請求', { who: 'agent' }],
  ['familywide', '戸籍の附票も広域交付できる？', { paper: 'history' }],
  ['familywide', '戸籍の個人事項証明書を本籍地以外で請求したい', { paper: 'extract' }],
  ['familywide', '配偶者の戸籍謄本を広域交付で取りたい', {}],
  ['familywide', '除籍謄本を広域交付で請求するのは親と私のどちら？', {}],
  ['familywide', '広域交付で取りたいのは祖父の改製原戸籍です', {}],
]
test('条件の候補33例。同居・姓・親族から住民票上の世帯を推定しない。書類の保有や委任を推測しない', () => {
  for (const [id, q, facts] of readings) assert.deepEqual(copiesFacts(id, q), facts, q)
  for (const q of [
    '本籍と続柄とマイナンバーはまとめて載せられる？',
    '広域交付の住民票に本籍と個人番号を載せたい',
    '住民票の広域交付で本籍と続柄の記載を確認したい',
  ]) {
    assert.deepEqual(observe(q).selected, ['copyentry'], q)
    assert.equal(copiesFacts('copyentry', q)?.mark, undefined, q)
  }
  for (const q of [
    '本籍と続柄と個人番号を契約書に記載する',
    'マイナンバーと続柄を社員証に載せるの？',
    '免許証に本籍とマイナンバーと続柄を載せられるか',
  ]) {
    assert.deepEqual(
      observe(q).selected.filter((k) => copiesIds.has(k)),
      [],
      q,
    )
  }
})
test('短い質問の不足を補う6つの選択肢。記載も本人確認も自動入力しない', () => {
  for (const q of [
    '住民票',
    '住民票の写し',
    '住民票について教えて',
    '戸籍謄本',
    '広域交付について',
    '除票',
  ]) {
    const m = clarify(q)!
    assert.equal(m.subject, 'certificate', q)
    assert.deepEqual(
      m.options.map(({ question }) => observe(question).selected),
      [['copyrequest'], ['copyentry'], ['copywide'], ['familywide'], [], ['movein']],
    )
    assert.deepEqual(
      guidesFor(m.options[4].question).map((g) => g.id),
      ['copy-address'],
    )
    assert.deepEqual(observe(q).selected, [])
  }
  for (const id of copiesIds)
    for (const key of Object.keys(getRule(id)!.fields)) {
      for (const text of [
        '123456789012',
        '0000-0000-0000',
        '架空住所１番地',
        '0000',
        '電話番号を教えて',
        '親戚',
        '同居人',
        '免許証の写真を送る',
        '世帯はたぶん同じ',
        '本人と別世帯の親族',
      ]) {
        assert.notEqual(readReply(getRule(id)!, key, {}, text).kind, 'answer', id + ' ' + key + ' ' + text)
      }
    }
})
test('請求方法を切り替えて不要になった理由、本人確認、請求者を外す。直接APIでの矛盾した入力は拒否', () => {
  let wide = start(getRule('copywide')!, '', { paper: 'current', who: 'self', photo: 'valid' })
  assert.deepEqual(answer(wide, 'who', 'agent').facts, { paper: 'current', who: 'agent' })
  assert.deepEqual(answer(wide, 'paper', 'domicile').facts, { paper: 'domicile' })
  assert.equal(progress(answer(wide, 'paper', 'review')).stage, 'review')
  assert.equal(decide('copywide', { paper: 'current', who: 'agent', photo: 'valid' }).status, 'invalid')
  assert.equal(decide('familywide', { paper: 'history', who: 'line' }).status, 'invalid')
  let local = start(getRule('copyrequest')!, '', { record: 'former', caller: 'house', purpose: 'right' })
  assert.deepEqual(answer(local, 'record', 'current').facts, { record: 'current', caller: 'house' })
  assert.equal(
    decide('copyrequest', { record: 'current', caller: 'self', purpose: 'right' }).status,
    'invalid',
  )
  assert.equal(progress(answer(local, 'caller', 'agent')).decision.values.byAgent, 1)
})
test('通常の第三者の申出に本人の番号を加えず、理由を選んでも交付確定としない', () => {
  for (const channel of ['other', 'past']) {
    for (const mark of ['number', 'code']) {
      const d = decide('copyentry', { channel, mark })
      assert.equal(d.status, 'unmet')
      assert.ok(d.refs.includes('resident.12_3.7'))
      assert.equal(d.refs.includes('resident.15_4.5'), channel === 'past')
    }
  }
  for (const record of ['current', 'former', 'dead']) {
    for (const purpose of ['right', 'public', 'reason']) {
      const d = decide('copyrequest', { record, caller: 'other', purpose })
      assert.equal(d.status, 'calculated')
      assert.deepEqual(d.values, { ownRequest: 0, byAgent: 0, byPetition: 1 })
      assert.match(d.detail, /未確定/)
    }
  }
})
test('除票の読み替えを含むログを再生して、根拠の改変と再計算との差を検出', async () => {
  const log = await issue('copyentry', { channel: 'past', mark: 'number' }, engineId)
  assert.equal(await replay(log, engineId), 'match')
  const ref = log.record.citations.find((c) => c.key === 'resident.15_4.5')!
  assert.match(ref.text, /除票基礎証明事項/)
  ref.text = '改変'
  assert.equal(await replay(log, engineId), 'modified')
  log.sha256 = await digest(log.record)
  assert.equal(await replay(log, engineId), 'mismatch')
})
