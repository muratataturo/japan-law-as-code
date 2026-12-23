import { test } from 'node:test'
import assert from 'node:assert/strict'
import { guidesFor } from '../src/consult/guides.ts'
import { begin } from '../src/consult/plan/index.ts'
import { readRequests } from '../src/consult/plan/requests.ts'
import { detailQuestion, missingDetails } from '../src/consult/missing-details.ts'
import { speakerDecision } from '../src/consult/plan/work-situations.ts'

function ask(q: string) {
  const a = begin(q)
  const sessions =
    a.kind === 'plan' ? a.plan.items.map((t) => t.session) : a.kind === 'dialog' ? [a.session] : []
  return {
    rules: sessions.map((s) => s.rule.id),
    facts: Object.fromEntries(sessions.map((s) => [s.rule.id, s.facts])),
    guides: guidesFor(q).map((g) => g.view ?? g.id),
  }
}
const decisions = [
  ['解雇の通知', ['notice'], ['dismissal-validity']],
  ['休業・自宅待機', ['suspension'], []],
  ['派遣先の仕事終了', [], ['temp-stop']],
  ['退職の勧め', [], ['work-resign']],
  ['まだ分からない', [], ['work-instruction']],
  ['職場以外', [], []],
] as const

test('出勤停止を意味するとは限らない言葉は、まず発言者と説明を聞く。補足が引用や疑問の語より優先する', () => {
  const questions = [
    '明日から来なくていいと言われた。',
    '「明日から来なくていい」と店長に言われた。',
    '明日から出社不要ですと課長から。これってクビ？',
    '職場からもう来るなと言われた。これって解雇ですか',
    '勤務先から雇用終了なのか自宅待機なのか不明で、明日から来なくていいと言われた。',
    '来週のシフトはもう入らなくていいと店長が言っています',
    '病院で働いています。師長に明日から出勤しなくていいと言われた',
  ]
  for (const original of questions) {
    const start = begin(original)
    assert.equal(start.kind, 'choose', original)
    assert.deepEqual(ask(original), { rules: [], facts: {}, guides: [] }, original)
    const prompt = missingDetails(original)
    assert.ok(prompt?.retain, original)
    assert.equal(prompt.retain.topic, 'workEnd')
    assert.deepEqual(
      prompt.retain.choices.map((c) => c.label),
      decisions.map(([key]) => key),
    )
    for (const [label, rules, guides] of decisions) {
      const choice = prompt.retain.choices.find((c) => c.label === label)!
      const q = detailQuestion(prompt, choice.detail)
      const got = ask(q)
      assert.equal(readRequests(q).length, 1, q)
      assert.equal(missingDetails(q), undefined, q)
      assert.deepEqual(got.rules, rules, q)
      assert.deepEqual(
        got.guides.filter((g) => g !== 'dismissal-days'),
        guides,
        q,
      )
      if (got.guides.includes('dismissal-days')) assert.equal(label, '解雇の通知', q)
      for (const facts of Object.values(got.facts)) assert.deepEqual(facts, {}, q)
    }
  }
})

