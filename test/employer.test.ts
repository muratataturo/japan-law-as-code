import test from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { employerIds } from '../src/router/employer.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { start, answer, progress } from '../src/consult/dialog.ts'
import { clarify } from '../src/consult/clarify.ts'
import { employerFacts } from '../src/consult/employer-inputs.ts'
import { salaryFacts, salaryWarnings } from '../src/consult/plan/salary-input.ts'
import { optionsFor } from '../src/consult/options.ts'
import { decide, getRule } from '../src/registry.ts'
import type { Facts } from '../src/engine.ts'
import { digest, issue, replay } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'

const topics: Record<string, string[]> = {
  jobenter: [
    '従業員を雇い入れたら雇用保険の加入届はいつまでですか',
    '雇用保険の資格取得届をいつ届ければいい？',
    '雇用保険、入社した社員の加入手続きは何日以内ですか',
    '雇用保険被保険者資格取得届は何日まで',
    '社員の雇用保険の取得届を出す締切を知りたい',
    '雇保の取得届、翌月10日が日曜日のときは？',
    '雇用保険の加入手続きの期限は？',
    '新入社員の雇用保険の届出は採用後いつまで？',
    '雇用保険 資格取得届 提出期限',
    'ハローワークへの雇用保険の資格取得の届出期限はいつ',
  ],
  jobexit: [
    '雇用保険の資格喪失届の提出期限',
    '雇用保険被保険者資格喪失届はいつまでに提出すればいいですか',
    '退職した従業員の雇用保険の喪失手続きはいつまで？',
    '雇保の喪失届の締め切りは？',
    '雇用保険の退職時の手続きは何日以内',
    '社員が離職した場合の雇用保険の届出の期限は',
    '雇用保険の資格喪失届、離職日を含めますか？',
    '資格喪失日2026年4月1日、雇用保険の喪失届の提出期限が知りたい',
    '雇用保険の脱退届は何日で出せばいい',
    '雇用保険の資格喪失の届出は離職日の翌日から10日ですか？',
  ],
  jobshift: [
    '社内での転勤のとき雇用保険の届出は必要ですか',
    '雇用保険の転勤届の締切が知りたい',
    '雇用保険の転勤届は異動先で出す？',
    '雇用保険被保険者転勤届はどのハローワークに提出？',
    '同じ会社で支店が変わる。雇用保険の転勤届の提出先は？',
    '雇保の転勤届、提出期限は何日ですか',
    '雇用保険の転勤の届出はいつまでですか',
    '転勤日が2026年4月1日、雇用保険の転勤届の日数',
    '同じ事業所での配置換えにも雇用保険の転勤届は必要？',
    '従業員を転勤させたときの雇用保険の手続き期限',
  ],
  jobletter: [
    '社員が離職票を希望しないときも離職証明書は必須ですか',
    '雇用保険の離職証明書はいつ省略できますか',
    '離職票は後から必要になっても請求できる？',
    '59歳で退職した本人が離職票はいらないと答えた場合',
    '本人は離職票を希望しない。添付は必要？',
    '離職票の発行を辞退した人に離職証明書を出しますか',
    '離職票を希望しないと言う退職者が58歳なら添付を省ける？',
    '離職証明書を提出済みですが再度の交付義務は？',
    '本人が離職票を希望する場合の離職証明書の添付義務',
    '雇用保険被保険者離職証明書を省略できる条件は？',
  ],
  hirein: [
    '健保の取得届はいつまでに提出する？',
    '厚生年金被保険者資格取得届の提出期限',
    '社保の加入届は何日以内？',
    '健康保険・厚生年金保険の資格取得届は何日以内ですか',
    '社会保険の資格取得届の提出期限は？',
    '入社した社員の社会保険の加入手続きの期限',
    '健保、厚生年金の資格取得届はいつまで？',
    '入社してからの厚生年金の届出期限を教えて',
    '社会保険 資格取得届 何日以内',
    '健康保険被保険者資格取得の届出は何日ですか',
  ],
  hireout: [
    '社保 資格喪失届の提出期限',
    '厚生年金保険被保険者資格喪失届はいつまで？',
    '退職した社員の健康保険の資格喪失届の期間は？',
    '健保の喪失届の提出期限はいつ',
    '退職日が2026年3月31日、社会保険の喪失届は何日以内に出す？',
    '退職後の社保の資格喪失届はいつまでに提出？',
    '社会保険の資格喪失届は退職した日から5日以内ですか',
    '社会保険の脱退届を出す期限が知りたい',
    '健康保険と厚生年金の喪失手続きの期限',
    '厚生年金の資格喪失の届出は退職の何日後まで？',
  ],
}
const nearby = [
  '雇用保険の資格取得届出確認照会票はどこへ提出？',
  '会社が雇用保険の資格取得届を出してくれない',
  '会社が雇用保険の加入手続きをしてくれません',
  '失業保険の手続きはいつまでに？',
  '雇用保険の被保険者期間の計算',
  '雇用保険の加入条件を確認したい',
  '雇用保険に加入したかどうか確認できますか',
  '雇用保険の加入手続きと休憩の時間は',
  '雇用保険に複数の事業所で加入していい？',
  '雇用保険の資格取得日を間違えた',
  '雇用保険被保険者証を紛失',
  '雇用保険の被保険者番号は資格取得届のどこに書く？',
  '雇用保険被保険者資格取得届の記載例を見たい',
  '雇用保険の資格喪失届の用紙はどこにありますか',
  '雇用保険の喪失届を電子申請する方法',
  '雇用保険の資格喪失届が出ているか確認したい',
  '雇用保険の手続き期限を過ぎて入社日を訂正したい',
  'パート入社でも雇用保険は必要ですか？',
  '年末調整で雇用保険料の控除を受けるときの手続き期限は',
  '年金事務所に未加入の会社を相談したい',
  '労災保険の成立届は入社から何日以内？',
  '転勤届を社内で上司に出すには',
  '転勤で雇用保険の番号はいつ変わる？',
  '雇用保険に入りたいのでハローワークを探している',
  '国民健康保険の資格喪失届の期限',
  '退職後に国保に加入。資格取得届はいつまでですか',
  '退職後の任意継続の申請期限',
  '退職後に健康保険をどうするか、手続きはいつまで？',
  '退職したので国民年金の手続きはいつまで？',
  '健康保険資格喪失証明書をもらえません',
  '健康保険の被扶養者異動届をいつまでに提出する？',
  '年金の資格取得届を出すのはどこですか',
  '健康保険証を紛失したときの手続き',
  '健康保険の資格取得届が出ているか照会したい',
  '厚生年金の資格取得届の事業所整理記号はどこですか',
  '社保の資格取得届の書き方',
  '健康保険の資格取得届をダウンロードしたい',
  '社会保険に加入したら国民健康保険の喪失届はいつ？',
  '入社後に社会保険に未加入だった期間はどうなる',
  '会社の社会保険の新規適用届は何日以内に出す？',
  '退職日と健康保険料、締め日の関係を知りたい',
  '厚生年金と雇用保険の加入条件を知りたい',
  '離職票の再発行はできますか？',
  '離職票に書かれた離職理由を変えたい',
  '離職票の賃金欄の記載方法',
  '離職票をマイナポータルで受け取りたい',
  '離職票の保管期間',
  '離職票に退職金は入りますか',
  '離職票の必要書類は何ですか',
  '失業手当の申請には離職票が必要ですか',
  '離職票の添付が必要ですか。保育園の入園申込で使います。',
  '退職したら国保に離職票を添付しますか',
  '年金免除の申請には離職票の添付が必須？',
  '再就職先に離職票を提出しないといけない？',
  '離職票を紛失した。どうしよう',
  '離職票に自己都合と書いてあるが会社都合です',
  '離職証明書はハローワークから再発行してもらえますか',
  '退職証明書は何を書く義務がある？',
  '離職票の離職年月日と退職日が違います',
  '雇用保険の資格喪失届や離職票の虚偽記載には罰則がある？',
  '転職先から社会保険の資格取得届の控えがほしいといわれた',
  '退職した当日まで健康保険が使えるのか教えて',
  '退職後の健康保険の手続きはいつまでにする？',
  '雇用保険被保険者資格取得届の提出は不要と聞きました',
  '社会保険の資格喪失届を出してもらえないときは？',
  '雇用保険の資格取得届の受理を確認したい',
  '資格喪失届はどの保険のこと？',
  '雇用保険にはいつ入る？パスポートの取得手続きは何日かかる？',
  '退職したら健康保険や雇用保険の書類をいつまで保管する？',
  '給与所得控除と社会保険料控除、入社時の提出期限',
]
const proposals: [string, string, Facts][] = [
  ['jobenter', '入社日は2026年4月1日', { eventDay: '2026-04-01' }],
  ['hirein', '令和8年4月1日に入社', { eventDay: '2026-04-01' }],
  ['jobexit', '退職日は２０２６年３月３１日', { basis: 'leaving', eventDay: '2026-03-31' }],
  ['hireout', '2026/03/31に退職した', { basis: 'leaving', eventDay: '2026-03-31' }],
  ['jobexit', '資格喪失日が2026-04-01', { basis: 'lost', eventDay: '2026-04-01' }],
  ['hireout', '2026年4月1日に資格喪失した', { basis: 'lost', eventDay: '2026-04-01' }],
  ['jobshift', '令和8年12月19日付で転勤', { eventDay: '2026-12-19' }],
  ['jobshift', '転勤日は令和8年4月1日', { eventDay: '2026-04-01' }],
  ['jobexit', '2026年3月31日退職予定を延期', {}],
  ['jobexit', '2026年3月31日の退職届を出す', {}],
  ['hireout', '退職届を2026年3月31日に提出', {}],
  ['jobexit', '2026年4月1日に資格喪失届を出した', {}],
  ['jobexit', '2026年3月31日に退職し、2026年4月1日に再雇用', {}],
  ['jobexit', '2026年3月31日退職の翌日が喪失日', {}],
  ['jobexit', '最終出勤は2026年3月31日', {}],
  ['jobexit', '3月31日に退職', {}],
  ['jobexit', '平成31年5月1日に退職', {}],
  ['jobexit', '2026年2月29日退職', {}],
  ['jobshift', '2026年3月31日に辞令を受け取り、翌月転勤', {}],
  ['jobenter', '2026年4月1日入社かどうか確定していない', {}],
  ['hirein', '入社日が2026年4月1日ではなく翌月', {}],
  ['hirein', '健康保険と雇用保険の資格取得日は2026年4月1日', {}],
  ['jobexit', '社会保険と雇用保険の喪失。資格喪失日は2026年4月1日', {}],
  ['jobexit', '転勤日は2026年4月1日', {}],
  ['jobletter', '離職時58歳、本人が離職票を希望しない', { request: 'decline', age: 58 }],
  ['jobletter', '59歳で退職した社員が離職票はいらないと回答', { request: 'decline', age: 59 }],
  ['jobletter', '本人が離職票の交付を希望します', { request: 'want' }],
  ['jobletter', '離職時59歳。本人は離職票を希望するか分かりません', {}],
  ['jobletter', '本人が離職票を希望しないわけではない', {}],
  ['jobletter', '以前は離職票は不要と言ったが後から必要になった', {}],
  ['jobletter', '本人が離職票は不要なのか確認したい', {}],
  ['jobletter', '本人が離職票を希望しない？', {}],
  ['jobletter', '社員2人。本人が離職票を希望しない。離職時59歳', {}],
  ['jobletter', '本人が離職票を希望しない、現在59歳', { request: 'decline' }],
  ['jobletter', '本人が離職票を希望しない、妻は離職時57歳', { request: 'decline' }],
  ['jobletter', '離職時59歳未満で本人が離職票を希望しない場合', { request: 'decline' }],
  ['jobletter', '離職時59歳で本人が離職票を希望しない。別の人は離職時58歳', { request: 'decline' }],
  ['jobletter', '本人が離職票は不要と言っていない', {}],
  ['jobletter', '離職時59歳、離職票の申出について質問', {}],
  ['hireout', '2026年3月31日退職ではない', {}],
  ['hirein', '2026年4月1日入社予定', {}],
  ['jobexit', '2026年4月1日退職金を払う', {}],
  ['jobshift', '2026年4月1日転勤ではなく出向です', {}],
  ['hireout', '2026年4月1日退職したのではない', {}],
  ['jobenter', '2026年4月1日入社しない', {}],
  ['jobletter', '離職のとき58歳。本人が離職票はいらないとは言ってません', {}],
  ['jobletter', '本人は離職票を希望しないと言っていない', {}],
  ['jobletter', '本人は離職票を希望しないかもしれない', {}],
  ['jobletter', '離職時５９歳の従業員が離職票を希望していない', { request: 'decline', age: 59 }],
]

