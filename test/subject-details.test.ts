import assert from 'node:assert/strict'
import test from 'node:test'
import {
  checkDetail,
  detailQuestion,
  extendsQuestion,
  missingDetails,
  splitMissingSubject,
} from '../src/consult/missing-details.ts'
import {
  missingSubject,
  subjectJoin,
  suppliedSubject,
  type SubjectKey,
} from '../src/consult/subject-details.ts'
import { readRequests } from '../src/consult/plan/requests.ts'
import { begin } from '../src/consult/plan/index.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { clarify } from '../src/consult/clarify.ts'

const samples: Record<SubjectKey, string[]> = {
  closure: [
    '勤務先が倒産してしまいました。何から手を付けたらいいですか？',
    '突然会社が閉鎖し社長が夜逃げした。何か手立てはありますか。',
    '働いていた店が廃業した。どうしたらいいですか。',
    '会社が破産したらどうすればいいですか？',
  ],
  workEnd: [
    '明日から出社しなくていいと会社に言われた',
    '上司に「明日から来なくていい」と言われました。',
    '職場からもう来るなと言われた。これって解雇ですか',
  ],
  recordScheme: [
    '勤務先が保険に入れてくれません',
    'バイト先が保険の加入手続きをしてくれない',
    '会社が私を保険に加入させてくれません',
  ],
  people: ['人間関係に悩んでいて自分だけが孤立しています', 'みんなに無視されてつらい'],
  premium: [
    '保険料を口座から引き落としたいのですが、できますか？',
    '保険の掛金って地域で変わる？',
    '保険料に減免はありますか',
    '保険代はいつまでに払うの？',
    '年金から保険料を取られています。支払先が知りたいです。',
  ],
  withholding: ['年金から引かれるのは何歳から？', '65歳の次の月から年金天引きですか'],
  taxChange: [
    '昨年から給与年収は同じで税金だけ高くなりました。なぜ？',
    '税額が増えた理由を教えてください',
    '所得は変わらないが税金が上がった',
  ],
  return: [
    '申告がいるのは誰ですか',
    '確定申告の対象になるか相談したい',
    '確定申告をしなきゃいけない人は？',
    '所得税の確定申告の要否を教えて',
  ],
  deduction: ['これは所得控除にできますか？', '所得控除の対象に入れても大丈夫？'],
  course: [
    'いつからネットで講習が受けられますか',
    'オンライン講習の開始日と料金は？',
    '講習を途中でやめたらやり直しですか',
    '講習が終わった後に住所が変わりました。オンラインでまた受ける？',
  ],
  benefit: ['給付金は転居しても受け取れますか', '手当の受給者が別の町に引っ越すと届出は必要？'],
  child: ['別居中の子供も人数に入りますか', '大学生と中学生の子どもがいます。第何子と数えますか'],
  certification: [
    '入院中でも代理で申請は可能ですか',
    '認定の更新は有効期限の何日前から？',
    '認定調査の担当者を変更したい',
  ],
  service: ['事業者を別のところに変更したい', '新しい事業者の情報が知りたい'],
  driverPoints: ['免許の点数について教えて', '違反点数って？', '2点は3ヶ月で消える？'],
  parkingBill: ['駐車違反金はどこで払えばいい？', '駐禁を切られた。点数はどうなる？'],
  notice: ['出頭を断ったら罰金ですか', '弁明書を出したいのですが', '検挙された後どうなるの'],
  liability: ['使用者が責任を負うのはなぜ？', '使用者にも責任があるのですか'],
  claimPlan: [
    '病院で医療費を全額払いました。あとから申請できますか？',
    'コルセットを作って全額支払いました。戻ってきますか？',
    '医師の指示で治療用装具を買いました。療養費の申請先は？',
    '急病で資格確認書を持たずに病院にかかって自費で支払いました。どうすればよいですか？',
  ],
  estateBill: [
    '亡くなった母宛てに納税通知書が来ました',
    '夫の死亡後、納税通知書を受け取った。払わないといけませんか？',
    '父が亡くなったあとに納税通知書が届きました。どうすれば？',
    '亡くなった母の納税通知書を受け取りました',
  ],
  refundNotice: [
    '払いすぎた税金はいつ返ってきますか',
    '還付金の振込日を確認したい',
    '税金を多く納めすぎました',
  ],
  arrears: [
    '払わないままだとどうなるの？',
    '納付期限を過ぎてしまった',
    '督促状が届きました。どうしたら？',
    '催告書が来ました',
  ],
  agreement: ['契約書で確認する場所は？', '引渡しの時に注意する点は何？'],
  borrowing: ['申込みに年齢制限がありますか', '借りられる金額の上限は？', '返済期間を短縮できる？'],
  land: ['塀を立てる前に境界を確認したい', '敷地面積に上限はありますか'],
  reform: ['働き方改革ってどんな制度？', '働き方改革の概要を教えてください'],
}
const guides = (q: string) => guidesFor(q).map((g) => g.id)
function fields(q: string) {
  const r = begin(q)
  const sessions =
    r.kind === 'choose' ? [] : r.kind === 'dialog' ? [r.session] : r.plan.items.map((i) => i.session)
  return Object.fromEntries(sessions.map((s) => [s.rule.id, s.facts]))
}