test('同じ出勤の指示でも、相手、期間、理由と証拠を区別する。日付や会社の帰責性は推測しない', () => {
  for (const [s, rules, guides] of [
    ['派遣先からプロジェクトが終わったから明日から来ないでと告げられた', [], ['temp-stop']],
    ['派遣先が契約を途中で打ち切ると雇用も終わりますか', [], ['temp-stop']],
    ['派遣先から契約を予定より早く解除と言われた', [], ['temp-stop']],
    ['派遣先に契約を中途で解除された', [], ['temp-stop']],
    ['派遣先の仕事が終わったら派遣元との関係は', [], ['temp-stop']],
    ['派遣先で派遣契約が途中で終了しました', [], ['temp-stop']],
    ['派遣先で契約が明日終了する', [], ['temp-stop']],
    ['解雇ではないと書面でもらい、しばらく出社しなくていいとのこと', ['suspension'], []],
    ['社長からしばらく自宅待機を命じられた。', ['suspension'], []],
    ['勤務先から売上減でもう来なくていいと言われた', ['notice'], ['economic-dismissal']],
    ['部長に能力不足を理由に明日から来なくていいと告げられました', ['notice'], ['dismissal-validity']],
    [
      '派遣会社の担当から解雇と言われた。派遣先からも明日から来るなと言われた',
      ['notice'],
      ['dismissal-validity', 'dismissal-days'],
    ],
  ] as const) {
    const got = ask(s)
    assert.deepEqual(got.rules, rules, s)
    assert.deepEqual(got.guides, guides, s)
    for (const facts of Object.values(got.facts)) assert.deepEqual(facts, {}, s)
  }
  for (const speaker of ['会社', '職場の上司', '勤務先', '店長', '部長'])
    for (const words of ['もう来なくていい', '明日から出勤しなくていい', '来週から出社不要', 'もう来るな']) {
      const q = speaker + 'から「' + words + '」と言われました'
      assert.equal(speakerDecision(q), 'clarify', q)
      assert.equal(speakerDecision(q + '。理由は人員削減です'), 'economic', q)
      assert.equal(speakerDecision(q + '。一時的な自宅待機です'), 'suspend', q)
      assert.equal(speakerDecision(q + '。能力不足が理由だそうです'), 'ending', q)
      assert.equal(speakerDecision(q.replace(speaker, '派遣先')), 'agency', q)
    }
})
test('不明な人間関係は職場と決めない。職場での発言、退職勧奨との併存を個別に案内する', () => {
  const q = '周囲から無視されて、自分だけ孤立しています。'
  const p = missingDetails(q)
  assert.equal(p?.retain?.topic, 'people')
  for (const c of p!.retain!.choices) {
    const x = ask(detailQuestion(p!, c.detail))
    assert.deepEqual(x.guides, c.label === '勤務先' ? ['work-incident'] : [])
  }
  const dual = ask('上司に職場でセクハラを受け、辞表を書くよう強要されました')
  assert.deepEqual(dual.guides, ['work-incident', 'work-resign'])
  assert.deepEqual(dual.rules, [])
  const urge = ask('妊娠を上司に報告したら会社が退職を迫っています。')
  assert.ok(urge.guides.includes('work-resign'))
  assert.deepEqual(urge.rules, [])
})

test('職場の指示と別の年収・道路の相談は順序を変えても切り替えられる。理由や当該手当は分けない', () => {
  const incident = '店長に「明日から来なくていい」と言われた。'
  const tax = '給与年収5000万のそれぞれの税金は？'
  const licence = '運転免許の更新手数料は？'
  for (const q of [incident + tax, tax + incident, incident + licence, licence + incident]) {
    const rows = readRequests(q)
    assert.deepEqual(
      rows.map((r) => r.question),
      q.startsWith(incident)
        ? [incident, q.slice(incident.length)]
        : [q.slice(0, -incident.length), incident],
      q,
    )
    const x = rows.find((r) => r.question === incident)!
    assert.equal(x.initial.kind, 'choose')
    assert.equal(missingDetails(x.question)?.retain?.topic, 'workEnd')
    const y = rows.find((r) => r !== x)!
    assert.deepEqual(
      ask(y.question).facts,
      y.question === tax ? { salary: { gross: 50000000 } } : { lessonfee: {} },
    )
  }
  for (const suffix of [
    '会社都合の休業手当は？',
    'この場合の年収はどうなる？',
    '解雇予告手当はいくら？',
    '仕事がないそうです。',
  ])
    assert.equal(readRequests(incident + suffix).length, 1, suffix)
})

test('退職金の支給規程だけを案内し、受領済みの最終賃金を請求する話にしない', () => {
  const r = ask('退職金を払ってくれない。最後の給料はもらいました。')
  assert.deepEqual(r.rules, [])
  assert.deepEqual(r.guides, ['retire-terms'])
})

