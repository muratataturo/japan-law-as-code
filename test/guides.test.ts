import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { guides, guideLinks, guidesFor } from '../src/consult/guides.ts'
import { guideRecord, verifyGuide } from '../src/guide-record.ts'
import { verifyArticle } from '../src/article-record.ts'
import { parseVolume, volumePath, type VolumeEntry } from '../src/law-volume.ts'
import { observe } from '../checks/external/score.ts'

const examples: Record<string, string> = {
  'hours-limits': '労働基準法第36条第6項違反の例を教えて',
  'estate-people': '相続税法15条2項の相続人の数と同法16条の相続分はどうなりますか',
  'adopted-grandchild': '孫を養子にしたとき、相続税額の加算の対象になりますか',
  'pension-employed': '現在、厚生年金に加入中ですが、国民年金も払う必要がありますか',
  'pension-transition': '退職後、次の仕事まで国民年金に加入する必要は？',
  'pension-slip': '厚生年金に加入したのに国民年金の納付書が届きました',
  'pension-spouse': '会社員と結婚。今の国民年金保険料を払う必要は？',
  'pension-disabled': '障害年金を受けていますが国民年金にも加入するのですか',
  'pension-widowed': '遺族年金を受けています。国民年金に加入する必要がありますか',
  'pension-old': '60歳未満で老齢年金を受けています。国民年金に加入する必要がありますか',
  'pension-survivors': '厚生年金に加入していた妻が亡くなったら年金をもらえますか',
  'pension-stop': '老齢基礎年金だけ支給停止を申し出たい',
  'pension-voluntary': '63歳でも国民年金に加入できますか',
  'pension-extension': '70歳を過ぎても厚生年金に加入できますか',
  'pension-special': '特別支給の老齢厚生年金はいつから？',
  'pension-notification': '国民年金加入のお知らせが来ました',
  'pension-leaving': '出国後の脱退一時金はいくら？',
  'pension-workplace': '宗教法人の代表は厚生年金に加入する義務がありますか',
  'maternity-credit': '出産手当金は医療費控除のとき引きますか',
  'sick-pay-change': '再雇用で給与が減額されたとき傷病手当金に影響しますか',
  'birth-office': '赤ちゃんの出生届はどこに提出できますか？',
  'birth-reporter': '出生届は父親が提出可能ですか？',
  'birth-papers': '出生の届出に必要なものは？',
  'death-office': '死亡届を出す場所は？',
  'death-reporter': '死亡届はだれが届ける？',
  'death-papers': '死亡届の添付書類は？',
  'leave-hours': '年次有給休暇を時間単位で取りたい',
  'leave-bonus': '年休を取得したら賞与の査定は減りますか',
  'work-rules': '就業規則の意見書の手続を教えてください',
  'dismissal-exception': '解雇予告の除外認定は？',
  'overtime-form': '36協定のチェック欄には何を書く？',
  'move-online': '転居届をオンラインで出せますか',
  'child-delay': '児童手当の請求を忘れたのですが',
  'child-deposit': '児童手当が振り込まれませんでした',
  'inheritance-pending': '土地の相続登記をし忘れました。どうするの？',
  'postnatal-care': '産後の育児支援やサービスを知りたい',
}
async function read(v: VolumeEntry) {
  const bytes = readFileSync(volumePath(v))
  assert.equal(createHash('sha256').update(bytes).digest('hex'), v.sha256)
  return parseVolume(bytes.toString('utf8'))
}
test('手続の案内を再現する。窓口や書類だけなら個別計算を始めず、遅れた申請には開始月・期限の確認を添える', async () => {
  assert.equal(new Set(guides.map((g) => g.id)).size, guides.length)
  assert.deepEqual(new Set(guides.flatMap((g) => g.sources)), new Set(Object.keys(guideLinks)))
  for (const g of guides) {
    const question = examples[g.id]
    assert.ok(question, g.id)
    assert.deepEqual(
      guidesFor(question).map((x) => x.id),
      [g.id],
      question,
    )
    const selected: Record<string, string[]> = {
      'hours-limits': ['workload'],
      'estate-people': ['allowance', 'inheritance'],
      'adopted-grandchild': ['surcharge'],
      'inheritance-pending': ['landheir'],
      'child-delay': ['childrequest'],
      'pension-transition': ['national'],
      'pension-spouse': ['national'],
      'pension-disabled': ['national'],
      'pension-widowed': ['national'],
    }
    assert.deepEqual(observe(question).selected, selected[g.id] ?? [], question)
    const record = await guideRecord(g.id, read)
    assert.ok(record.sources.length)
    assert.equal(record.references.length, g.refs.length)
    for (const ref of record.references) assert.equal(await verifyArticle(ref, read), true)
    const value = JSON.parse(JSON.stringify(record))
    assert.equal(await verifyGuide(value, read), true)
    assert.ok(!JSON.stringify(record).includes(question))
  }
})
test('案内や資料、参照位置や法令本文、余分な個人情報を含む記録を拒む。外部URLを読み込まない', async () => {
  const row = await guideRecord('birth-reporter', read)
  const copy = () => structuredClone(row)
  const text = copy()
  text.references[0].paragraphs[0].text = '書き換え'
  const url = copy()
  url.sources[0].url = 'https://example.org/changed'
  const article = copy()
  article.references[0].requestedArticle = '51'
  const changed = copy()
  changed.guidance.answer = '誰でも可能'
  const version = copy()
  version.sources[0].sha256 = 'f'.repeat(64)
  for (const bad of [
    null,
    {},
    'text',
    text,
    url,
    article,
    changed,
    version,
    { ...row, id: '__proto__' },
    { ...row, question: '相談本文' },
    { ...row, asOf: '2000-01-01' },
    { ...row, references: [] },
    { ...row, sources: [] },
  ]) {
    assert.equal(await verifyGuide(bad, read), false)
  }
  await assert.rejects(() => guideRecord('unknown', read))
})
test('同じ文章で依頼された範囲だけを案内する。未対応地域への適用、他の制度との結び付けを避ける', () => {
  assert.deepEqual(
    guidesFor('出生届は誰が、どこに出すの？必要な書類は？').map((g) => g.id),
    ['birth-office', 'birth-reporter', 'birth-papers'],
  )
  for (const q of [
    '海外での出生届の提出先は？',
    'アメリカでの死亡届は誰が出す？',
    '年休は何日？別の仕事の賞与は？',
    '児童手当はいくら？住宅補助の申請を忘れた',
    '出生届の期限は？有給休暇の取得に必要な書類は？',
    'あ'.repeat(300) + '出生届の提出先は？',
  ])
    assert.deepEqual(guidesFor(q), [], q)
  for (const [q, id] of [
    ['出生届の期限と窓口は？', 'registry'],
    ['死亡届はいつまでにどこへ？', 'registry'],
    ['年休の付与日数と時間単位での取得は？', 'leave'],
    ['転入した後の手続を知りたい', 'movein'],
    ['転出の手続きは？', 'moveout'],
    ['児童手当がもらえる月を知りたい', 'childmonth'],
  ])
    assert.ok(observe(q).selected.includes(id), q)
})
test('制度名が同じでも、様式・支払状況・職場の運用だけを聞かれたときは保留する', () => {
  for (const q of [
    '児童手当の振り込み先はどの口座になっていますか',
    '児童手当の振込がないので確認してください',
    '児童手当の入金がありません',
    '出生届は土日でも受付可能？',
    '戸籍の届出をどこでする？',
    '国際結婚にはどんな手続が必要ですか',
    '就業規則の変更に労働者代表の意見は必要？',
    '年休取得者の賞与を減らすのは問題ですか',
    '歩合給が変動したら標準報酬はどうなりますか',
    'フレックスタイム制の清算期間は時間外労働の上限にどう影響する？',
    '転入の手続には何の書類が必要ですか',
    '児童手当の申請書をなくしました',
    '支給されていない児童手当はありますか',
    '住民税の申告方法を教えて',
    '産後の家事代行サービスを調べたい',
    '休暇の管理のため、年休取得率を上げたい',
  ])
    assert.deepEqual(observe(q).selected, [], q)
})
