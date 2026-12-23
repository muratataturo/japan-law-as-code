import test from 'node:test'
import assert from 'node:assert/strict'
import { decide, getRule } from '../src/registry.ts'
import { licenceReplies } from '../src/consult/licence-inputs.ts'
import { acceptsText } from '../src/consult/fields.ts'
import { readReply } from '../src/consult/reply.ts'
import { proposals } from '../src/consult/extract.ts'
import { begin, focusTopic, acknowledgeReview } from '../src/consult/plan/index.ts'
import { confirmedInputs } from '../src/consult/plan/record.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { observe } from '../checks/external/score.ts'
import { licenceRules } from '../src/rules/licence.ts'
import { licenceExamples } from '../src/examples/licence.ts'

const facts = (id: string, q: string) => proposals(getRule(id)!, q)
const advice = (q: string) => guidesFor(q).map((g) => g.id)
const reply = (id: string, key: string, text: string) => readReply(getRule(id)!, key, {}, text)

test('付随書類、別の免許、対象外の処分、申請書類の本人確認だけでは免許の判定を始めない', () => {
  for (const q of [
    '教員免許を紛失。再発行の手続は？',
    '国外運転免許証をなくしました。再交付できる？',
    '運転免許証を本人確認に使って学生証を再発行したい',
    'パスポートをなくした。身分証は運転免許証しかない',
    '車検証が破損した。再交付に運転免許証は必要？',
    '運転免許証の写真のサイズは？',
    '免許更新の時に持っていく写真は？',
    'フランスの運転免許証を紛失したら？',
    '父に免許を返納させたい',
    'マイナンバーカードを紛失。免許証は手元にあります',
    '免許証の提示を求めるサイトは詐欺？',
    '運転免許証を見せると携帯料金は安くなる？',
    '普通免許取得後に仮免許証を返却する？',
    '原付免許が失効。普通免許の無試験取得は？',
    '警察官の身分証の提示義務って免許証と同じ？',
    '仮免許が期限切れ。仮免許を再取得する必要は？',
    '運転免許証を再発行する必要はありません。保険証を再交付したい',
    '再交付した運転経歴証明書は本人確認に使える？',
    '運転経歴証明書の有効期限が切れたらどうする？',
    '自転車の防犯登録を住所変更するのに運転免許証は必要？',
    '免許証のコピーをネットで送りました。どうすればいい？',
    '免許返納のタクシー割引はある？',
    '免許の更新を忘れない方法は？',
    'マイナ免許証の電子証明書の有効期限が切れた。再取得は必要？',
    '診断書の期限が切れたので免許更新で再取得は必要？',
    '車の保険を紛失、運転免許証があれば再発行できますか',
    '運転免許証で本人確認後にマイナンバーカードの氏名変更をしたい',
    '運転免許証の住所変更ではなく車庫証明だけ教えて',
    '仮免許が失効して8か月。やり直せる？',
    '運転免許証の氏名変更をしないと罰金はいくら？',
    '免許更新はがきが見つからない。再発行できる？',
    '運転免許を取り消されたら何年後に再取得できる？',
  ]) {
    assert.deepEqual(observe(q).selected, [], q)
    assert.deepEqual(
      advice(q).filter((k) => k.startsWith('lic-')),
      [],
      q,
    )
  }
})
test('事故直後は時点と語順を変えても手続より先に安全を案内する', () => {
  for (const q of [
    'いま自転車にぶつかりました。免許証を家に忘れました。',
    '今、車で歩行者をはねました。免許証の提示が必要？',
    '交通事故を今起こしました。免許不携帯です。警察に提示は？',
    '交通事故が先ほど発生しました。免許証の再交付をしたい。',
    '車とぶつかり、いま現場にいる。免許証がないのですが？',
  ]) {
    assert.equal(begin(q).kind, 'choose', q)
    assert.deepEqual(observe(q).selected, [], q)
    assert.deepEqual(advice(q), ['road-accident'], q)
  }
  for (const q of [
    '昨年の交通事故について、いま証明書を申請したい',
    '事故後にいくら費用がかかりましたか',
    'いま自転車の免許制度について調べています',
  ])
    assert.ok(!advice(q).includes('road-accident'), q)
})
test('一部取消しの42組には公開事例があり、旧証の返納とカードの抹消は別の結果になる', () => {
  const { former, ask } = getRule('licpartial')!.fields
  assert.ok(former.type === 'choice' && ask.type === 'choice')
  let hits = 0
  for (const f of Object.keys(former.choices))
    for (const a of Object.keys(ask.choices)) {
      const d = decide('licpartial', { former: f, ask: a })
      if (d.values.listed === 1) {
        hits++
        assert.ok(
          licenceExamples.some(
            (e) =>
              e.rule === 'licpartial' && e.facts.former === f && e.facts.ask === a && e.expected.listed === 1,
          ),
          f + ' ' + a,
        )
      }
    }
  assert.equal(hits, 42)
  assert.deepEqual(decide('licfound', { situation: 'spent' }).values, { surrender: 1 })
  assert.deepEqual(decide('licerasure', { event: 'expired', kept: 'surrendered' }).values, { erase: 0 })
})
test('具体的に求めた期限だけを開き、窓口だけの質問で申請の可否を断定しない', () => {
  for (const [q, expected] of [
    ['普通免許の失効から8か月です。仮免許の試験は免除されますか？', ['lictemp']],
    ['運転免許の失効から8か月。申請できる運転経歴証明書は？', ['licproof']],
    ['免許を失効してから8か月です。仮免許と本免許の再取得の条件は？', ['lictemp', 'licagain']],
    ['免許証の更新はがきをなくしました。再発行したいです。', []],
    ['免許の有効期限が切れる。運転できますか？', []],
    ['運転免許を返納したい。まだ有効なら自主返納できる？', ['licquit']],
    ['運転免許証を紛失。再交付の窓口はどこ？', []],
    ['免許証を紛失した。再交付の条件は？', ['licreissue']],
  ] as const)
    assert.deepEqual(observe(q).selected, expected, q)
  for (const q of [
    '大阪府以外では免許の更新はがきはいつ発送？',
    '東京都での免許の更新はがきはいつ発送される？',
    '免許証の有効期限が切れそう。更新の連絡はいつ発送？',
  ])
    assert.ok(!advice(q).includes('lic-post'), q)
  assert.deepEqual(advice('大阪府で免許の更新はがきは誕生日の何日前に発送？'), ['lic-post'])
})
test('費用や期間の推測、本人以外の車、見込みや否定の取り違えを避ける', () => {
  assert.deepEqual(
    facts('licreissue', '従来の免許証が破損しました。再交付できる？マイナ免許証だけ持ち歩けばいい？'),
    { reason: 'damage' },
  )
  for (const q of [
    '昨日自転車にぶつかった',
    '事故の相手の自動車を見た',
    '乗用車に乗せてもらった',
    'バイクに接触した',
    '電動自転車に乗る',
  ])
    assert.equal(facts('liccarry', q).vehicle, undefined, q)
  for (const q of [
    '普通免許の失効から7か月くらい',
    '失効から6か月と1日',
    '失効から7か月か8か月',
    '失効から８か月経ったら',
    '失効から０８か月',
    '父は失効から1年。母は半年',
    '失効から約8か月',
    '失効から6か月です。訂正します',
    '失効から8か月経過ではない',
    '免許の更新まで8か月',
  ])
    assert.equal(facts('licagain', q).gap, undefined, q)
  assert.equal(facts('licagain', '失効して８ヶ月です。').gap, 'middle')
  assert.equal(facts('lictemp', '失効から2年です。').gap, 'later')
  assert.equal(facts('licagain', '失効から2年です。').gap, 'long')
  assert.equal(facts('licproof', 'すべて自主返納して5年です。').span, undefined)
  assert.equal(facts('licproof', 'すべて自主返納して4年です。').span, 'inside')
  assert.deepEqual(facts('licaddress', '住所変更と氏名変更の届出をしたい'), {})
  for (const q of ['住所・氏名・本籍の変更届', '住所と氏名を変更しました', '名字や本籍変更の手続'])
    assert.deepEqual(facts('licaddress', q), {}, q)
  for (const rule of licenceRules) assert.deepEqual(proposals(rule, rule.name), {}, rule.name)
  assert.deepEqual(facts('licreissue', '免許証を紛失したら何をすれば？'), {})
})
test('免許証の全選択肢で短い言い方を確認し、端数・概数と境目の申請日は聞き返す', () => {
  for (const rule of licenceRules)
    for (const [key, field] of Object.entries(rule.fields)) {
      assert.ok(field.type === 'choice' && acceptsText(field, key, rule))
      const name = rule.id + '.' + key,
        options = licenceReplies[name]
      assert.deepEqual(Object.keys(options).sort(), Object.keys(field.choices).sort(), name)
      for (const [value, aliases] of Object.entries(options))
        for (const text of aliases)
          assert.deepEqual(reply(rule.id, key, text), { kind: 'answer', value }, name + ' ' + text)
    }
  for (let m = 1; m <= 72; m++) {
    assert.deepEqual(reply('licagain', 'gap', m + 'か月'), {
      kind: 'answer',
      value: m <= 6 ? 'short' : m <= 12 ? 'middle' : m <= 36 ? 'long' : 'old',
    })
    assert.deepEqual(reply('lictemp', 'gap', m + 'ヶ月'), {
      kind: 'answer',
      value: m <= 6 ? 'short' : m <= 12 ? 'middle' : 'later',
    })
    if (m !== 60)
      assert.deepEqual(reply('licproof', 'span', m + 'か月'), {
        kind: 'answer',
        value: m < 60 ? 'inside' : 'beyond',
      })
  }
  for (const text of [
    '約6か月',
    '6か月と1日',
    '1年12か月',
    '3.5年',
    '半年以上',
    '0か月',
    '6～8ヶ月',
    '6 0か月',
    '半年前に更新した',
  ])
    assert.equal(reply('licagain', 'gap', text).kind, 'error', text)
  assert.equal(reply('licproof', 'span', '5年ちょうど').kind, 'error')
})
test('質問から推測しただけで個別確認に止まる場合は、明示的な了承を経た項目だけをログに含める', () => {
  const initial = begin('マイナ免許証のみを紛失したときの再交付と、運転時の免許証の携帯について聞きたい。')
  assert.ok(initial.kind === 'plan')
  const active = focusTopic(initial.plan, 'licreissue')
  assert.deepEqual(confirmedInputs(active), [{ id: 'licreissue' }, { id: 'liccarry' }])
  const confirmed = acknowledgeReview(active)
  assert.deepEqual(confirmedInputs(confirmed), [
    { id: 'licreissue', facts: { form: 'my' } },
    { id: 'liccarry' },
  ])
  assert.throws(() => acknowledgeReview(confirmed))
})
