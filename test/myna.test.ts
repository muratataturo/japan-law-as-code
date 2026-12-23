import test from 'node:test'
import assert from 'node:assert/strict'
import { decide, getRule } from '../src/registry.ts'
import { proposals } from '../src/consult/extract.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { observe } from '../checks/external/score.ts'

const selected = (q: string) => observe(q).selected
const advice = (q: string) => guidesFor(q).map((x) => x.view ?? x.id)
const facts = (id: string, q: string) => proposals(getRule(id)!, q)

test('免許と別の書類、手続の否定、他のワンストップを区別する', () => {
  for (const q of [
    'マイナンバーカードをなくしました。運転免許証は手元にあります',
    '外国の運転免許証をなくしてマイナンバーカードで本人確認したい。',
    '従来の免許証は手元にあります。マイナンバーカードを紛失。再交付はどこ？',
    '免許証で本人確認して銀行の住所変更ワンストップサービスは使える？',
    'マイナ保険証にしたら住所変更がワンストップで済む？',
    '教員免許状の経由申請に必要なものは？',
    '免許証は本人確認で使うだけです。パスポートを県外で更新できますか',
    '運転免許証の再交付申請書を紛失した場合はどうする？',
    'マイナ免許証を落としませんでした。今すぐ運転したい。',
    '免許のことは聞いていません。銀行の本人確認の期限はいつですか。',
    'マイナ免許証は持っていません。保険証を紛失しました。再発行が必要ですか？',
    'マイナ免許証はなくしていないのに紛失扱いになった。どうしたらよいでしょうか？',
    'マイナンバーカードの暗証番号を忘れた。身分証として免許証を使える？',
    '国際免許証の経由申請と有効期間は？',
    'マイナ免許証ではなく保険証の読み取りアプリの料金は？',
  ]) {
    assert.deepEqual(selected(q), [], q)
    assert.deepEqual(advice(q), [], q)
  }
  assert.deepEqual(selected('ふるさと納税のワンストップ特例は住所変更届が必要ですか？'), ['onestop'])
  assert.deepEqual(advice('引越しワンストップサービスをオンラインで始めるには何が必要？'), ['move-online'])
})
test('経由申請の変更方向は明示されたときだけ提案し、組合せが未定なら保留にする', () => {
  for (const [detail, operation, possible] of [
    ['2枚からマイナ免許証だけにできますか', 'retainMy', 1],
    ['2枚から従来の免許証だけにできますか', 'retainPaper', 0],
    ['1枚から2枚持ちにしたい', 'addCard', 0],
    ['紛失後に再交付されたマイナンバーカードに免許情報を記録したい', 'relink', 0],
  ] as const) {
    for (const form of ['免許', '運転免許証', '普通免許'])
      for (const ending of ['。', '？', '。教えてください。']) {
        const q = form + 'の経由申請で' + detail + ending
        assert.deepEqual(selected(q), ['renewaway'], q)
        assert.deepEqual(facts('renewaway', q), { operation }, q)
      }
    for (const notice of ['ordinary', 'excellent', 'other', 'unclear', 'missing'])
      for (const limit of ['none', 'physical', 'reinstated', 'unclear']) {
        const decision = decide('renewaway', { notice, limit, operation })
        const expected =
          notice === 'other'
            ? 'unmet'
            : notice === 'missing' || notice === 'unclear'
              ? 'review'
              : limit === 'physical'
                ? 'unmet'
                : limit !== 'none'
                  ? 'review'
                  : possible
                    ? 'met'
                    : 'unmet'
        assert.equal(decision.status, expected, [operation, notice, limit].join('/'))
      }
  }
  for (const q of [
    '免許の経由申請で2枚からマイナ免許証だけにするか、従来の免許証だけにするか決めていない',
    '免許証の経由申請で片方だけにするか迷っています',
    '免許の経由申請で2枚から従来の免許証だけにする予定はない',
  ])
    assert.deepEqual(facts('renewaway', q), {}, q)
  assert.equal(
    decide('renewaway', { operation: 'alter', notice: 'ordinary', limit: 'none' }).status,
    'review',
  )
})
test('住所と氏名の提供項目を分離し、同意の撤回や記憶違いでは入力を確定しない', () => {
  for (const [q, change] of [
    ['免許の住所変更ワンストップで住所だけに同意。改姓しても手続は必要ですか？', 'name'],
    ['マイナ免許証の住所変更ワンストップで氏名だけに同意。転居しました、警察に届ける必要は？', 'address'],
  ]) {
    assert.deepEqual(selected(q), ['licaddress'])
    assert.deepEqual(advice(q), ['myna-revise'])
    assert.deepEqual(facts('licaddress', q), { change, link: 'none' })
    assert.equal(decide('licaddress', { form: 'my', change, link: 'none' }).status, 'met')
  }
  for (const q of [
    '住所変更ワンストップサービスで住所だけに同意したか記憶がない。改姓したので届け出が必要か知りたい。',
    'マイナ免許証の住所変更ワンストップで住所だけに同意した後、氏名も同意済み。改姓したら警察に届ける必要はある？',
  ]) {
    assert.deepEqual(selected(q), ['licaddress'])
    assert.deepEqual(facts('licaddress', q), {}, q)
    assert.ok(!advice(q).includes('myna-revise'))
  }
})
test('暗証、連携解除、画像の利用先、免許を残す変更と運転前の紛失', () => {
  for (const [q, view] of [
    ['マイナ免許証を読み取りアプリで読み込むときの暗証番号のリセットはどこでできますか', 'myna-pin'],
    ['マイナ免許証の読み取りアプリはオフラインでも使える？', 'myna-function'],
    ['マイナ免許証読み取りアプリの画面を印刷して本人確認に使えますか？', 'myna-copy'],
    ['マイナ免許証読み取りアプリの通知は何か月前ですか', 'myna-function'],
    ['免許の住所変更ワンストップの利用開始はどこの窓口？', 'myna-setup'],
    ['マイナ免許証と住所変更ワンストップ。利用を取り消す方法は？', 'myna-consent'],
    ['免許情報をマイナポータルと連携するのは義務ですか？', 'myna-portal'],
    ['旅行中にマイナ免許証を紛失し、見つからなかった場合に再取得は？', 'lic-mylost'],
    ['運転免許証とマイナ免許証の2枚持ちから1枚に減らせますか', 'myna-switch'],
  ]) {
    assert.deepEqual(advice(q), [view], q)
    assert.deepEqual(selected(q), [], q)
  }
  const missed = 'マイナ免許証を紛失、今日車を運転できる？'
  assert.deepEqual(selected(missed), ['liccarry'])
  assert.deepEqual(advice(missed), ['lic-mylost'])
  assert.deepEqual(facts('liccarry', missed), { vehicle: 'auto' })
  assert.deepEqual(
    selected('警察官にマイナ免許証の提示を求められたら、暗証番号をアプリに入力して見せる必要は？'),
    ['licshow'],
  )
})
