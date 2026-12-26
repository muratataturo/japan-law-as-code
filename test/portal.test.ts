import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseVolume, volumePath, type VolumeEntry } from '../src/law-volume.ts'
import { clarify } from '../src/consult/clarify.ts'
import { guidesFor, guideLinks } from '../src/consult/guides.ts'
import { portalRequest, portalDate } from '../src/consult/portal-guides.ts'
import { begin } from '../src/consult/plan/index.ts'
import { guideRecord, verifyGuide } from '../src/guide-record.ts'

const keys = (q: string) =>
  guidesFor(q)
    .map((g) => g.id)
    .sort()
function exact(q: string, ...wanted: string[]) {
  assert.deepEqual(keys(q), wanted.sort(), q)
}
function rules(q: string) {
  const entry = begin(q)
  return entry.kind === 'dialog'
    ? [entry.session.rule.id]
    : entry.kind === 'plan'
      ? entry.plan.items.map((i) => i.session.rule.id)
      : []
}

test('提出先がないときだけ自治体を選ぶ。選択後に同じ聞き返しに戻さない', () => {
  for (const q of [
    '児童手当の電子申請ができない',
    '児童手当のネット申請の受付メールが来た。まだ手続きが必要？',
    '児童手当を電子申請したい。静岡市の固定資産税は？',
  ]) {
    const choice = clarify(q)
    assert.equal(choice?.subject, 'child-office', q)
    assert.deepEqual(
      choice?.options.map((o) => keys(o.question)),
      [['bunkyo-application'], ['shizuoka-application'], ['setagaya-application'], ['child-portal']],
    )
    for (const option of choice!.options) assert.notEqual(clarify(option.question)?.subject, 'child-office')
    assert.deepEqual(rules(q), [])
  }
})
test('市、県、転出元、対象外の地域、比較を区別。窓口の案内から受理を推定しない', () => {
  exact('文京区の児童手当はオンラインで申し込める？', 'bunkyo-application')
  exact('世田谷区で児童手当の電子申請はできますか？', 'setagaya-application')
  for (const q of [
    '静岡市で児童手当を12月18日の夜に電子申請。受付確認メールが来たので大丈夫？',
    '児童手当はマイナポータルで受け付けていますか。静岡市です',
    '児童手当を電子申請したい。静岡市駿河区です',
    '児童手当をオンラインで出した。静岡市に住んでいます',
  ])
    exact(q, 'shizuoka-application')
  for (const q of [
    '川崎市の児童手当はオンライン申請できる？',
    '静岡県で児童手当の手続きをネットで申請したい',
    '文京区から静岡市に引っ越した。児童手当を電子申請したがメールは届いた',
    '世田谷区以外で児童手当の電子申請はできる？',
    '世田谷区から転出し、札幌市で児童手当は電子申請可能？',
  ])
    exact(q, 'child-portal')
  exact('文京区と静岡市の児童手当の電子申請を比較したい', 'shizuoka-application', 'bunkyo-application')
})
test('電子申請の受付と、申請期限・開始月の判定を並行して案内する', () => {
  for (const [q, id, rule] of [
    ['児童手当のマイナポータル申請と支給開始月を知りたい', 'child-portal', 'childrequest'],
    [
      '静岡市の児童手当をマイナポータルから申請したらいつの分から支給？',
      'shizuoka-application',
      'childrequest',
    ],
    ['マイナポータルから申請した引越し手続と、転入届の期限を教えて', 'move-online', 'movein'],
    ['文京区で児童手当の金額は？引越しのオンライン手続も教えて', 'move-online', 'childamount'],
  ]) {
    exact(q, id)
    assert.deepEqual(rules(q), [rule], q)
  }
})
test('停止した手続、確認できる機能、不審な連絡を分け、複数の質問を残す', () => {
  exact('マイナポータルで申請ができない。どれが止まっている？', 'portal-status')
  exact(
    'マイナポータルでパスポートの申請ができなくてもマイナ保険証は使える？',
    'portal-passport',
    'portal-insurance',
  )
  exact('マイナポータルで免許の本籍変更とパスポートの申請は可能？', 'myna-origin', 'portal-passport')
  exact('マイナポータルで年金申請と医療費の閲覧はできる？', 'portal-pension', 'portal-info')
  exact('マイナポータルで引越し手続と年金の申請はできる？', 'portal-pension', 'move-online')
  exact('マイナポータルで医療費を見たい。年金の申請も止まった？', 'portal-pension', 'portal-info')
  exact(
    'マイナポータルでパスポートと年金と離職票について申請したい',
    'portal-passport',
    'portal-pension',
    'portal-work',
  )
  exact('マイナポータルの公金受取口座を変更したい', 'portal-account')
  exact('法人設立ワンストップサービスが使えません', 'portal-founding')
  exact('デジタル庁を名乗るメールが来た。マイナポータルの情報漏えいが心配', 'portal-contact')
  exact('文京区で児童手当を申請した。マイナポータルで医療費を見たい', 'portal-info')
})
test('健康情報の閲覧・XML添付・PDF・記載外・税の送信エラーの切り分け', () => {
  exact('マイナポータルで医療費が見えない', 'portal-info')
  for (const q of [
    'マイナポータルの医療費通知を使って医療費控除を受けたい',
    'マイナポータルの医療費のPDFを印刷したら領収書は捨てていい？',
    'マイナポータルの医療費通知情報をXMLでe-taxに添付した。領収書の保存は必要？',
    '確定申告で医療費控除。マイナポータルに出てこない自費分を追加できる？',
  ]) {
    exact(q, 'portal-expense')
    assert.deepEqual(rules(q), [], q)
  }
  exact(
    'マイナポータルの医療費通知情報で医療費控除。e-taxで受信通知にエラーが出た',
    'portal-expense',
    'etax-receipt',
  )
  exact('マイナポータルで医療費控除の確定申告が送信できない', 'etax-receipt')
  exact('eTaxで申告ができたか確認する方法は？', 'etax-receipt')
  exact('e-Taxの受付結果を確認したいが還付金はいつ入りますか', 'etax-receipt', 'tax-credit-status')
})
test('別の手続、否定、別制度には電子申請障害を当てはめない', () => {
  for (const q of [
    '児童手当と運転免許のオンライン講習の条件は？',
    '静岡市の児童扶養手当を電子申請できる？',
    'マイナポータルではなく窓口で児童手当を申請したい',
    '児童手当はネットではなく紙で提出します',
    '文京区で児童手当の金額は？引越しのオンライン手続も教えて',
    '公金受取口座の手続について',
    'マイナポータルで年金の見込額が見られない',
    '障害年金をマイナポータルで確認したい',
    'e-Taxで源泉徴収票を送信した。届いた？',
    'e-Taxを利用せず書面で確定申告。受理された？',
    'マイナ保険証が使えない時はどうしたらいい？',
    '年金の申請は？',
    'マイナポータルで給与の源泉徴収票を取得して年末調整したい',
  ]) {
    assert.deepEqual([...portalRequest(q)], [], q)
    assert.notEqual(clarify(q)?.subject, 'child-office', q)
  }
})
test('回答の公表日、確認先、期限の留保、出典を照合。日付・リンク・注意書きの書換えを検出する', async () => {
  const read = async (v: VolumeEntry) => parseVolume(readFileSync(volumePath(v), 'utf8'))
  for (const [id, marker, source] of [
    ['bunkyo-application', '届いた日', 'bunkyoChild'],
    ['shizuoka-application', '12月18日17時15分以降', 'shizuokaChild'],
    ['setagaya-application', '12月23日', 'setagayaChild'],
    ['portal-insurance', portalDate, 'digitalStatusFaq'],
    ['move-online', portalDate, 'digitalStatus'],
    ['myna-origin', portalDate, 'digitalStatus'],
    ['portal-expense', '原則5年間', 'medicalFile'],
    ['etax-receipt', '即時通知', 'eTaxReceipt'],
  ] as const) {
    const r = await guideRecord(id, read)
    assert.ok(r.guidance.answer.includes(marker), id)
    assert.ok(
      r.sources.some((s) => s.url === guideLinks[source].url),
      id,
    )
    assert.equal(await verifyGuide(JSON.parse(JSON.stringify(r)), read), true)
    for (const tampered of [
      { ...r, guidance: { ...r.guidance, answer: r.guidance.answer.replace(marker, '未確認') } },
      { ...r, guidance: { ...r.guidance, limit: '' } },
      { ...r, sources: [] },
    ])
      assert.equal(await verifyGuide(tampered, read), false)
  }
})
