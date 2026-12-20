import assert from 'node:assert/strict'
import test from 'node:test'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { begin } from '../src/consult/plan/index.ts'
import { salaryFacts } from '../src/consult/plan/salary-input.ts'

function selected(q: string, ...ids: string[]) {
  assert.deepEqual([...observe(q).selected].sort(), [...ids].sort(), q)
}
const advice = (q: string) => guidesFor(q).map((g) => g.id)
function guide(q: string, id: string) {
  assert.ok(advice(q).includes(id), q + ' → ' + advice(q).join(','))
}
test('手続・税務上の前提だけで判定を始めず、別に頼んだ計算は両方の語順で維持する', () => {
  for (const [context, real, id] of [
    ['退職慰労金が給与所得になる？', '株主総会の普通決議で可決するには？', 'stock'],
    ['役員社宅の管理費を賃料に含めますか', '普通借家の期間が半年なら？', 'building'],
    ['契約を解除した手付金は必要経費になる？', '結婚式の解約料は平均的な損害を超えられる？', 'cancellation'],
    ['開示請求に未成年者の両親の連名は必要？', '高校生が親の同意なしに契約を取り消せる？', 'minor'],
    ['酒類販売店で年齢確認しないといけない？', '飲酒は何歳から？', 'alcohol'],
    ['フリーランスで雇用保険には入っていないが雇用調整助成金は？', '雇用保険の加入条件は？', 'jobcover'],
    ['所得税の起源はどこですか', '課税所得500万円の所得税はいくら？', 'income'],
    [
      '亡くなった本人の準確定申告の配偶者控除と年末の扶養控除は？',
      '相続税の配偶者の税額軽減の限度額は？',
      'spousecap',
    ],
    ['出産手当金は配偶者控除の所得に含む？', '出産育児一時金はいくら？', 'baby'],
    ['出産育児一時金が課税されるか知りたい', '出産手当金の日額はいくら？', 'maternity'],
    ['相続時精算課税を使うなら相続税額の加算は？', '通常の相続で甥は2割加算の対象ですか？', 'surcharge'],
    ['会社員でも持続化給付金を申請できる？', '年収5000万円の税金は？', 'salary'],
  ]) {
    selected(context)
    selected(real, id)
    for (const join of ['。', '？', '。別件で、']) {
      selected(context + join + real, id)
      selected(real + join + context, id)
    }
  }
})
test('居住区分の異なる試算に進まない。家族の事情、否定、所得種類と区別する', () => {
  for (const person of ['私は非居住者', '海外在住', '現在は海外勤務', '私が国外居住', '国外に住んでいます']) {
    for (const question of [
      '年収5000万の税金は？',
      '課税所得600万の所得税はいくら？',
      '給与年収500万からの手取りは？',
    ]) {
      for (const q of [person + '。' + question, question + person + 'です', person + 'で' + question]) {
        selected(q)
        const start = begin(q)
        assert.equal(start.kind, 'choose', q)
        assert.ok(
          ('notices' in start && start.notices?.some((n) => n.includes('居住者'))) ||
            advice(q).some((id) => id.startsWith('income-')),
          q,
        )
      }
    }
  }
  for (const premise of [
    '妻は非居住者です',
    '海外在住の父がいます',
    '非居住者ではありません',
    '私は非居住者じゃない',
  ]) {
    const q = premise + '。私は国内在住で年収5000万の税金はいくら？'
    selected(q, 'salary')
    assert.equal(salaryFacts(q).gross, 50_000_000)
    assert.ok(!advice(q).includes('income-nonresident'))
  }
  assert.deepEqual(advice('保育料の非課税世帯の判定で海外に在住していたときの住民税は？'), [])
  const change = '海外支店に1年以上勤務する予定が短縮されたら納税義務者の区分は変わる？'
  guide(change, 'income-residence')
  selected(change)
  const abroad = '非居住者で年収5000万の所得税はいくら？'
  assert.deepEqual(advice(abroad), ['income-nonresident'])
})
test('合計所得金額を支給額として扱わず、額を別に求めた給付だけを残す', () => {
  for (const subject of ['出産育児一時金', '出産手当金', '出産手当金と出産育児一時金']) {
    for (const pred of ['は配偶者の合計所得金額に算入する？', 'は非課税？', 'は妻の所得に入りますか？']) {
      const q = subject + pred
      guide(q, 'birth-income')
      selected(q)
    }
  }
  selected('出産手当金は配偶者控除の所得に入れるの？日額も知りたい', 'maternity')
  selected('出産手当金の日額はいくら？配偶者控除の所得には入りますか？', 'maternity')
  selected('出産育児一時金の支給額と配偶者控除の対象かどうかを教えて', 'baby')
  selected('年収5000万の税金と妻の出産手当金の配偶者控除への影響は？', 'salary')
  assert.ok(!advice('会社独自の出産手当金は非課税になりますか？').includes('birth-income'))
})
test('相続税の加算は養子・代襲を自動確定しない。放棄・精算課税は個別事例へ', () => {
  for (const person of ['甥', '姪', '直系卑属', '一親等の血族']) {
    const q = person + 'は相続税法第18条（相続税額の加算）の適用がない？'
    guide(q, 'surcharge-branch')
    selected(q, 'surcharge')
    const start = begin(q)
    assert.equal(start.kind, 'dialog', q)
    assert.deepEqual(start.session.facts, {})
  }
  for (const q of [
    '代襲相続人が相続を放棄して遺贈を受けました。この場合、相続税額の加算は適用されますか？',
    '孫が相続放棄して遺贈を受けても相続税額の2割加算？',
  ]) {
    selected(q)
    assert.deepEqual(advice(q), ['surcharge-waiver'])
  }
  for (const q of [
    '相続時精算課税を使った孫養子は2割加算？',
    '孫と養子縁組あり。相続時精算課税の財産にも相続税額の加算の適用がありますか？',
  ]) {
    selected(q)
    assert.deepEqual(advice(q), ['surcharge-deferred'])
  }
  selected('精算課税の適用なし。甥が相続した場合は相続税の2割加算？', 'surcharge')
  selected('相続税法18条の原文を見せて')
  for (const falseFriend of [
    '相続税の取得費加算',
    '相続税の過少申告加算税',
    '孫の贈与財産の加算は何年前まで？',
  ])
    assert.ok(!observe(falseFriend).selected.includes('surcharge'))
})
test('年俸と残業の時間、給与所得の区分と源泉徴収時期、継続雇用と年金の加入を区別', () => {
  for (const text of [
    '年俸制でも月80時間残業したら割増賃金が発生しますか',
    '残業が何時間でも年俸制なら割増賃金の支払いが要らない？',
  ]) {
    guide(text, 'yearly-salary')
    selected(text, 'premium')
  }
  selected('年俸制で残業代の金額はいくら？')
  assert.deepEqual(advice('役員退職金を手形で支給したときの源泉徴収の時期は？'), ['retirement-bill'])
  const q = '継続雇用制度の対象者を限定できた経過措置の年齢は厚生年金の支給開始年齢と同じですか？'
  selected(q)
  guide(q, 'employment-transition')
})
test('未成年・未完成などの単語だけで親の同意や賃貸借の判定をしない', () => {
  for (const [q, id] of [
    ['15歳は個人向け国債を買える？', 'minor-bonds'],
    ['未成年者の個人情報の開示請求で父母の連名が必要ですか', 'joint-disclosure'],
    ['子どもの個人情報は保護者の同意が必要ですか', 'child-data'],
    ['酒屋で20歳未満かどうかの年齢確認が必要ですか', 'alcohol-seller'],
    ['建設中のマンションを売買契約した時の取得日はいつ？', 'building-acquired'],
  ]) {
    selected(q)
    guide(q, id)
  }
  for (const q of [
    '親の同意なしで未成年が契約を取り消せる？',
    '親の個人情報を変更したい',
    '医療行為の同意が必要になるのは何歳？',
  ])
    assert.ok(!advice(q).includes('child-data'))
})