test('会社の届出60問と周辺70問。年金の切替・被保険者証・別手続の添付を分離', () => {
  for (const [id, qs] of Object.entries(topics))
    for (const q of qs) {
      assert.deepEqual(observe(q).selected, [id], q)
      const spaced = q.replace(/(雇用保険|社会保険|資格|離職票|健保|転勤|退職)/g, '　$1 ')
      assert.deepEqual(observe(spaced).selected, [id], spaced)
    }
  for (const q of nearby) {
    assert.deepEqual(
      observe(q).selected.filter((id) => employerIds.has(id)),
      [],
      q,
    )
    assert.deepEqual(
      guidesFor(q).filter((g) => 'employer' in g),
      [],
      q,
    )
  }
})
test('49例で、基準日・和暦・年齢を取り違えない。別件、二重否定、予定なら断定しない', () => {
  assert.equal(proposals.length, 49)
  for (const [id, q, v] of proposals) assert.deepEqual(employerFacts(id, q), v, q)
})
test('保険の名前、離職票の目的を聞き返す。質問の選択先をすべて独立に確認', () => {
  for (const q of [
    '資格取得届について',
    '資格喪失届はいつまで？',
    '資格取得届の提出先',
    '離職票について教えて',
  ]) {
    const a = clarify(q)!
    assert.equal(a.subject, 'employer')
    assert.equal(a.options.length, q.includes('離職票') ? 4 : 2)
    for (const o of a.options) {
      const active = observe(o.question).selected.filter((k) => employerIds.has(k)),
        g = guidesFor(o.question).filter((g) => 'employer' in g)
      assert.equal(active.length + g.length, 1, o.question)
      assert.equal(clarify(o.question), undefined)
    }
  }
})
test('退職者本人の保険の質問が同時にあれば残す。失業給付や給与の希望と区別', () => {
  const q = '2026年3月31日退職。雇用保険と社会保険の喪失届はいつまで？'
  assert.deepEqual(observe(q).selected.sort(), ['hireout', 'jobexit'])
  assert.deepEqual(observe('2026年3月31日に退職。社会保険の喪失届と国保の加入期限は？').selected.sort(), [
    'hireout',
    'nhi',
  ])
  assert.deepEqual(observe('従業員の社会保険の資格喪失届の期限と任意継続の申請期限').selected.sort(), [
    'hireout',
    'voluntary',
  ])
  const clause = '年収5000万の税金と、離職時59歳で本人が離職票を希望しない場合に離職証明書は必要？'
  assert.deepEqual(salaryFacts(clause), { gross: 50000000 })
  assert.deepEqual(salaryFacts('希望' + clause), {})
  assert.deepEqual(employerFacts('jobletter', clause), { request: 'decline', age: 59 })
  const salary = '年収5000万の税金と、雇用保険と社会保険の資格取得届の期限'
  assert.equal(
    salaryWarnings(salary).some((t) => t.includes('保険料そのもの')),
    false,
  )
  assert.equal(
    salaryWarnings(salary + '、社会保険料も教えて').some((t) => t.includes('保険料そのもの')),
    true,
  )
})
test('年齢の境界と後からの希望、不要になった入力の消去。直接の矛盾した値は拒否', () => {
  const compare = (age: number) => decide('jobletter', { request: 'decline', age }).values.attach
  assert.deepEqual([58, 59, 60].map(compare), [0, 1, 1])
  const s = start(getRule('jobletter')!, '', { request: 'decline', age: 58 })
  const changed = answer(s, 'request', 'after')
  assert.deepEqual(changed.facts, { request: 'after' })
  assert.deepEqual(progress(changed).decision.values, { provide: 1 })
  assert.deepEqual(progress(answer(s, 'request', 'filed')).decision.values, { provide: 0 })
  assert.equal(decide('jobletter', { request: 'filed', age: 58 }).status, 'invalid')
  const shift = start(getRule('jobshift')!, '', { basis: 'other', eventDay: '2026-04-01' })
  assert.deepEqual(answer(shift, 'basis', 'same').facts, { basis: 'same' })
  assert.equal(decide('jobshift', { basis: 'same', eventDay: '2026-04-01' }).status, 'invalid')
  for (const id of ['jobexit', 'hireout']) {
    const exit = start(getRule(id)!, '', { basis: 'leaving', eventDay: '2026-03-31' })
    assert.deepEqual(answer(exit, 'basis', 'lost').facts, { basis: 'lost' })
    assert.equal(progress(answer(exit, 'basis', 'review')).stage, 'review')
  }
})
test('先月末と月初の候補は重複させない。年を越えてもすべて実在する日付', () => {
  for (const [when, expected] of [
    ['2026-01-01', ['2025-12-31', '2026-01-01', '2025-12-01']],
    ['2024-03-31', ['2024-02-29', '2024-03-01', '2024-03-31']],
  ] as const) {
    const opts = optionsFor(getRule('hireout')!, 'eventDay', {}, when)
    assert.deepEqual(
      opts.map((x) => x.value),
      expected,
    )
    for (const { value } of opts)
      assert.equal(decide('hireout', { basis: 'leaving', eventDay: value }).status, 'calculated')
  }
})
test('暦日と休日による繰越は別々に保存。社会保険の5日目の比較を期限と確定しない', () => {
  const input = { basis: 'leaving', eventDay: '2026-03-31' }
  const d = decide('jobexit', input)
  assert.deepEqual(d.values, {
    lost: '2026-04-01',
    firstDay: '2026-04-02',
    nominal: '2026-04-11',
    deadline: '2026-04-13',
  })
  assert.deepEqual(decide('jobexit', { basis: 'lost', eventDay: '2026-04-01' }).values, d.values)
  assert.ok(d.refs.includes('adminHoliday.2.1'))
  assert.equal(decide('jobexit', { basis: 'leaving', eventDay: '2027-12-18' }).status, 'review')
  const h = decide('hireout', input)
  assert.deepEqual(h.values, { event: '2026-04-01', included: '2026-04-05', excluded: '2026-04-06' })
  assert.ok(!h.refs.includes('adminHoliday.2.1'))
  for (const ref of ['civil.140.1', 'civil.142.1', 'health.194.1', 'employeePension.93.1'])
    assert.ok(h.refs.includes(ref))
  assert.match(h.detail, /未確定/)
})
test('保存した届出の基準日・根拠条文を再照合。条文を改変し指紋を付け直しても不一致', async () => {
  const log = await issue('jobexit', { basis: 'leaving', eventDay: '2026-12-18' }, engineId)
  assert.equal(await replay(log, engineId), 'match')
  const ref = log.record.citations.find((c) => c.key === 'employmentRules.7.1')!
  assert.match(ref.text, /翌日から起算して十日以内/)
  ref.text = ref.text.replace('十日以内', '九日以内')
  assert.equal(await replay(log, engineId), 'modified')
  log.sha256 = await digest(log.record)
  assert.equal(await replay(log, engineId), 'mismatch')
})
