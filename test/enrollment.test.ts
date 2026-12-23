import assert from 'node:assert/strict'
import test from 'node:test'
import { guidesFor } from '../src/consult/guides.ts'
import { observe } from '../checks/external/score.ts'
import { detailQuestion, missingDetails } from '../src/consult/missing-details.ts'
import { readRequests } from '../src/consult/plan/requests.ts'
import { proposals } from '../src/consult/extract.ts'
import { getRule } from '../src/registry.ts'
import { enrollmentAdvice } from '../src/consult/enrollment-guides.ts'

// Development prompts, including rephrasings based on already inspected FAQs.
// These are never added to the held-out evaluation.
const examples = {
  'employee-record': [
    '勤務先が私を厚生年金に加入させてくれません',
    '会社が社会保険に入れてくれません',
    '事業主が健康保険・厚生年金に加入させてくれない。',
    'バイト先が社保に入れてくれない',
    '会社が私の厚生年金の加入手続きをしてくれません',
    '会社の健康保険の加入手続きがされてない',
    '給与明細で厚生年金保険料が引かれているのに記録がない',
    '勤務先の健康保険に入っているか調べたい',
    '退職後に厚生年金の加入記録の誤りが分かった',
    '厚生年金の資格取得日が実際と違う',
    '健康保険被保険者資格の確認請求はいつまで？',
    '会社が健康保険に加入させてくれない。どこに相談すればいい？',
    '厚生年金の加入記録を確認したい',
    '厚生年金の資格喪失日が間違っていた',
    '勤め先が厚生年金の資格取得届を出してくれない',
    '厚生年金保険の加入漏れに気づきました',
    '年金事務所の調査で会社に氏名が分かりますか？厚生年金の加入漏れです',
    '社保に入れてもらえません',
    '勤務先が健保に入れてくれません',
    '社保に入っているか分からない',
    '会社が社会保険の加入を拒否している',
    '前の勤務先が私を社会保険に加入させてくれなかった',
  ],
  'office-record': [
    '就職先が適用事業所か調べたい',
    '働く予定の会社の社会保険の加入状況',
    '厚生年金の適用事業所を確認したい',
    '会社自体が社会保険に加入してるか調べる方法',
    '健康保険と厚生年金の適用事業所一覧はどこ',
    '適用事業所情報を法人番号で検索できますか',
    '会社が厚生年金に入っているか調べたい',
    '適用事業所検索の結果が出ないです',
    '厚生年金の事業所検索を使いたい',
    '勤務先が社会保険に加入しているか調べたい',
  ],
  'job-record': [
    '雇用保険に加入しているか確認したい',
    '会社が雇用保険に加入してくれない',
    '勤務先が雇用保険に入れてくれない',
    '雇用保険の加入漏れはどこに相談すればいい',
    '雇用保険被保険者証を渡されない',
    '転職前の雇用保険の加入記録は調べられる？',
    '雇用保険被保険者資格取得届出確認照会票はどこに出す？',
    '雇用保険料が給与から天引きされているのに記録がない',
    '雇用保険の加入状況を調べたい',
    '雇用保険に入っているか電話で分かる？',
    '雇用保険の加入手続きがされていない',
    '前職の雇用保険の記録に空白がある',
    '雇用保険の被保険者証がもらえません',
    '雇用保険の資格取得日がずれています',
    '雇用保険の資格喪失日が違っています',
    '元の会社が雇用保険に入れてくれなかった',
    '雇用保険の加入の有無を確かめたい',
    '雇用保険の加入記録がない。会社には聞けません',
  ],
}
const combined = {
  'job-record employee-record': [
    '雇用保険と厚生年金の加入記録をそれぞれ調べたい',
    '勤務先が雇用保険と社会保険に入れてくれません',
    '雇用保険の加入漏れ。自分の健康保険の記録も調べたい。',
  ],
  'employee-record job-record': [
    '厚生年金と雇用保険に勤務先が入れてくれません',
    '会社の健康保険と雇用保険の加入状況を確認したい',
    '自分の厚生年金の加入記録と雇用保険の記録を調べたい',
  ],
  'office-record employee-record': [
    '会社自体が適用事業所かと、私の厚生年金の加入記録を確認したい',
    '厚生年金の適用事業所検索と自分の加入記録の確認',
  ],
  'employee-record office-record': [
    '私の健康保険の加入記録と、会社自体が適用事業所かも調べたい',
    '自分の厚生年金の記録が抜けている。適用事業所の一覧はある？',
  ],
  'office-record job-record': [
    '適用事業所を調べたい。雇用保険の加入記録の確認方法も。',
    '会社の厚生年金の加入状況と雇用保険の加入記録の確認',
  ],
  'job-record office-record': [
    '雇用保険の加入記録と健康保険の適用事業所検索について',
    '雇用保険の加入状況を確認し、会社の厚生年金の適用事業所情報も検索したい',
  ],
  'office-record employee-record job-record': [
    '厚生年金の適用事業所の一覧を見たい。私の厚生年金と雇用保険の加入記録も調べたい',
  ],
  'employee-record job-record office-record': [
    '私の厚生年金と雇用保険の加入記録と、勤務先が適用事業所か調べたい',
  ],
}
const adjacent = [
  '厚生年金の加入条件',
  '年金は何歳まで加入しますか？',
  '会社が厚生年金の保険料を滞納しています',
  '会社の社会保険に加入していて年収5000万の税金',
  '健康保険に加入しています。勤務先を退職したら任意継続できる？',
  '健康保険の資格確認書が届きません',
  '国民健康保険に加入したくない',
  '健康保険証を会社から返してもらえない',
  '国保の加入記録の確認を役所に依頼したい',
  '厚生年金の保険料率を知りたい',
  '未加入期間の国民年金はどうしたらいい？',
  '雇用保険の加入期間は何か月必要？',
  '雇用保険の加入条件は週何時間？',
  '雇用保険に加入していた期間を合算できますか',
  '雇用保険に加入しています。失業手当はいくら？',
  '雇用保険の加入手続きをしてくれました',
  '雇用保険の被保険者証の再発行',
  '雇用保険の加入手続は会社がしてくれる？',
  '雇用保険は未加入ではないです',
  '雇用保険に加入していないと仮定して基本手当の金額',
  '会社が健康保険に加入させてもらえた',
  '会社の社会保険に入っていない場合、扶養に入るには',
  '生命保険に会社が入れてくれない',
  '会社の車の任意保険の未加入',
  '雇用保険の加入漏れはありません',
  '会社が自動車保険に未加入',
  '火災保険の加入記録が不明',
  '厚生年金の適用事業所になる条件',
  '雇用保険の適用事業所を調べたい',
  '会社役員の社会保険の加入条件',
  '今の職場が労災保険に未加入',
  '会社が健康保険の書類の記入をしてくれない',
  '事業所の検索をしたい',
  '海外勤務で厚生年金の加入漏れがあった',
  '会社に団体生命保険を拒否された',
  '会社では雇用保険の加入手続が必要ですか',
  '国民健康保険の加入記録がない',
  '厚生年金に未加入の月数はどう計算する？',
  '厚生年金に加入しているので老齢年金の受給資格を確認したい',
  '雇用保険に加入しておらず育児休業の給付を確認したい',
  '会社の車が自賠責保険に入ってるか',
  '雇用保険の加入記録ではなく保険料率を教えて',
  '健康保険の資格取得届はいつまでに提出？',
  '国民健康保険の適用事業所一覧を検索したい',
  '加入記録の確認とは別に、会社の保険の営業電話をやめさせたい',
  '介護保険の加入状況を会社で調べたい',
  '厚生年金の記録は間違いありません',
  '雇用保険の加入手続きに間違いはない',
]
const ambiguous = [
  '勤務先が保険に入れてくれません',
  'バイト先が保険の加入手続きをしてくれない',
  '会社が私を保険に加入させてくれません',
  '職場の保険の加入記録を調べたい',
  '給与明細に保険料が載っているのに加入記録がない',
  '会社の保険に加入しているか知りたい',
]
const records = (q: string) =>
  guidesFor(q)
    .filter((g) => Object.hasOwn(enrollmentAdvice, g.id))
    .map((g) => g.id)