test('同じ名詞を含んでも、会議の中止、本人からの質問、所得の申告などを別の相談と取り違えない', () => {
  for (const q of [
    '上司が「明日から来なくていい」と言ったわけではない。',
    '上司に出勤不要とは言われていません。',
    '先生に明日から来なくていいと言われた',
    '明日から出社しなくていいようにテレワークへ切り替えた。',
    '職場から明日だけは出社しなくていいと許可をもらった',
    '上司に明日は来なくていいか自分から聞いた',
    '取引先から明日から来なくていいと言われた',
    '病院で先生にもう来なくていいと言われました',
    '店長から「休みなら明日出社しなくていいよ」と言われた',
    '職場のいじめ対策の研修資料',
    '入学前、内定取消しはできますか',
    '合格した小学校の入学の内定を取消し',
    '副業の確定申告の時に固定残業代を含める？',
    '無断欠勤で減給されたことはありません。',
    '退職金から会社の債権を相殺。給料は支払われました。',
    '会社から勤務時間中に1時間電話をするよう指示。',
    '求職中。週休2日と週休1日の求人を比較',
    '賃金と手当が正社員とパートで異なる理由を説明してほしい',
    '有期契約を更新するか自分はまだ決めていない。',
    '派遣会社から就業後も雇用が続くと言われた',
    '派遣先のチーム会議が中止になりました。',
    '派遣先から研修の終了日を聞きました。',
    '派遣先で仕事を続けている。年末調整の受付終了日を教えて',
    '会社の派遣先から定例ミーティングの中止連絡。',
    '店長に残業代を請求したい',
    '管理職の上司の命令で長時間残業',
    '上司に退職を迫られた人の研修用の例が知りたい',
    'パワハラ相談窓口の設置義務はいつから？',
    '海外の会社が私を解雇してきた。',
    'バイトの面接で時給やシフトを聞いた。',
    '契約社員から更新拒否の連絡を受けた。',
    '中学校の職場体験の相談で、来なくていいと言われた',
    '外回りで出先の深夜のタクシー料金の割増が知りたい',
    '定時に帰っていいと言われた',
  ]) {
    const r = ask(q)
    assert.deepEqual(r.rules, [], q)
    assert.deepEqual(r.guides, [], q)
    assert.notEqual(missingDetails(q)?.retain?.topic, 'workEnd', q)
  }
  for (const q of [
    '派遣先が契約を途中で打ち切らないと連絡した。',
    '派遣先で業務が終了したわけではありません',
    '派遣先で今日の仕事が終わりました。給料日はいつ？',
  ])
    assert.ok(!ask(q).guides.includes('temp-stop'), q)
  for (const topic of ['チーム会議', '歓送迎会', '予約', '見学', '説明会', '研修', '食事会', '住民税の受付'])
    for (const ending of ['終了', '中止', 'キャンセル']) {
      const q = '派遣先から' + topic + 'が' + ending + 'と連絡を受けました'
      assert.ok(!ask(q).guides.includes('temp-stop'), q)
    }
  assert.deepEqual(ask('4月5日の年休を取得したい。取得の義務は？').rules, ['leave'])
  assert.deepEqual(ask('労働組合のストライキ投票の条件は？').rules, ['strikevote'])
  assert.deepEqual(ask('ストライキを決める労働組合の投票と選挙権は何歳から？').rules, [
    'strikevote',
    'election',
  ])
})

test('暴言などの被害と退職の強要は両方を説明し、明示された否定も読む', () => {
  for (const q of [
    '上司から暴言を受け、退職届を書くよう迫られた',
    '同僚から暴言を浴び、上司には退職を迫られた',
    '上司から嫌がらせを受け続けています。退職届を出すよう迫られた',
  ])
    assert.deepEqual(ask(q).guides, ['work-incident', 'work-resign'], q)
  for (const q of [
    '職場で暴言を受けたわけではないが、退職届を書くよう迫られた',
    '会社の人から暴言を受けていません。退職届を書くよう迫られた',
  ])
    assert.deepEqual(ask(q).guides, ['work-resign'], q)
})

test('職場の分類と数値は別に確認する。肩書、雇用終了、勤務時間帯、年齢は別の欄へ移さない', () => {
  for (const [q, answers] of [
    ['課長になったら残業代はなくなる？', ['manager-hours']],
    ['訪問営業では残業手当はつかない？', ['field-hours']],
    ['面接で説明された勤務地と求人票の勤務地が違います', ['job-terms']],
    ['無期雇用で退職を申し出たのに会社が受理しない', ['own-resignation']],
    ['派遣労働者の同一労働同一賃金について知りたい', ['temp-equality']],
    ['有期のパート契約を何回も更新したのにもう更新しないと言われた', ['renewal-notice', 'work-renewal']],
  ] as const) {
    const r = ask(q)
    assert.deepEqual(r.guides, answers, q)
    assert.deepEqual(r.rules, [], q)
  }
  assert.deepEqual(ask('58歳を定年にする就業規則は法律上いい？').facts, { retirement: { retirementAge: 58 } })
  assert.deepEqual(ask('パートの年休は何日？年5日の取得義務もある？').facts, { leave: {}, designation: {} })
  assert.deepEqual(
    ask('給与年収5000万円のそれぞれの税金は？給料には固定残業代も入っています。深夜割増は何%？').facts,
    { salary: { gross: 50000000 }, premium: { night: 'yes' } },
  )
})
