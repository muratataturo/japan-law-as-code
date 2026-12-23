import assert from 'node:assert/strict'
import test from 'node:test'
import { begin } from '../src/consult/plan/index.ts'
import { sharing } from '../src/consult/plan/share.ts'
import { readReply } from '../src/consult/reply.ts'
import { proposals } from '../src/consult/dialog.ts'
import { decide, getRule } from '../src/registry.ts'
import { cite } from '../src/source.ts'
import { observe } from '../checks/external/score.ts'
const today = '2026-12-18'
const yes = { applicability: 'standard' }

test('申告の背景、届出書の入手、受付や課税の判断から締切・金額を推測しない', () => {
  const questions = [
    '相続税の申告書には何を添付するの？',
    '相続税の申告期限において引き続き別居。小規模宅地等の特例の対象ですか？',
    '相続税の申告期限までに建替えた場合は特例の適用を受けられますか？',
    '相続時精算課税の贈与税の期限後申告で特別控除を繰り越せますか？',
    '故人の準確定申告で還付があるか知りたい',
    '準確定申告の申告書はどこに提出しますか',
    '遺留分はいくら？',
    '遺留分を請求できる人は誰？',
    '相続放棄したら次の相続人は誰？',
    '相続放棄の必要書類は何枚？',
    '相続人申告登記で必要な書類は？',
    '登記の名義変更の費用はいくら？',
    '住所変更登記はオンラインでできますか？',
    '転出届を代理人が出すには何が必要ですか',
    '転入届の委任状がほしいです',
    '転入届はマイナンバーカードで出せる？',
    '世帯主変更届をオンラインで出すには？',
    '転居届を出すと子どもの学校は変わりますか？',
    '転出届の受付開始日は何日前から？',
    '転入届をオンラインで予約したい',
    '住所変更登記の申請用紙の書き方は？',
    '住宅が相続税の対象になりますか？',
    '税務調査で相続税の特例が否認されました。対応を教えて',
    '相続税の申告期限の翌日から何年で更正の請求ができなくなる？',
    '亡くなった方の準確定申告は必要か',
    '相続税の申告期限までに遺産分割がまとまらないと配偶者控除は使える？',
    '転出届の提出から転出証明書が届くまで何日かかりますか',
    '転出届を郵送する際に必要な切手の額は？',
    '相続登記をしないと過料はいくら？',
  ]
  for (const q of questions) assert.deepEqual(observe(q).selected, [], q)
  assert.deepEqual(observe('引っ越したときの免許証の住所変更の期限は？').selected, ['licaddress'])
})

test('死亡、相続、財産の取得、侵害の認識を区別。日付の再利用も同じ役割に限る', () => {
  const q = '父が2026年1月6日に亡くなった。何をいつまでにする？'
  const s = begin(q)
  assert.equal(s.kind, 'plan')
  assert.deepEqual(
    s.plan.items.map((p) => [p.session.rule.id, p.session.facts]),
    [
      ['registry', { event: 'death' }],
      ['renounce', {}],
      ['lastreturn', {}],
      ['estatefile', {}],
      ['landheir', {}],
    ],
  )
  for (const id of ['lastreturn', 'estatefile', 'landheir']) {
    assert.deepEqual(sharing('renounce', id)?.keys, ['known'])
    for (const unrelated of ['legitime', 'registry', 'landdivide', 'landname'])
      assert.equal(sharing(unrelated, id), undefined)
  }
  assert.equal(sharing('movein', 'childrequest'), undefined)
  assert.equal(sharing('movein', 'landname'), undefined)
  for (const text of [
    '死亡日が2026年1月6日',
    '2026年1月6日に亡くなった',
    '相続を知った日は2026年1月6日か1月7日',
    '相続を知った日は2026年1月6日頃',
    '夫と妻は別の日に相続を知った。相続を知った日は2026年1月6日',
  ])
    for (const id of ['renounce', 'estatefile', 'landheir'])
      assert.deepEqual(proposals(getRule(id)!, text, today), {}, text)
})

test('贈与の年は申告年と区別し、候補が一つのときだけ入力する', () => {
  const rule = getRule('giftfile')!
  assert.deepEqual(proposals(rule, '令和7年に贈与を受けた', today), { givenYear: 2025 })
  assert.deepEqual(readReply(rule, 'givenYear', {}, '令和七年', today), { kind: 'answer', value: 2025 })
  for (const text of [
    '2026年の贈与税の申告期限',
    '2024年か2025年に贈与された',
    '2025年分と2026年分',
    '令和9年に贈与された',
    '2027年に贈与を受けた',
    '2026年に贈与する予定',
  ])
    assert.deepEqual(proposals(rule, text, today), {}, text)
})

test('日中の事由と施行日の経過措置を区別。根拠は該当の改正附則を指す', () => {
  for (const [id, year, limit, key, ref] of [
    ['landheir', 2024, 2027, 'acquired', 'property.r3n24_5.6'],
    ['landname', 2026, 2028, 'changed', 'property.r3n24_5.7'],
  ] as const) {
    for (const [when, last] of [
      ['03-31', '03-31'],
      ['04-01', '04-01'],
      ['04-02', '04-02'],
    ]) {
      const r = decide(id, {
        ...yes,
        ...(id === 'landheir' ? { known: '2010-03-28' } : {}),
        [key]: year + '-' + when,
      })
      assert.equal(r.values.end, limit + '-' + last)
      assert.ok(r.refs.includes(ref))
      assert.ok(cite(ref).label.includes('附則（令和3年法律第24号）第5条'))
      assert.match(cite(ref).text, /いずれか遅い日/)
    }
  }
})
test('連休は国税の繰延べを一日ずつ説明し、検証暦をはみ出すと確定しない', () => {
  const r = decide('lastreturn', { ...yes, known: '2025-08-29' })
  assert.equal(r.values.adjusted, '2026-01-05')
  assert.equal(r.steps.filter((s) => s.label === '国税の期限の特例').length, 7)
  const edge = decide('estatefile', { ...yes, known: '2027-02-28' })
  assert.equal(edge.status, 'review')
  assert.deepEqual(edge.values, {})
})