function variants(q: string) {
  return [
    q,
    '　' + q.replace(/。/g, '．') + '　',
    q.replace(/(会社|雇用保険|勤務先|健康保険|厚生年金|加入|適用事業所)/g, '　$1 '),
  ]
}
test('本人の資格、事業所の公表と雇用保険の照会を分け、手続だけなら加入年齢や給付の計算を開始しない', () => {
  for (const [ids, items] of Object.entries({ ...examples, ...combined }))
    for (const original of items)
      for (const q of variants(original)) {
        assert.deepEqual(records(q), ids.split(' '), q)
        assert.deepEqual(observe(q).selected, [], q)
      }
})
test('確認済み・訂正・対象外制度・保険料率・事業所の要件・給付手続を未加入の届出相談に置き換えない', () => {
  for (const original of adjacent)
    for (const q of variants(original)) {
      assert.deepEqual(records(q), [], q)
      assert.notEqual(missingDetails(q)?.retain?.topic, 'recordScheme', q)
    }
})
test('勤務先の保険の種類を尋ね、選んだ一つだけを引き継ぐ。会社と個人は別の窓口', () => {
  for (const q of ambiguous) {
    const p = missingDetails(q)
    assert.ok(p?.retain, q)
    assert.equal(p.retain.topic, 'recordScheme')
    assert.deepEqual(records(q), [])
    assert.deepEqual(observe(q).selected, [])
    assert.equal(p.retain.choices.length, 3)
    for (const [i, c] of p.retain.choices.entries()) {
      const full = detailQuestion(p, c.detail)
      assert.deepEqual(records(full), [['employee-record'], ['job-record'], ['office-record']][i], full)
      assert.deepEqual(observe(full).selected, [], full)
    }
  }
})
test('届出の照会とは独立に聞かれた給与、雇用条件、受給資格、加入年齢を残す', () => {
  for (const [q, id, guide] of [
    ['年収5000万のそれぞれの税金と勤務先の厚生年金の加入記録を調べたい', 'salary', 'employee-record'],
    [
      '会社に雇用保険を拒まれました。雇用保険の加入条件と加入記録の確認方法を教えて',
      'jobcover',
      'job-record',
    ],
    ['会社が雇用保険に加入してくれないが、どうすればよいか。', 'jobcover', 'job-record'],
    ['会社が雇用保険に入れてくれない。失業手当はもらえる？', 'jobqual', 'job-record'],
    ['厚生年金に加入する年齢と、加入記録の確認方法', 'kosei', 'employee-record'],
    ['会社が健康保険に加入させてくれません。年収5000万円の税金も知りたい', 'salary', 'employee-record'],
    ['雇用保険の加入記録を確認して加入条件を調べたい', 'jobcover', 'job-record'],
  ]) {
    assert.deepEqual(observe(q).selected, [id], q)
    assert.deepEqual(records(q), [guide], q)
  }
  assert.deepEqual(records('会社の厚生年金の加入状況と私の雇用保険の加入記録を調べたい'), [
    'office-record',
    'job-record',
  ])
  assert.deepEqual(records('勤務先が雇用保険ではなく社会保険に入れてくれない'), ['employee-record'])
  assert.deepEqual(records('勤務先が社会保険ではなく雇用保険に入れてくれない'), ['job-record'])
})
test('保険の種類が未確定でも別件の給与・駐車・労働時間を落とさない。控除や比較は切らない', () => {
  const unclear = '会社が保険に入れてくれない。'
  for (const other of [
    '年収5000万のそれぞれの税金も教えて',
    '放置違反金の金額も知りたい',
    '残業代の割増率は？',
  ]) {
    for (const q of [unclear + other, other + '。' + unclear]) {
      const parts = readRequests(q.replace('？。', '？'))
      assert.equal(parts.length, 2, q)
      const item = parts.find((x) => x.question.includes('保険'))!
      assert.equal(missingDetails(item.question)?.retain?.topic, 'recordScheme', q)
      const independent = parts.find((x) => x !== item)!
      assert.ok(observe(independent.question).selected.length, q)
    }
  }
  for (const q of [
    '会社が保険に入れてくれない。年収5000万の税金への影響を教えて',
    '会社が保険に入れてくれない。年収5000万の保険料控除の計算を教えて',
  ]) {
    assert.equal(readRequests(q).length, 1, q)
    const p = missingDetails(q)
    assert.equal(p?.retain?.topic, 'recordScheme', q)
    for (const c of p!.retain!.choices) {
      const full = detailQuestion(p!, c.detail)
      assert.ok(
        guidesFor(full).some((g) => g.id === 'premium-credit'),
        full,
      )
      assert.equal(records(full).length, 1, full)
      if (q.includes('税金')) assert.deepEqual(observe(full).selected, ['salary'], full)
    }
  }
})
test('会社から労災の証明を得られないという事実だけを拾う。仮定、訂正、医師の証明、他の人は保留', () => {
  const rule = getRule('accassist')!
  for (const q of [
    '労災の請求をしたいが、会社から事業主の証明がもらえない。',
    '会社が労災の証明をしてくれません',
    '会社から労災証明がもらえません',
    '労災の事業主証明を断られました',
  ]) {
    assert.deepEqual(observe(q).selected, ['accassist'], q)
    assert.deepEqual(proposals(rule, q), { difficulty: 'refused' }, q)
  }
  for (const q of [
    '労災だと事業主の証明を得られないかも',
    '労災の会社の証明がもらえないわけではない',
    '労災で会社から証明を断られなかった',
    '労災で会社が証明してくれない場合は？',
    '会社が労災の証明をしてくれないと思っていたが、もらえた',
    '同僚が会社から労災証明を断られた',
    '退職した。会社から労災の証明がもらえません',
    '労災で病院が医師の証明をしてくれない',
    '労災申請に勤務先が協力してくれません',
    '労災の事業主証明を断られたらどうしますか',
    '会社から労災の証明がもらえませんか？',
  ]) {
    assert.deepEqual(proposals(rule, q), {}, q)
  }
})
test('休業の計算に使う平均賃金と二つの試算依頼を区別する', () => {
  assert.deepEqual(observe('休業手当を支払わなければならないが、平均賃金の計算方法を知りたい。').selected, [
    'avgwage',
  ])
  assert.deepEqual(observe('平均賃金と休業手当の額を両方計算して').selected, ['avgwage', 'offamount'])
})
test('案内本文は画面の項目と同一で、請求期限・調査範囲・口頭請求・電話照会の区別を保存できる', () => {
  for (const g of Object.values(enrollmentAdvice)) {
    assert.equal(g.steps.map((row) => row.join('　')).join('\n'), g.answer)
    assert.equal(new Set(g.steps.map((v) => v[0])).size, g.steps.length)
    assert.ok(g.refs.length >= 4)
    assert.ok(g.sources.length >= 2)
  }
  const personal = enrollmentAdvice['employee-record'],
    job = enrollmentAdvice['job-record']
  assert.match(personal.answer, /いつでも/)
  assert.match(personal.answer, /請求期限ではありません/)
  assert.match(personal.limit, /氏名を会社に示し/)
  assert.match(job.answer, /電話での回答はありません/)
  assert.match(job.answer, /文書または口頭/)
  assert.match(enrollmentAdvice['office-record'].limit, /個人の加入や未加入/)
})
