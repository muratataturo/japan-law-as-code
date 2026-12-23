import assert from 'node:assert/strict'
import test from 'node:test'
import { decide, getRule } from '../src/registry.ts'
import { observe } from '../checks/external/score.ts'
import { insolvencyIds } from '../src/router/insolvency.ts'
import { insolvencyExamples } from '../src/examples/insolvency.ts'
import { insolvencyReplies } from '../src/consult/insolvency-inputs.ts'
import { proposals } from '../src/consult/extract.ts'
import { replaceFact, acceptsText } from '../src/consult/fields.ts'
import { readReply } from '../src/consult/reply.ts'
import { guidesFor } from '../src/consult/guides.ts'
import {
  createPlan,
  focusTopic,
  respond,
  offers,
  reuse,
  confirm,
  itemFor,
} from '../src/consult/plan/index.ts'
import { confirmedInputs, issueConsult, verifyConsult } from '../src/consult/plan/record.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'

const facts = (id: string, q: string) => proposals(getRule(id)!, q)
const paid =
  '会社が倒産。32歳で退職し、定期賃金50万円と退職手当120万円が未払い。立替払額と源泉徴収は？受給申告書は未提出。'
test('開発時の57問。未払賃金の8論点を他の立替金、取引先の破産、倒産後に含まれる「産後」等と区別', () => {
  const singles = {
    fundcase: [
      '会社が破産して未払給与があるのですが国から出ますか',
      '倒産後、未払いの給与はどうなる？',
      'パートでも未払賃金の立て替えを使えますか',
      'バイト先がつぶれた。バイト代が振り込まれずに困っています',
      '社長が行方不明で給料を受け取れない',
      '会社が夜逃げして給料が出ない',
      '働いている工場が閉鎖され、賃金の支払いはない。どうしたら？',
      '勤務先が廃業。給与が残っている。何から確認すればいい？',
    ],
    funditem: [
      '給与の支払期日は立替払制度に関係しますか',
      '倒産で賃金が払われません。未払ボーナスも入りますか',
      '退職金のうち事業主が払っていない分も立て替える対象？',
      '未払い賃金立て替え払いに遅延利息も含まれますか',
      '未払賃金の立替払いで通勤手当は対象になる？',
    ],
    fundwhen: [
      '倒産が認定された後の立替払いの請求はいつまで？',
      '未払い賃金の立替申請は何年以内ですか',
      '事実上の倒産の認定申請にはいつまでに行けばいい？',
      '立替払の請求期限を知りたい',
      '破産手続きの開始決定後、未払い給料はいつまでに国へ請求？',
    ],
    fundsize: [
      '立替払いでいう中小企業は資本金が何円までの会社？',
      '未払賃金立替払で中小企業の要件を知りたい',
      '事実上の倒産と認められる会社の規模要件は？',
    ],
    fundend: [
      '会社の倒産前に自己都合で退職。賃金の立替払いの対象？',
      '退職したあとに会社が破産した。未払給料で救済の対象になる？',
      '未払賃金立替払の対象になる退職日の範囲は？',
    ],
    fundsum: [
      '勤務先が倒産しました。未払いの給与は何割戻りますか',
      '未払賃金立替払いで３４歳の上限を知りたい',
      '倒産して未払給料が300万円、国がいくら払う？',
      '賃金の立替金に年齢別の限度がありますか',
    ],
    paylate: [
      '退職後の未払給与について利息はいくらになりますか',
      '遅れた賃金の遅延利息の利率を確認したい',
      '会社が給料を払ってくれない。退職後の遅延損害金はいくら？',
    ],
    fundtax: [
      '退職したときの一時金の源泉徴収、受給申告書がなければどうなる？',
      '解雇予告手当から税金が引かれるのでしょうか',
      '未払い賃金の立替払いは何所得？',
      '退職手当の源泉税がいくらか知りたい',
      '立替払金は給与所得ですか？',
    ],
    outside: [
      '取引先の給与システムの障害による損害',
      '下請けの工事代金も元請会社が潰れたら立替？',
      '社内の立替経費は給与に含む？',
      '自分の自己破産により給料を差し押さえられる？',
      '倒産防止共済の解約手当の所得区分',
      '破産時の売掛金の回収',
      '会社が破産した後の給料差押えについて',
      '破産後に雇用保険の加入歴が消えますか',
      '給与ファクタリングの違法性',
      'クレジット会社の立替払いは所得になる？',
      '家賃の立替金を給与から引いていいの？',
      '会社が倒産していないのに退職を迫られた',
      '取引先が倒産して従業員の給料に困っているので相談したい',
      '未払費用の決算仕訳を教えて',
      '出産後、産休は何週間ですか',
      '退職後の健康保険はどうなりますか',
      '給与の差押禁止額と破産手続の関係を教えて',
      '裁判所の破産申立ての前に退職金の見込額証明が必要ですか',
      '年収五千万の手取りと税金を教えて',
      '未払賃金立替払いを不正受給したらどうなる？',
    ],
  }
  let n = 0
  for (const [id, qs] of Object.entries(singles))
    for (const q of qs) {
      const selected = observe(q).selected
      if (id === 'outside')
        assert.deepEqual(
          selected.filter((k) => insolvencyIds.has(k)),
          [],
          q,
        )
      else assert.deepEqual(selected, [id], q)
      n++
    }
  assert.equal(n, 56)
  assert.deepEqual(
    observe('倒産後、未払いの賞与と退職金に対して何パーセントくらい出ますか').selected.sort(),
    ['funditem', 'fundsum'],
  )
})
test('事前相談、倒産を否定した相談、同音の出産後の相談を混同しない', () => {
  for (const [q, expected] of [
    ['会社が倒産しそうで給料が心配。どんなものを保管したらいい？', 'fund-desk'],
    ['まだ倒産してないけど給料が滞っている。何を準備すれば？', 'labor-hotline'],
    ['会社は倒産していないのに給料が出ません。', 'labor-hotline'],
  ]) {
    assert.deepEqual(observe(q).selected, [], q)
    assert.deepEqual(
      guidesFor(q).map((g) => g.id),
      [expected],
      q,
    )
  }
  for (const q of ['倒産後の給与立替払い', '破産後の給料は？', '生産後の検査工程の仕事', '財産後見って何？'])
    assert.ok(!observe(q).selected.includes('postpartum'), q)
  assert.ok(observe('倒産後の給与と、出産後の復職はいつからできるか聞きたい').selected.includes('postpartum'))
})
test('合計額と明細、賞与込み、候補が複数の金額や複数の手続を断定しない', () => {
  for (const s of [
    '現在45歳で未払賃金の総額は200万円か300万円',
    '手取り未払賃金総額30万円',
    '未払賃金合計90万円、定期賃金50万円と退職金40万円',
    '未払賃金の総額200万円か300万円',
    '未払賃金総額200万円、未払賃金総額500万円',
    'A社に未払賃金の総額は100万円、B社は50万円',
    '定期賃金は約300万円',
    '定期賃金50000',
    '申立の予定日までに退職金20万円',
    '現在44歳で17歳から働いています',
    '退職時29歳か30歳',
    '退職時30歳以上',
    '父の退職時は45歳で私は20歳',
  ])
    assert.deepEqual(facts('fundsum', s), {}, s)
  assert.deepEqual(facts('fundsum', '退職時３２歳、未払賃金総額２５０万円にボーナス５０万含む。立替額は？'), {
    ageAtExit: 32,
  })
  assert.deepEqual(facts('fundsum', '退職時35歳。未払い給与30万、退職金は既に全額もらった。'), {
    ageAtExit: 35,
    accounting: 'parts',
    wageOwed: 300000,
  })
  assert.deepEqual(facts('fundtax', '受給申告書を提出した場合としなかった場合の退職金の税金の違いは？'), {
    payment: 'retiring',
  })
  assert.deepEqual(
    facts('fundtax', '年収５０００万円の税金と、退職金８００万円の源泉徴収額を教えて。受給申告書は未提出。'),
    { payment: 'retiring', declaration: 'absent', paymentYen: 8000000 },
  )
  assert.deepEqual(facts('fundwhen', '破産申立日は2026年3月3日、決定日は同月8日。請求はいつまで？'), {})
  assert.deepEqual(facts('fundwhen', '破産決定日は2026年2月29日。'), { filing: 'claim' })
  assert.deepEqual(
    facts('fundwhen', '退職日2026-03-01、破産申立日2026年6月15日、破産決定日2026年9月1日。請求はいつまで？'),
    { filing: 'claim', trigger: '2026-09-01' },
  )
})
test('訂正による派生項目の失効、候補の言い換えと受給申告書の有無', () => {
  for (const [field, answers] of Object.entries(insolvencyReplies)) {
    const [id, key] = field.split('.'),
      rule = getRule(id)!
    assert.ok(acceptsText(rule.fields[key], key, rule))
    for (const unknown of ['分からない', 'わからない', '不明'])
      assert.equal(readReply(rule, key, {}, unknown).kind, 'skip')
    for (const [value, qs] of Object.entries(answers))
      for (const q of qs)
        assert.deepEqual(readReply(rule, key, {}, q), { kind: 'answer', value }, field + ' ' + q)
  }
  const ex = insolvencyExamples.find((e) => e.id === 'fundsum-split')!.facts
  assert.deepEqual(replaceFact(getRule('fundsum')!, ex, 'accounting', 'total').facts, {
    ageAtExit: 32,
    accounting: 'total',
  })
  assert.deepEqual(
    replaceFact(getRule('fundwhen')!, { filing: 'claim', trigger: '2026-05-01' }, 'filing', 'recognition')
      .facts,
    { filing: 'recognition' },
  )
  assert.deepEqual(
    replaceFact(
      getRule('fundtax')!,
      { payment: 'fund', declaration: 'absent', paymentYen: 1360000 },
      'payment',
      'salary',
    ).facts,
    { payment: 'salary' },
  )
  for (const e of insolvencyExamples.filter((e) => e.kind === 'official'))
    assert.deepEqual(decide(e.rule, e.facts).values, e.expected)
})
test('源泉徴収は同一の国の立替額だけを使用。金額や所得区分を差し替えた記録、訂正後の再利用を拒否', async () => {
  let p = focusTopic(createPlan(paid, ['fundsum', 'fundtax']), 'fundsum')
  p = focusTopic(confirm(respond(p, 'verified', 'standard')), 'fundtax')
  assert.deepEqual(
    offers(p).map((o) => o.facts),
    [{ paymentYen: 1360000 }],
  )
  for (const [key, value] of [
    ['payment', 'retiring'],
    ['payment', 'notice'],
    ['payment', 'salary'],
    ['declaration', 'submitted'],
    ['declaration', 'classify'],
  ]) {
    const other = respond(p, key, value)
    assert.deepEqual(offers(other), [], key + value)
    assert.throws(() => reuse(other, 'fundsum'))
  }
  const linked = confirm(reuse(p, 'fundsum'))
  const a = confirmedInputs(linked)
  assert.deepEqual(a[1].origins?.paymentYen, { from: 'fundsum', kind: 'result' })
  const log = await issueConsult(a, engineId, consultId)
  assert.equal(await verifyConsult(log, engineId, consultId), 'match')
  assert.ok(!JSON.stringify(log).includes('会社が倒産。32歳'))
  for (const changes of [
    { payment: 'retiring' },
    { payment: 'notice' },
    { paymentYen: 1700000 },
    { paymentYen: 1360001 },
  ]) {
    const b = structuredClone(a)
    Object.assign(b[1].facts!, changes)
    await assert.rejects(issueConsult(b, engineId, consultId))
  }
  p = respond(focusTopic(linked, 'fundsum'), 'wageOwed', 510000)
  assert.equal(itemFor(p, 'fundsum').session.facts.verified, undefined)
  assert.equal(itemFor(p, 'fundtax').confirmed, false)
  assert.deepEqual(itemFor(p, 'fundtax').origins, {})
  assert.deepEqual(itemFor(p, 'fundtax').session.facts, { payment: 'fund', declaration: 'absent' })
})
test('未払いの述語が給与と退職金の両方に係るときだけ金額を拾う', () => {
  for (const q of [
    '給与32万と退職金50万が未払い',
    '給与３２万円、退職金５０万円が未払い。',
    '退職金50万円と給料32万円が未払い',
    '給与32万円と退職手当50万円の両方が未払',
  ])
    assert.deepEqual(facts('fundsum', q), { wageOwed: 320000, exitOwed: 500000, accounting: 'parts' }, q)
  for (const q of [
    '月給32万円、未払い退職金50万円',
    '給与32万円は支給済み、退職金50万円が未払い',
    '給与32万円、退職金50万円のうち12万円が未払い',
    '給与32万円、妻の退職金50万円が未払い',
    '給与32万円、退職金50万円が未払いではありません',
  ])
    assert.equal(facts('fundsum', q).wageOwed, undefined, q)
  for (const q of [
    '給与32万円、退職金50万円のうち12万円が未払い',
    '給与32万円、妻の退職金50万円が未払い',
    '退職金50万円は受け取った。給与32万円が未払い',
    '退職金50万円は既に払ってもらった。未払い給与32万円',
  ])
    assert.equal(facts('fundsum', q).exitOwed, undefined, q)
})
