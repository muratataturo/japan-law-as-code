import test from 'node:test'
import assert from 'node:assert/strict'
import { decide, getRule } from '../src/registry.ts'
import { renewalIds } from '../src/router/renewal.ts'
import { licencePeriod } from '../src/rules/renewal.ts'
import { renewalReplies } from '../src/consult/renewal-inputs.ts'
import { acceptsText } from '../src/consult/fields.ts'
import { readReply } from '../src/consult/reply.ts'
import { proposals } from '../src/consult/extract.ts'
import { begin } from '../src/consult/plan/index.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { clarify } from '../src/consult/clarify.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { observe } from '../checks/external/score.ts'

const facts = (id: string, q: string) => proposals(getRule(id)!, q)
const advice = (q: string) => guidesFor(q).map((g) => g.id)
const reply = (id: string, key: string, text: string) => readReply(getRule(id)!, key, {}, text)

test('同じ免許更新でも経由地での書換えの申出、申請期限、窓口の開庁日は別に扱う', () => {
  const anniversary = '2026-11-29'
  assert.deepEqual(
    licencePeriod(anniversary)?.skipped.map((d) => d.split('（')[0]),
    ['2026年12月29日', '2026年12月30日', '2026年12月31日', '2027年1月1日', '2027年1月2日', '2027年1月3日'],
  )
  for (const channel of ['paper', 'local', 'my']) {
    const d = decide('renewwindow', { channel, anniversary })
    assert.equal(d.status, 'calculated')
    assert.deepEqual(d.values, { first: '2026-10-29', end: channel === 'paper' ? anniversary : '2027-01-04' })
    assert.ok(d.refs.includes('traffic.101.1'))
    if (channel !== 'local') assert.ok(d.refs.includes('traffic.101_2_2.2'))
    else assert.ok(d.refs.includes('trafficOrder.33_8.1'))
  }
  for (const anniversary of ['2026-03-31', '2026-01-31', '2027-12-15', '2030-01-02']) {
    assert.equal(decide('renewwindow', { channel: 'local', anniversary }).status, 'review')
  }
  assert.equal(decide('renewwindow', { channel: 'paper', anniversary: '2026-02-29' }).status, 'invalid')
})

test('免許・期限の語があっても別の手続、否定、検査の料金・予約などを更新判定にしない', () => {
  for (const q of [
    '教員免許の更新期間は？',
    '無線の免許更新はいつから？',
    'ニューヨーク州の運転免許を何年ごとに更新する？',
    'アメリカの免許を更新したい',
    '外国の運転免許の期限が切れた。',
    '国際免許証の期限切れでの再取得',
    '仮免許の有効期限は何年？',
    '免許の返納で認知症の検査を受ける？',
    '運転免許を更新しないで自主返納したい',
    '免許証の住所を変更したい。賃貸契約の更新はいつ？',
    '免許証を本人確認に使い、自動車保険はいつから更新できますか？',
    '運転免許証を提示するならパスポートの更新期間は？',
    '運転免許の更新で使う写真の有効期限は何年ですか？',
    'マイナンバーの更新を忘れたらマイナ免許証も失効ですか？',
    '免許を取りたい。認知機能検査を受けるの？',
    '病院で認知機能検査を受けたい',
    '高齢者講習の料金は？',
    '免許更新の高齢者講習の予約はどこで？',
    '免許の更新で運転技能検査に落ちた。その後どうなる？',
    '免許更新の講習を予約できる日はいつから？',
    '免許の更新の費用は？',
    '運転免許の有効期限が切れそうです。どうすればいい？',
    '有効期限が過ぎていない免許の更新方法は？',
    '消費期限切れの食品を返品できる？',
    '2枚持ちのクレジットカードは同時更新？',
    '高齢者講習を受けたが運転免許を返納したい',
    '普通自動車の免許の取り消し処分を受けた。再取得はいつ？',
    '運転免許の更新ではなくて、マイナンバーカードの更新はいつまで？',
    '免許更新、はがきの発送はいつ？',
    '期限を過ぎた資格の再取得に免許証は使える？',
    'カードの住所変更をしたい。免許の更新は不要。',
    'パスポートや運転免許で本人確認し、契約更新を拒否できる？',
    '運転免許の更新に必要な診断書の有効期間は何年ですか？',
  ]) {
    assert.deepEqual(
      observe(q).selected.filter((id) => renewalIds.has(id)),
      [],
      q,
    )
    assert.ok(!advice(q).includes('renew-expired'), q)
  }
  for (const q of [
    '免許が切れそうです。更新はいつから？',
    '運転免許の更新時期はいつですか？',
    '免許の有効期限を確認したい',
    '免許をどの期間に更新できるの？更新期限はいつ？',
  ])
    assert.deepEqual(observe(q).selected, ['renewwindow'], q)
  assert.deepEqual(observe('普通免許の取り消し処分を受けた。再取得はいつ？').selected, [])
})