test('不足している制度・対象を問い、選ばれる前に決めない。候補をすべて補って再入力できる', () => {
  for (const [key, qs] of Object.entries(samples))
    for (const q of qs) {
      const initial = begin(q)
      assert.ok(initial.kind === 'choose', q)
      assert.deepEqual(initial.matches, [], q)
      assert.deepEqual(guides(q), [], q)
      assert.equal(clarify(q), undefined, q)
      const p = missingDetails(q)
      assert.ok(p?.retain, q)
      assert.equal(p.retain.topic, key, q)
      const labels = p.retain.choices.map((c) => c.label)
      assert.ok(labels.length >= 2 && new Set(labels).size === labels.length)
      for (const { detail } of p.retain.choices) {
        assert.equal(checkDetail(p, detail), '', q + ' ' + detail)
        const prepared = detailQuestion(p, detail)
        assert.equal(prepared, detail + subjectJoin + q)
        assert.ok(extendsQuestion(q, prepared))
        assert.equal(missingDetails(prepared), undefined, prepared)
        assert.equal(readRequests(prepared).length, 1, prepared)
        assert.equal(suppliedSubject(prepared)?.key, key)
        assert.equal(suppliedSubject(prepared)?.detail, detail)
      }
    }
})

test('年金天引きから保険の種類は推測しない。補足を受けてから制度と質問の目的を組み合わせる', () => {
  for (const [original, picked, expected, answer] of [
    ['保険料は何で払う？', '国民年金保険料', [], ['pension-payment']],
    ['保険料を口座引落しにしたい', '国民年金保険料', [], ['pension-payment']],
    ['保険料の算定基準が知りたい', '国民年金保険料', [], ['pension-revision']],
    ['保険料は毎年変わりますか', '国民年金保険料', [], ['pension-revision']],
    ['申告が必要な人は？', '公的年金の受給者', ['pensionfile'], []],
    ['申告が必要な人は？', '給与所得者', ['payfile'], []],
    ['確定申告の対象は誰ですか？', '給与と副業の収入がある人', ['payfile'], []],
    ['所得控除の対象になりますか？', '国民年金保険料', [], ['premium-credit']],
    ['働き方改革ってどんなこと？', '時間外労働の上限', ['overtime'], []],
    ['働き方改革ってどんなこと？', '同一労働同一賃金', ['equalpart'], []],
  ] as const) {
    const p = missingDetails(original)
    assert.ok(p?.retain, original)
    const q = detailQuestion(p, picked)
    assert.deepEqual(Object.keys(fields(q)), expected, q)
    assert.deepEqual(guides(q), answer, q)
  }
  const p = missingDetails('年金から保険料が引かれなくなりました。なぜ？')
  assert.equal(p?.retain?.topic, 'premium')
  assert.equal(missingDetails('年金から引かれるのはいつ？')?.retain?.topic, 'withholding')
})

