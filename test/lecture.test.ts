import test from 'node:test'
import assert from 'node:assert/strict'
import { decide, getRule } from '../src/registry.ts'
import { lectureRules } from '../src/rules/lecture.ts'
import { lectureIds } from '../src/router/lecture.ts'
import { lectureReplies } from '../src/consult/lecture-inputs.ts'
import { acceptsText } from '../src/consult/fields.ts'
import { readReply } from '../src/consult/reply.ts'
import { proposals } from '../src/consult/extract.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { subjectJoin, suppliedSubject } from '../src/consult/subject-details.ts'
import { observe } from '../checks/external/score.ts'

const facts = (id: string, q: string) => proposals(getRule(id)!, q)
const selected = (q: string) => observe(q).selected
const guides = (q: string) => guidesFor(q).map((g) => g.id)

test('免許更新の講習と資格の研修、別の免許、再交付、受講と開庁の時間を区別', () => {
  for (const q of [
    'オンライン講習の手数料と受講時間は？',
    '更新手続は自宅でできますか？',
    '初めてのオンライン研修について、費用と時間が知りたい。',
    '受講期間に間に合わないので途中から再開したい。',
    '高齢者講習の手数料は何円ですか？',
    '教員免許の更新講習で手数料を教えてください',
    ...[
      '旅券',
      '会員証',
      '在留カード',
      '社員証',
      '保険',
      '車検証',
      '契約',
      '定期券',
      '電子証明書',
      'マイナンバーカード',
    ].map((item) => item + 'の更新手数料はいくら？本人確認に免許証は使える？'),
    '運転免許証で本人確認するパスポートの更新の費用は？',
    '船舶免許の更新時講習をネットで受ける条件は？',
    '違反者講習の料金はいくらですか',
    '自転車運転者講習はオンラインで受講できる？',
    '運転免許証を紛失した。再発行の料金は？',
    'マイナンバーカードの更新はいくらかかる？免許証の代用にはなる？',
    '国際運転免許証の更新手数料は？',
    '運転免許の更新受付の時間は何時から？',
    '免許証の更新時講習の開始時間は何時？',
    '免許の更新にかかる時間は合計でどのくらい？',
    '免許証の更新の手数料ではなく、再交付の料金です',
    '東京で運転免許の更新講習はいつから受けられる？',
    '運転免許の更新講習を受けるのに何分前に行けばいいですか？',
    '免許更新のオンライン講習の通信料はいくらですか？',
    '免許更新のオンライン講習の受付は何時間前ですか？',
    '免許取得の学科試験が免除される条件は？',
    '免許の更新時講習の手数料の免除はありますか？',
  ]) {
    assert.deepEqual(
      selected(q).filter((id) => lectureIds.has(id)),
      [],
      q,
    )
  }
})
test('対象を補ったときは元の問いを維持。一般案内と本人の受講条件を区別する', () => {
  for (const [q, id] of [
    ['オンライン講習は夜間でも受けられますか？', 'course-period'],
    ['オンライン講習の時期は？', 'course-period'],
    ['どの画面でオンライン講習の受講結果が見られますか？', 'course-result'],
    ['オンライン講習の途中で中断できる？', 'course-pause'],
    ['署名用電子証明書が切れた場合はオンライン講習を受けられる？', 'course-login'],
    ['他県に引っ越しました。オンライン講習は受け直し？', 'course-move'],
    ['オンライン講習を受けるには何が必要ですか？', 'course-device'],
    ['オンライン講習の手順を教えてください。', 'course-start'],
  ]) {
    const added = '運転免許の更新時講習' + subjectJoin + q
    assert.equal(suppliedSubject(added)?.original, q)
    assert.deepEqual(guides(q), [], q)
    assert.deepEqual(guides(added), [id], added)
    assert.ok(!selected(added).some((id) => ['licaddress', 'renewexpire', 'licagain'].includes(id)), added)
  }
  assert.deepEqual(selected('運転免許の更新時講習' + subjectJoin + 'オンライン講習の受講条件は何ですか？'), [
    'lessonready',
  ])
  assert.deepEqual(
    guides(
      '運転免許証のオンライン講習を受けた後に転居した。免許証の住所変更の届出と講習の受け直しは？',
    ).sort(),
    ['course-move', 'lic-address'],
  )
  assert.deepEqual(guides('マイナ免許証で運転免許の更新はネットで完結しますか'), ['course-window'])
  assert.ok(
    !guides('神奈川県で運転免許のオンライン講習の手数料はいつ支払いますか').includes('course-payment'),
  )
})
test('本人、更新後の持ち方、講習の完了を混同しない。曖昧なときは空欄で聞き直す', () => {
  for (const rule of lectureRules) assert.deepEqual(proposals(rule, rule.name), {}, rule.id)
  for (const q of [
    '青い運転免許証で更新する',
    'ゴールド免許を持っている',
    '初めてマイナ免許証にする',
    '優良運転者講習か一般運転者講習か分からない',
    '一般の人は運転免許更新時に何分かかる？',
    '父は優良運転者講習です。私は何分ですか？',
    '私は優良運転者講習ではなく一般運転者講習',
    '一般運転者講習ですか？',
    '初回更新者講習だったらどうなる？',
  ])
    assert.equal(facts('lessontime', q).group, undefined, q)
  for (const q of [
    '現在はマイナ免許証だけ持っています。',
    '更新後は2枚持ちをやめたい。',
    '今回はマイナ免許証だけか従来の免許証だけか迷っている',
    'いまの2枚持ちから1枚にする',
    '今は従来の免許証だけで更新後は未定',
  ])
    assert.equal(facts('lessonfee', q).holding, undefined, q)
  for (const q of [
    '東京都在住だが北海道で手続',
    '埼玉県で普通の更新',
    '東京から転居予定',
    '東京で経由更新',
    '東京都に住んでいる',
  ])
    assert.equal(facts('lessonfee', q).place, undefined, q)
  assert.deepEqual(
    facts('lessonfee', '東京で免許更新。一般運転者講習で更新後も2枚持ち。会場とオンラインの料金を比較して'),
    { place: 'tokyo', group: 'regular', method: 'compare', holding: 'both' },
  )
  assert.deepEqual(
    facts(
      'lessonready',
      '一般運転者講習。更新期間内で窓口手続前で停止なし。マイナ免許証とマイナポータル連携済み。署名用だけ期限切れ、利用者証明用は有効。',
    ),
    { group: 'regular', timing: 'open', record: 'linked', login: 'signing' },
  )
  assert.deepEqual(facts('lessonready', '署名用が期限切れ。更新期間内です。マイナ免許証だけあります。'), {})
  assert.deepEqual(facts('lessonready', '今回初めて一体化します。'), { record: 'paper' })
  for (const s of [
    '動画を最後まで見た',
    '視聴を終えた後に引っ越した',
    '他人が受けたらどうなる？',
    '中断した場合の手順',
    '受講は本当に完了したか不明',
    '誰かに依頼できますか？',
  ])
    assert.deepEqual(facts('lessonafter', s), {}, s)
  assert.deepEqual(facts('lessonafter', '本人の受講完了を確認済み。その後別の県へ転居しました。'), {
    progress: 'complete',
    moved: 'yes',
  })
  assert.deepEqual(facts('lessonskip', '180日前に研修を修了しました。'), {})
})
test('講習の短い返答から1つの値を読む。番号や曖昧な状況は推定しない', () => {
  for (const rule of lectureRules)
    for (const [key, field] of Object.entries(rule.fields)) {
      const name = rule.id + '.' + key
      assert.ok(field.type === 'choice' && acceptsText(field, key, rule), name)
      const answers = lectureReplies[name]
      assert.deepEqual(Object.keys(answers).sort(), Object.keys(field.choices).sort(), name)
      for (const [value, labels] of Object.entries(answers))
        for (const s of labels)
          assert.deepEqual(readReply(rule, key, {}, s), { kind: 'answer', value }, name + ' ' + s)
      for (const s of ['1234', '優良か一般', '大丈夫だと思う', 'まだはっきりしない'])
        assert.equal(readReply(rule, key, {}, s).kind, 'error', name + ' ' + s)
    }
})
test('非表示の誤入力を拒み、東京都以外なら残った条件が妥当でも金額は空欄', () => {
  assert.equal(
    decide('lessonready', { group: 'first', timing: 'open', record: 'linked', login: 'invalid' }).status,
    'invalid',
  )
  assert.equal(
    decide('lessonskip', { prior: 'senior', seniorTerm: 'within', applicantTerm: '180' }).status,
    'invalid',
  )
  assert.equal(decide('lessonskip', { prior: 'senior', applicantTerm: 'within' }).status, 'missing')
  for (const place of ['other', 'unclear'])
    for (const group of ['good', 'regular', 'violation', 'first'])
      for (const method of ['compare', 'venue', 'online'])
        for (const holding of ['both', 'my', 'paper', 'only']) {
          const d = decide('lessonfee', { place, group, method, holding })
          assert.equal(d.status, 'review')
          assert.deepEqual(d.values, {})
        }
})
test('警視庁の2例、対象外の受講方法、地域と受講方法による打ち切り', () => {
  assert.deepEqual(
    decide('lessonfee', { place: 'tokyo', group: 'good', method: 'online', holding: 'my' }).values,
    { lectureFee: 200, renewalFee: 2100, total: 2300 },
  )
  assert.deepEqual(
    decide('lessonfee', { place: 'tokyo', group: 'regular', method: 'venue', holding: 'both' }).values,
    { lectureFee: 800, renewalFee: 2950, total: 3750 },
  )
  assert.deepEqual(
    decide('lessonfee', { place: 'tokyo', group: 'violation', method: 'compare', holding: 'both' }).values,
    { lectureFee: 1400, renewalFee: 2950, total: 4350 },
  )
  assert.equal(decide('lessonfee', { place: 'tokyo', group: 'first', method: 'online' }).status, 'review')
  assert.equal(decide('lessonready', { group: 'senior' }).status, 'unmet')
  assert.equal(decide('lessonready', { group: 'regular', timing: 'stop' }).status, 'unmet')
  assert.equal(decide('lessonready', { group: 'first', login: 'valid' }).status, 'unmet')
})
