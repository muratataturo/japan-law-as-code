import test from 'node:test'
import assert from 'node:assert/strict'
import { begin } from '../src/consult/plan/index.ts'
import { decide, getRule } from '../src/registry.ts'
import { proposals } from '../src/consult/dialog.ts'
import { directoryFor } from '../src/consult/directory.ts'
import { readBands } from '../checks/medical.ts'

test('医療・子育て。手続き、併用、口座、実際の入金と金額の計算を取り違えない', () => {
  for (const q of [
    '傷病手当金の支給申請書をダウンロードしたい',
    '傷病手当金はいつ振り込まれるの',
    '傷病手当金の税金は？',
    '病院の窓口負担を高額療養費でいくら軽くできますか',
    '療養費の申請書の書き方',
    '高額療養費の上限は？',
    '傷病手当金をもらいながらアルバイトは？',
    '傷病手当金が不支給になった理由は',
    '傷病手当金が支給される条件は？',
    '出産一時金がいつまでたっても振り込まれない',
    '出産手当金を受け取れる銀行を変えたい',
    '出産手当金の申請書に医師印が必要？',
    '出産育児一時金の支給の有無の照会にはどう対応する?',
    '産科医療補償制度って何？',
    '出産育児一時金と出産手当金は両方もらえる？',
    '出産したらいくら助成される？',
    '任意継続の保険料はいくら？',
    '国保と任意継続どっちが安い？',
    '後期高齢者の保険料はどうやって計算する',
    '後期高齢者の保険証をなくした',
    '介護保険と医療保険を併用できますか',
    '介護保険の負担割合は何割？',
    '児童扶養手当はいつまで',
    '特別児童扶養手当の申請',
    '児童手当の振り込み口座を変えたい',
    '児童手当の入金がありません',
    '児童手当を受給中ですが住所を変更します',
    '児童手当の申請書の添付書類は何が必要？',
    '児童手当の所得制限いくら',
    '児童手当の額を証明する書類を発行してほしい',
    '妊娠中に受けられる給付金は？',
    '月給20万円。介護保険料はいくら？',
    '保険証が手元にない場合は医療費を何割負担？',
    '出産手当金と育休中の給付金は併給できますか',
    '国民健康保険をやめる期限',
    '任意継続の喪失届の様式',
    '医療費控除の計算方法は？',
  ]) {
    const r = begin(q)
    assert.ok(r.kind !== 'plan' && r.kind !== 'dialog', q)
  }
  for (const [q, id] of [
    ['児童手当の申請書', 'child'],
    ['出産手当金の振込先', 'maternity'],
    ['傷病手当金の申請書', 'injury'],
    ['国保をやめるには', 'nhi'],
    ['出産一時金 100万円', 'birth'],
    ['任意継続の口座振替', 'extend'],
  ]) {
    const [g] = directoryFor(q)
    assert.equal(g.id, id)
    assert.ok(new URL(g.url).protocol === 'https:' && !g.url.includes('100万円'))
  }
})
test('値は金額、日付、年齢などの役割が明確なときだけ。認定、所得区分、他人の条件は入力しない', () => {
  for (const [id, q] of [
    ['sick', '年収5000万円、傷病手当金はいくら？'],
    ['sick', '月給25万円。休んだ10日分の傷病手当金は？'],
    ['sick', '連続で10日休んだらしい。妻の傷病手当金は？'],
    ['maternity', '出産手当金、産休に入ったのは2026年9月14日です。'],
    ['maternity', '出産予定日は2026年9月14日または2026年9月15日です。'],
    ['baby', '上の子は双子です。次の出産一時金は？'],
    ['childamount', '3歳未満が1人以上います'],
    ['childamount', '2歳と4歳。児童手当は？'],
    ['childmonth', '2026年8月に児童手当が振り込まれました'],
    ['childmonth', '2026年8月分と2026年9月分の児童手当はいつ？'],
    ['childrequest', '出産予定日は2026年9月29日です'],
    ['childrequest', '申請日は2026年3月32日です'],
    ['carecover', '夫の介護保険は何歳から？妻は現在65歳です'],
    ['carecover', '現在65歳か66歳です'],
    ['seniorrate', '医療費の窓口負担。年収は300万円です'],
    ['voluntary', '入社日は2020年1月1日、保険の資格喪失日は2026年4月1日'],
    ['nhi', '退職金は2026年3月31日に入金'],
    ['copay', '診察券は2026年3月30日発行'],
    ['benefitlimit', '申請日は2026年7月23日。請求時効は？'],
  ])
    assert.deepEqual(proposals(getRule(id)!, q), {}, id + ' ' + q)
})
test('出典表から読む50等級は全域を覆い、10円の丸めを済ませてから2/3にする', () => {
  const grades = readBands()
  assert.equal(grades[0].lower, 0)
  assert.equal(grades.at(-1)?.upper, 1_000_000_001)
  for (const { lower, upper, grade, standard } of grades) {
    const r = decide('standardpay', {
      applicability: 'standard',
      remuneration: Math.floor((lower + upper) / 2),
    })
    assert.deepEqual(r.values, { grade, standard })
  }
  const t = decide('sick', { applicability: 'standard', average: 170000, absent: 10 })
  assert.deepEqual(t.values, { days: 7, dailyBase: 5670, daily: 3780, total: 26460 })
  assert.notEqual(t.values.daily, Math.round(((170000 / 30) * 2) / 3))
})
test('うるう日を挟む給付時効。2月末の休業と日ごとの起算日で生じる差を保持', () => {
  for (const [trigger, end] of [
    ['2022-02-28', '2024-02-29'],
    ['2024-02-28', '2026-02-28'],
    ['2024-02-29', '2026-02-28'],
  ])
    assert.equal(decide('benefitlimit', { applicability: 'sick', trigger }).values.end, end)
})