test('金額の計算と滞納、事前の契約確認と解約、講習と転居届の目的を区別', () => {
  for (const [q, detail, unrelated] of [
    ['納付が遅れ、未納のままです。', '所得税', 'income'],
    ['このまま納めないとどうなる？', '個人住民税', 'salary'],
    ['契約書で何を確認すればよい？', '訪問販売', 'cooling'],
    ['弁明書をどこに出しますか？', '自転車の交通違反の青切符', 'blueticket'],
    ['税額が増えた理由は？', '所得税', 'salary'],
    ['引越し後にオンライン講習をもう一度受けますか？', '仕事の安全衛生教育', 'move-online'],
    ['転居後にオンライン講習を受け直しますか？', '運転免許の更新時講習', 'lic-address'],
    ['電子証明書が期限切れです。オンライン講習できますか？', '運転免許の更新時講習', 'renew-expired'],
    ['年金から保険料が天引きなのに納付書が来ました', '国民年金保険料', 'pension-slip'],
    ['病気で入院中です。申請できる？', '傷病手当金の申請', 'sick'],
  ]) {
    const p = missingDetails(q)
    assert.ok(p?.retain, q)
    const s = detailQuestion(p, detail)
    assert.ok(![...Object.keys(fields(s)), ...guides(s)].includes(unrelated), s)
  }
  assert.deepEqual(fields('所得税を滞納中です。どうすれば？'), {})
})

test('既に答えがある・個別の名称・条文・緊急対応に曖昧な聞き返しを重ねない', () => {
  for (const q of [
    '生命保険料は所得控除に使える？',
    '国民年金保険料はいつ納める？',
    '雇用保険料の支払先',
    '国民健康保険料は年金から差し引くのか',
    '育休を取ると保険料を免除される？',
    '運転免許の更新時講習はオンラインにできますか？',
    '自転車で検挙されたら？',
    '会社の使用者の責任は？',
    'マンションの管理費を滞納しています',
    '道路との境界はどうする？',
    '年収5000万の税金と手取りは？',
    '給与所得者は確定申告が必要？',
    '副業の所得があると確定申告は必要？',
    '児童手当の受給者の住所変更',
    '民法第709条の条文を見せて',
    '事故でけが人、出頭する？',
    '家賃を払わないとどうなる？',
    '契約書の確認をしたい、賃貸借です',
    '免許と相続でそれぞれ失効後の再取得の試験免除と配偶者の税額軽減を確認したい',
  ])
    assert.equal(missingSubject(q), undefined, q)
})

test('独立した質問だけを区切って、年収・税目や補足の意味を別件に持ち込まない', () => {
  const pay = '給与年収5000万円のそれぞれの税金は？',
    course = 'オンライン講習の時期は？',
    premium = '保険料の納め方は？'
  for (const rows of [
    [course, pay],
    [pay, course],
    [premium, pay],
    [pay, premium],
    [premium, pay, course],
    [pay, premium, course],
    [course, premium, pay],
    [pay, course, premium],
  ]) {
    const parts = readRequests(rows.join(''))
    assert.deepEqual(
      parts.map((s) => s.question),
      rows,
    )
    for (const { question: q, initial } of parts) {
      assert.deepEqual(fields(q), q === pay ? { salary: { gross: 50000000 } } : {})
      if (q !== pay) assert.equal(initial.kind, 'choose')
    }
  }
  for (const q of [
    '保険料はどう納めますか？その保険料は所得税の控除になる？',
    'オンライン講習を受けたいです。免許の更新は必要？',
    '年収5000万円です。保険料はどうなる？',
    '「保険料はどう払う？」と「住民税は？」をまとめて質問します',
    '保険料の期限は？年収5000万円なら保険料の控除は？',
    '講習はいつ？免許の更新をしたいです',
    '年収5000万円の税金は？その条件で手取りは？',
    '講習は何時から？同じ講習について料金は？',
  ])
    assert.deepEqual(splitMissingSubject(q), [q], q)
})
test('氏名や記号を追加入力させず、補足と原文の合計300字、変更と解除を守る', () => {
  const q = 'どのように保険料を納付すればいいですか？',
    p = missingDetails(q)!
  assert.equal(detailQuestion(p, ' '), '')
  for (const value of ['わかりません', '保険料', '不明です', '？', q]) assert.ok(checkDetail(p, value), value)
  const n = 300 - q.length - subjectJoin.length
  assert.equal(checkDetail(p, 'あ'.repeat(n)), '')
  assert.match(checkDetail(p, 'あ'.repeat(n + 1)), /300/)
  assert.equal(extendsQuestion(q, '違う質問'), false)
  assert.equal(suppliedSubject('別の制度' + subjectJoin + '不明な相談'), undefined)
})