test('直後の事故を優先し、カード・署名用電子証明書・免許の期限を取り違えない', () => {
  const accident = '今自転車にぶつかった。免許更新を忘れた。どうしたらいいですか？'
  assert.equal(begin(accident).kind, 'choose')
  assert.deepEqual(advice(accident), ['road-accident'])
  for (const part of ['マイナンバーカード', '電子証明書', 'マイナカード']) {
    const q = 'マイナ免許証で' + part + 'の有効期限が過ぎた場合、免許も失効する？'
    assert.deepEqual(observe(q).selected, [], q)
    assert.deepEqual(advice(q), ['renew-card'], q)
  }
  const q = 'マイナ免許証の免許情報の有効期限が過ぎたら運転していい？'
  assert.deepEqual(observe(q).selected, ['renewexpire'])
  assert.deepEqual(advice(q), ['renew-expired'])
})

test('更新の対象物が書かれていないとき、免許・有期雇用・普通借家を選び直せる', () => {
  for (const q of ['更新手続きの方法', '更新はいつまで？', '更新したい']) {
    const c = clarify(q)!
    assert.equal(c.subject, 'renewal', q)
    const [road, job, home] = c.options.map((o) => o.question)
    assert.ok(
      advice(road).includes('renew-basics') || topicsFor(road).topics.some((t) => t.id === 'renewwindow'),
      road,
    )
    assert.ok(advice(job).includes('work-renewal'), job)
    assert.deepEqual(observe(home).selected, ['building'], home)
  }
  assert.equal(clarify('運転免許の更新はいつまで？'), undefined)
  assert.deepEqual(advice('免許の更新手続きの予約と必要書類、持っていく写真の条件は？').sort(), [
    'renew-papers',
    'renew-picture',
    'renew-place',
  ])
})

test('現在の年齢・生年月日・現在の色から、今回の基準日や通知の区分を補わない', () => {
  for (const q of [
    'ゴールド免許で75歳。',
    '今日71歳になる。',
    '年齢は満了日に74歳か75歳。',
    '申請時に76歳です。',
    '満了日に75歳以上です。',
    '父と母で満了日に75歳です。',
    '満了日に72歳ではない。',
    '免許の更新に来るのは74歳の父。',
    '満了日に74歳から75歳。',
    '更新通知は優良ではなく一般。',
    '更新通知は優良かもしれない。',
  ]) {
    for (const id of ['renewterm', 'renewmind', 'renewskill', 'renewsenior', 'renewaway'])
      assert.deepEqual(facts(id, q), {}, id + ' ' + q)
  }
  for (const q of [
    '1955年4月10日生まれ',
    '誕生日は1980年3月4日',
    '今回の誕生日は2026年2月29日',
    '今回の誕生日は2026年12月3日か2026年12月4日',
    '免許の有効期限は令和8年8月2日',
    '生年月日は令和8年12月3日',
    '今回の誕生日は12月4日',
    '今回の誕生日は2 026年12月7日',
  ])
    assert.deepEqual(facts('renewwindow', q), {}, q)
  assert.deepEqual(facts('renewwindow', '今回の誕生日は令和８年４月２日'), { anniversary: '2026-04-02' })
  assert.deepEqual(facts('renewterm', '今回の誕生日で71歳、満了日の年齢を含めて確認したい'), {
    renewAge: 'at71',
  })
  assert.deepEqual(facts('renewskill', '今回の誕生日で71歳です。'), {})
  assert.deepEqual(facts('renewterm', '更新期間の満了日は71歳です。'), {})
})

test('選択肢と短答は全項目で一致し、満了日・誕生日の間で年齢を自動転記しない', () => {
  for (const [name, options] of Object.entries(renewalReplies)) {
    const [id, key] = name.split('.')
    const r = getRule(id)!
    assert.ok(acceptsText(r.fields[key], key, r), name)
    for (const [value, aliases] of Object.entries(options))
      for (const text of aliases)
        assert.deepEqual(reply(id, key, text), { kind: 'answer', value }, name + ' ' + text)
  }
  for (let age = 16; age <= 115; age++) {
    for (const id of ['renewsenior', 'renewskill', 'renewmind']) {
      assert.deepEqual(reply(id, 'deadlineAge', age + '歳'), {
        kind: 'answer',
        value: age < 70 ? 'young' : age < 75 ? 'senior' : 'elder',
      })
      assert.equal(reply(id, 'deadlineAge', '誕生日で' + age + '歳').kind, 'error')
    }
    assert.deepEqual(reply('renewterm', 'renewAge', String(age)), {
      kind: 'answer',
      value: age <= 70 ? 'through70' : age === 71 ? 'at71' : 'over71',
    })
    assert.equal(reply('renewterm', 'renewAge', '満了日に' + age + '歳').kind, 'error')
  }
  for (const input of [
    'いま71歳',
    '7 1歳',
    '70か71歳',
    '71歳くらい',
    '0歳',
    '200歳',
    '999',
    '071',
    '満了日に75歳の予定ですか？',
  ])
    assert.equal(reply('renewterm', 'renewAge', input).kind, 'error', input)
})
