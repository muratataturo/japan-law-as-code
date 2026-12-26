import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { observe } from '../checks/external/score.ts'
import { clarify } from '../src/consult/clarify.ts'
import { jobQuestion, jobRequest, splitBenefitQuestion } from '../src/router/job-benefits.ts'
import { guidesFor, resolveRef } from '../src/consult/guides.ts'
import { jobAdvice } from '../src/consult/job-guides.ts'
import { jobTiming } from '../src/consult/job-timing.ts'
import { readRequests } from '../src/consult/plan/requests.ts'
import { guideRecord, verifyGuide } from '../src/guide-record.ts'
import { verifyArticle } from '../src/article-record.ts'
import { parseVolume, volumePath, type VolumeEntry } from '../src/law-volume.ts'
import { cite } from '../src/source.ts'

function check(text: string, expected: string) {
  const ids = observe(text).selected.map((x) => '@' + x)
  assert.deepEqual([...ids, ...guidesFor(text).map((g) => g.id)].sort(), expected.split('+').sort(), text)
}
const exact: [string, string][] = [
  ['失業保険の申請先と必要書類', 'apply-job+apply-papers'],
  ['基本手当の手続きに必要なものは？', 'apply-papers'],
  [
    '離職票が届いた。ハローワークで失業保険を申請したい。待期は何日で所定給付日数も教えて',
    '@jobwait+@jobdays+apply-job',
  ],
  ['雇用保険の基本手当の受給期間は？何日分もらえる？', '@jobdays+job-window'],
  ['失業給付の期限は退職からいつまで？', 'job-window'],
  ['ハローワークで基本手当の手続き後に入院。20日働けません。傷病手当は？', 'job-sick'],
  ['健康保険の傷病手当金を申請したい', '@sick'],
  [
    '基本手当の求職申込み後に病気で30日働けません。雇用保険の傷病手当と受給期間の延長は両方使えますか？',
    'job-prolong+job-sick',
  ],
  ['自己都合で退職。雇用保険の給付制限はいつまで？教育訓練で短くなる？', 'job-await+job-training'],
  ['年収5000万の税金と離職票が届いた後の手続きは？', '@salary+apply-job'],
  ['ハローワークの認定日の時刻に間に合いません', 'job-time'],
  ['ハローワークの認定日に行けなかった', 'job-missed'],
  ['失業認定日から振り込まれるまで何日？', 'job-deposit'],
  ['ハローワークの求職活動は何回必要？求人サイトを見るだけでも実績？', 'job-find'],
  ['特定受給資格者と特定理由離職者はどう違う？', 'job-cause'],
  ['雇用保険の基本手当と年金は一緒にもらえる？', 'job-pension'],
  ['失業手当をもらいながらアルバイトできる？', 'job-short-work'],
  ['失業給付をもらったら確定申告は必要？', 'job-tax'],
  ['基本手当を受けたいが離職票が届かない', 'notice-arrival'],
  ['就業促進定着手当はいつ申請する？', 'job-stay'],
  ['事業開始前から副業してた。離職後は本業になった。基本手当の特例は使える？', 'job-open'],
  ['年収5000万の税金と失業手当の受給中にしたバイトの申告は？', '@salary+job-short-work'],
  ['年収5000万の税金と失業給付の受給期間の特例の要件と必要書類は？', '@salary+job-open+job-open-file'],
  ['基本手当をもらいながらバイトしたら申告は？年収5000万の税金と併せて', '@salary+job-short-work'],
  [
    '失業認定日までにバイトしました。失業手当の申告と、会社員の給与5000万、確定申告も必要？',
    '@payfile+job-tax+job-short-work',
  ],
  ['失業給付を受けています。アルバイトした日は申告？', 'job-short-work'],
  ['バイト中の失業給付の認定申告と所得税の確定申告の手続は？', '@payfile+job-tax+job-short-work'],
  ['離職票が届いたら何を持ってどこに行く？', 'apply-job+apply-papers'],
  ['仕事を退職し失業給付を受け取りました。確定申告は必要？', 'job-tax'],
  [
    '失業給付の受給要件と手続きと書類、待期と給付制限と所定給付日数',
    '@jobqual+@jobwait+@jobdays+apply-job+apply-papers+job-await',
  ],
  ['失業給付の認定日を忘れた。今日手続きすれば間に合う？', 'job-missed'],
  ['失業保険の受給中に入院し働けない。傷病手当金もらえる？', 'job-health'],
  ['失業手当と傷病手当金の併給は可能？', 'job-health'],
  ['失業給付の申請期限を過ぎました。もう受け取れませんか？', 'apply-job+job-window'],
  ['再就職手当と就業促進定着手当の申請期限は？', 'job-bonus-file+job-stay'],
  ['再就職手当の要件と申請書類を知りたい', 'job-bonus+job-bonus-file'],
  ['給付制限の長さ', 'job-await'],
  ['基本手当を申請するにはどうすればいい？', 'apply-job'],
  ['離職後の雇用保険の申請はどこですか？', 'apply-job'],
  ['再就職手当と就業促進定着手当の両方の要件は？', 'job-bonus+job-stay'],
  ['健康保険の傷病手当金と雇用保険の傷病手当の違いは？', 'job-health'],
]
test('雇用保険。公的案内と数値判定を分け、必要な論点の漏れと余計な追加の両方を検出', () => {
  for (const [text, ids] of exact) check(text, ids)
})
test('受給期間・認定日時・給付時期。各選択肢に沿った案内、または日数の判定だけを開く', () => {
  for (const [q, expected] of [
    [
      '受給期間の延長を申し込みたい',
      ['job-prolong+job-files', 'job-rest', 'job-open+job-open-file', 'job-window'],
    ],
    [
      '雇用保険の受給期間延長の申請期限は？',
      ['job-prolong+job-files', 'job-rest', 'job-open+job-open-file', 'job-window'],
    ],
    ['受給期間の特例って何？', ['job-prolong+job-files', 'job-rest', 'job-open+job-open-file', 'job-window']],
    ['認定日に間に合いません', ['job-time', 'job-move-day', 'job-missed']],
    ['失業給付はいつから？', ['@jobwait', 'job-await', 'job-deposit', 'job-window']],
    ['雇用保険の給付はいつから受け取れる？', ['@jobwait', 'job-await', 'job-deposit', 'job-window']],
  ] as const) {
    const phase = clarify(q)
    assert.equal(phase?.subject, 'staff', q)
    assert.equal(phase?.options.length, expected.length, q)
    assert.deepEqual(guidesFor(q), [], q)
    assert.deepEqual(observe(q).selected, [], q)
    for (const [i, o] of phase!.options.entries()) {
      assert.doesNotMatch(o.label + o.hint, /\[|\]|\|/)
      check(o.question, expected[i])
    }
  }
})
test('児童・介護・健康保険や会社側の申請、否定・引用で雇用保険の案内を始めない', () => {
  for (const q of [
    '求職の申し込みをして求人情報をみる方法は？',
    '受給期間の延長を英語で翻訳',
    '育児休業給付金の受給期間延長の申請はいつまで？',
    '介護保険の認定日に時間通り行けない',
    '障害認定日の時間をずらしたい',
    '裁判所の認定日に行けない',
    '健康保険の傷病手当金の申請方法',
    '会社に退職証明書を請求したが届かない',
    '離職票が届きません。どうすれば？',
    '失業給付の話ではなく退職金の確定申告は？',
    '雇用保険の申請をするつもりはありません',
    '離職票の再発行に必要な書類は？',
    '架空の小説で失業手当を受給中にバイトする',
    '雇用保険の育児休業給付金の申請について',
    '給与の振り込みを再就職先の会社に依頼する場合は？',
    '子どもの手当の受給期間を延長したい',
    '生活保護の受給期間の延長を希望します',
    '医療費控除の申請期間は？',
    '失業給付を受けながら任意継続の保険料を納める場合、期限は？',
    '定年後の継続雇用。勤務時間の制限は？',
    '失業保険でなく海外の退職金の確定申告は？',
    '会社で雇用保険を担当しています。事業を開始したら何を提出する？',
    '雇用保険料の年末調整の申告について',
    '失業認定日の話をしていません。昨日は就職面接でした',
    '児童手当の受給期間延長に必要なものは？',
    '雇用保険の基本手当の申請をするつもりはありません',
    '自己都合退職の給付制限が嫌です。給付制限を英訳してください',
  ]) {
    const text = q.normalize('NFKC')
    assert.deepEqual([...jobRequest(text).guides], [], q)
    assert.equal(jobQuestion(text), undefined, q)
    assert.ok(!guidesFor(q).some((g) => 'job' in g), q)
  }
})
test('計算できる相談に不足した理由が埋もれない。年収や離職理由を別の制度に流用しない', () => {
  for (const [q, first, second] of [
    ['年収5000万の税金と失業保険の受給期間延長の申請期限は？', '@salary', '?'],
    ['基本手当の受給期間の延長について教えて。年収５０００万円の税金を試算したい', '?', '@salary'],
    ['失業保険の受給期間延長の期限と医療費控除の試算をお願いします', '?', '@medcost'],
    ['雇用保険の受給期間延長と所定給付日数も教えて', '?', '@jobdays'],
    ['基本手当の所定給付日数と受給期間延長の条件', '@jobdays', '?'],
    ['年収5000万の税金と認定日の時間に行けない', '@salary', '?'],
  ]) {
    const parts = readRequests(q)
    assert.equal(parts.length, 2, q)
    for (const [i, { question, initial }] of parts.entries()) {
      const want = [first, second][i]
      if (want === '?') {
        assert.equal(initial.kind, 'choose', q)
        assert.ok(clarify(question))
        assert.doesNotMatch(question, /年収|税金|所定給付日数|医療費控除/)
      } else check(question, want)
    }
  }
  for (const q of [
    '失業給付の申請期限と必要書類',
    '基本手当の受給期間延長が税額に影響しますか？',
    '認定日を忘れたら所得税の申告はどうなる？',
    '「受給期間延長と年収5000万の税金」を英訳',
    '年収5000万の税金と病気で働けない場合の基本手当の受給期間延長を教えて',
  ])
    assert.equal(splitBenefitQuestion(q), undefined, q)
})
const read = async (v: VolumeEntry) => parseVolume(readFileSync(volumePath(v), 'utf8'))
test('案内に表示した期限・起点と但し書きを保存し、説明・出典・日付の改変を検出', async () => {
  let count = 0
  assert.equal(Object.keys(jobAdvice).length, 31)
  for (const [id, g] of Object.entries(jobAdvice)) {
    const timing = jobTiming(id)
    const record = await guideRecord(id, read)
    assert.equal(record.guidance.answer, g.steps.map((x) => x.join('　')).join('\n'))
    assert.equal(record.guidance.limit, g.limit)
    assert.deepEqual(record.guidance.timing, timing)
    assert.equal(record.references.length, g.refs.length)
    assert.ok(record.sources.length && record.references.length)
    assert.ok(await verifyGuide(record, read))
    if (timing) {
      count++
      const bad = structuredClone(record)
      bad.guidance.timing![2] = '離職日から'
      assert.equal(await verifyGuide(bad, read), false)
      delete bad.guidance.timing
      assert.equal(await verifyGuide(bad, read), false)
    }
  }
  assert.equal(count, 10)
})
test('年金の制定附則を本則の同じ条番号として扱わない。出典とハッシュは選択した項に固定', async () => {
  const record = await guideRecord('job-pension', read)
  const refs = record.references.filter((r) => r.format === 'jp-law-supplement/v1')
  assert.equal(refs.length, 3)
  const none = async () => {
    throw Error('外部参照は禁止')
  }
  for (const ref of refs) {
    const key = ['employeePension', ref.requestedArticle, ref.requestedParagraph].join('.')
    const c = cite(key)
    assert.equal(resolveRef(key).href, '#laws/article/' + key)
    assert.equal(resolveRef(key).title, c.law + ' ' + c.location)
    assert.equal(ref.sha256, c.sha256)
    assert.equal(ref.paragraphs[0].text, c.text)
    assert.ok(await verifyArticle(ref, none))
    for (const patch of [
      { id: 'missing' },
      { requestedArticle: '7_4' },
      { requestedArticle: 'root_7_5' },
      { requestedParagraph: 0 },
      { sha256: '0'.repeat(64) },
      { revision: '0' },
      { label: '第7条の4' },
      { extra: 0 },
    ])
      assert.equal(await verifyArticle({ ...ref, ...patch }, none), false)
  }
  const changed = structuredClone(record)
  changed.references[1].paragraphs[0].text = ''
  assert.equal(await verifyGuide(changed, read), false)
})