test('給与年収と還付先や故人宛ての通知を質問順に開き、年収を補足欄に持ち込まない', () => {
  const salary = '給与年収5,000万円の税金は？'
  for (const part of ['還付金はいつ？', '亡くなった母の納税通知書が届きました。', '督促状が届きました。']) {
    for (const items of [
      [part, salary],
      [salary, part],
    ]) {
      const xs = readRequests(items.join(''))
      assert.deepEqual(
        xs.map((r) => r.question),
        items,
      )
      for (const r of xs) {
        assert.deepEqual(fields(r.question), r.question === salary ? { salary: { gross: 50000000 } } : {})
        if (r.question === part) assert.ok(missingSubject(part)?.retain)
      }
    }
  }
  for (const q of [
    '所得税の確定申告をしました。還付金はいつ？',
    '年収5000万です。還付金はいつ？',
    '年末調整の還付金はありますか？その金額は年収5000万円だとどうなる？',
  ])
    assert.deepEqual(splitMissingSubject(q), [q])
})
test('納税・証明書の案内と金額の入力を両立させ、別人の質問と分ける', () => {
  const rows: [string, unknown, string[]][] = [
    [
      '年収5000万円の税金と、住民税が払えないときの手続きは？',
      { salary: { gross: 50000000 } },
      ['resident-hardship'],
    ],
    [
      '年収5000万の税金と、住民税の納期限が過ぎたらどうすれば？',
      { salary: { gross: 50000000 } },
      ['resident-late'],
    ],
    [
      '課税所得600万円の所得税は？市・県民税を払えないときの手続きも教えて。',
      { income: { taxable: 6000000 } },
      ['resident-hardship'],
    ],
    [
      '年収5,000万円の手取りと税金の内訳を知りたい。私は所得税が払えない。',
      { salary: { gross: 50000000 } },
      ['national-late'],
    ],
    [
      '勤務先が倒産して給与32万円、退職金50万円が未払い。立替額と住民税を払えないときの手続きは？',
      { fundsum: { wageOwed: 320000, exitOwed: 500000, accounting: 'parts' } },
      ['resident-hardship'],
    ],
    [
      '給与5000万円の税金と、妻の非課税証明書を代理人が取る方法を教えて',
      { salary: {} },
      ['resident-certificate-place'],
    ],
    [
      '年金と給与で住民税が引かれています。会社が倒産して退職金50万円と給与32万円が未払いで、立替払額は？',
      { fundsum: { wageOwed: 320000, exitOwed: 500000, accounting: 'parts' } },
      ['resident-salary', 'resident-pension'],
    ],
    [
      '給与と年金から住民税が天引きになっています。夫が亡くなり、夫宛に固定資産税の納税通知書が来ました',
      {},
      ['resident-salary', 'resident-pension', 'estate-property'],
    ],
    ['夫の給与から住民税を引かれています。私は年金の納付書も届きました', {}, []],
  ]
  for (const [q, inputs, answers] of rows) {
    assert.deepEqual(fields(q), inputs, q)
    assert.deepEqual(guides(q).sort(), answers.sort(), q)
  }
})
test('受取人から税目は推測しない。税目を補足後に該当する手続だけを提示', () => {
  for (const s of samples.estateBill) {
    const p = missingDetails(s)!
    const ids = p.retain!.choices.map((c) => guides(detailQuestion(p, c.detail)))
    assert.deepEqual(ids, [['resident-death'], ['estate-property'], ['estate-auto'], ['estate-light']], s)
  }
})
