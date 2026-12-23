import test from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { getRule, decide } from '../src/registry.ts'
import { wardenExamples } from '../src/examples/warden.ts'
import { readReply } from '../src/consult/reply.ts'
import { replaceFact } from '../src/consult/fields.ts'
import { wardenFacts, wardenReplies } from '../src/consult/warden-inputs.ts'
import { wardenIds } from '../src/router/warden.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { streetPoints } from '../src/consult/street-guides.ts'
import { clarify } from '../src/consult/clarify.ts'
import { cite } from '../src/source.ts'
const variants = (q: string) => [
  q,
  q.replace(/[0-9]/g, (d) => String.fromCharCode(d.charCodeAt(0) + 65248)),
  q.replaceAll('の', ' の ').replaceAll('？', '?'),
]
const guides = (q: string) => guidesFor(q).map((g) => g.id)
test('交付・審査・亡失・選任・法人登録・講習の近い語を区別する', () => {
  const inputs: Record<string, string[]> = {
    wardencard: [
      '駐車監視員の資格は17歳で取れる？',
      '駐車監視員資格者証の交付条件を確認したい',
      '駐車監視員の資格証の欠格事由は？',
      '駐車監視員資格者証を返納した場合の再取得は？',
    ],
    wardencareer: [
      '駐車監視員の認定で同等の経歴の扱いを教えて',
      '駐車監視員の講習以外の方法は？',
      '駐車監視員の認定申請と取締り事務3年',
      '駐車監視員資格者講習を省く認定審査の年数は？',
    ],
    wardendoc: [
      '駐車監視員の認定書が焼失、再交付できますか？',
      '駐車監視員の講習修了証明書をなくしました',
      '駐車監視員資格者証の氏名を変更したい',
      '駐車監視員の資格証が盗難に遭ったら？',
    ],
    wardenwork: [
      '駐車監視員の制服以外の表示について',
      '駐車監視員のバッジは必須？',
      '駐車監視員に選任されていないが業務はできる？',
      '駐車監視員に資格者証の携帯義務がある？',
    ],
    wardencorp: [
      '放置車両の確認事務を受託する法人に必要な機材は？',
      '放置車両確認機関の法人登録に事務所は必須？',
      '放置車両確認機関の登録の有効期間は？',
      '駐車監視員の確認業務を行う法人登録の役員の欠格事由',
    ],
    wardencourse: [
      '駐車監視員資格者講習の受講申込書は何を記載？',
      '駐車監視員の受講申込書に貼る写真の扱いは？',
      '駐車監視員講習の申込書の書類を確認したい',
      '駐車監視員資格者講習に必要な写真は？',
    ],
  }
  for (const [id, qs] of Object.entries(inputs))
    for (const q of qs.flatMap(variants)) {
      assert.deepEqual(observe(q).selected, [id], q)
      assert.deepEqual(guides(q), [], q)
    }
})
test('資格や勤務の相談がないときに監視員の個人条件を聞かない。別の制度や求職・地域の開催予定を区別する', () => {
  for (const q of [
    '監視員の資格について相談',
    '駐車場の管理人になるには',
    '教員の免許状を紛失した',
    '資格者証の書換えを申請したい',
    '警備員の資格の取り方',
    '交通誘導の警備員の年齢制限は？',
    '駐車監視員ではなく市役所の採用試験です',
    '駐車監視員の試験日はいつですか',
    '駐車監視員の再試験に申し込む',
    '駐車監視員の求人は？',
    '駐車監視員の採用試験に落ちた',
    '駐車監視員の手取り給料を知りたい',
    '駐車監視員にシールを貼られた',
    '駐車監視員が標章を貼った、放置違反金は誰が払う？',
    '駐車監視員の免許停止の講習',
    '警察官から免許証の提示を求められた',
    '駐車監視員の友人の運転免許証が紛失した',
    '放置違反金の納付書を紛失した',
    '法人税の欠格事由',
    '自転車の監視員に登録したい',
    '駐車監視員資格者証を紛失していない',
    '駐車監視員の仕事について英訳して',
    '放置車両を撤去したい',
    '駐車監視員は制服でないから標章は無効ですか？',
  ].flatMap(variants)) {
    const a = observe(q)
    assert.deepEqual(
      [...a.selected, ...a.suggestions].filter((id) => wardenIds.has(id)),
      [],
      q,
    )
    assert.deepEqual(
      guides(q).filter((id) => id.startsWith('warden-')),
      [],
      q,
    )
  }
  assert.deepEqual(guides('駐車監視員からシールを貼られた。外せる？'), ['park-mark'])
  assert.deepEqual(guides('放置車両確認機関の登録はどんな場合に取り消される？'), ['warden-oversight'])
  assert.deepEqual(guides('駐車監視員は私に資格者証を見せる義務がある？'), ['warden-public'])
  assert.equal(streetPoints('warden-public', '身分証を見せる義務は？')[0][0], '資格者証の提示')
})
test('決め手がある場合だけ未入力を省略。不正な追加値は先に検証する', () => {
  for (const [id, partial] of [
    ['wardencard', { age: 17 }],
    ['wardencard', { prior: 'recent' }],
    ['wardenwork', { badge: 'no' }],
    ['wardencorp', { office: 'no' }],
    ['wardencourse', { image: 'no' }],
  ] as const) {
    const one = decide(id, partial)
    assert.equal(one.status, 'unmet')
    assert.deepEqual(one.values, { covers: 0 })
    for (const k of Object.keys(getRule(id)!.fields)) {
      const d = decide(id, { ...partial, [k]: 'constructor' })
      assert.equal(d.status, 'invalid', id + '.' + k)
      assert.deepEqual(d.values, {})
    }
  }
  const early = decide('wardencard', { age: 18, training: 'finished', bar: 'check' })
  assert.equal(early.status, 'review')
  assert.deepEqual(early.values, {})
  assert.equal(decide('wardencard', { age: 18, training: 'finished' }).status, 'missing')
  assert.equal(decide('wardencareer', { route: 'similar', fullYears: -1 }).status, 'invalid')
})
test('年齢・経験と修了を分離。数字の範囲・否定・他人の属性・欠格事由を補わない', () => {
  for (const q of [
    '交付時は17歳か18歳',
    '17歳未満',
    '満18歳以上',
    '0.5歳',
    '-17歳',
    '来年18才',
    '17歳の母',
    '17歳ではない',
    '受講時は17歳',
    '生徒が17歳で友人は18歳',
    '126歳',
    '十7歳',
    '対象の命令を受けた',
    '返納からまだ1年',
    '欠格事由はありません',
    '17歳になったら取れる？',
    '18歳で講習を修了していない',
    '業務上は65歳くらいまで',
  ])
    assert.deepEqual(wardenFacts('wardencard', q), {}, q)
  assert.deepEqual(wardenFacts('wardencard', '交付時点は十八歳。講習修了済み'), {
    age: 18,
    training: 'finished',
  })
  assert.deepEqual(wardenFacts('wardencareer', '取締り事務を通算三年'), { route: 'control', fullYears: 3 })
  assert.deepEqual(wardenFacts('wardencareer', '確認事務の監督歴５年'), { route: 'supervise', fullYears: 5 })
  for (const q of [
    '監視員としての勤務歴6年',
    '確認事務の管理5年目',
    '取締り事務3年以上',
    '交通違反の取締り事務3年か4年',
    '取締り事務を2年と確認事務の監督を4年',
    '令和7年から取締り事務',
    '確認事務の管理歴4年10か月',
    '取締り事務の経歴は父が3年',
    '確認事務の監督歴3.5年',
  ])
    assert.equal(wardenFacts('wardencareer', q)?.fullYears, undefined, q)
})
test('紛失証明の種類を渡し分け、住所・破損・併記を断定しない', () => {
  const d = (q: string) => wardenFacts('wardendoc', q)
  assert.deepEqual(d('修了証明書と認定書を紛失した'), { event: 'loss' })
  assert.deepEqual(d('資格者証の住所が変わりました'), { paper: 'card' })
  assert.deepEqual(d('資格者証の紛失と住所変更'), { paper: 'card' })
  assert.deepEqual(d('資格者証が破損した'), { paper: 'card', event: 'check' })
  assert.deepEqual(d('資格者証の氏名を変更'), { paper: 'card', event: 'change' })
  assert.deepEqual(d('認定書を盗まれた'), { paper: 'recognition', event: 'loss' })
  for (const paper of ['completion', 'recognition']) {
    const x = decide('wardendoc', { paper, event: 'loss' })
    assert.equal(x.status, 'met')
    assert.ok(!('photos' in x.values))
    assert.ok(!x.refs.includes('enforcement.13.3'))
  }
  const reg = decide('wardendoc', { paper: 'card', event: 'change' })
  assert.equal(reg.values.photos, 2)
  assert.match(cite('enforcement.13.3').text, /二葉/)
  assert.match(reg.steps.map((s) => s.detail).join(''), /Q7・Q8.*1枚.*2枚/)
})
test('選び直しで職務や書類を変えるときは古い期間や理由を引き継がない', () => {
  const f = replaceFact(getRule('wardencareer')!, { route: 'supervise', fullYears: 3 }, 'route', 'control')
  assert.deepEqual(f.facts, { route: 'control' })
  const g = replaceFact(getRule('wardendoc')!, { paper: 'card', event: 'change' }, 'paper', 'recognition')
  assert.deepEqual(g.facts, { paper: 'recognition' })
  const q = clarify('本籍と氏名が変わった。届け出は必要？')
  assert.ok(q?.options.some((x) => x.label === '駐車監視員資格者証'))
  for (const [entry, replies] of Object.entries(wardenReplies)) {
    const [id, k] = entry.split('.')
    for (const [value, forms] of Object.entries(replies))
      for (const text of forms)
        assert.deepEqual(readReply(getRule(id)!, k, {}, text), { kind: 'answer', value }, entry + ' ' + text)
  }
})
test('各判定に公的資料から作成した例、保留、境界と入力の異常がある', () => {
  for (const id of wardenIds) {
    const rows = wardenExamples.filter((x) => x.rule === id)
    assert.ok(rows.some((x) => x.source && x.kind === 'table'))
    for (const status of ['met', 'unmet', 'review', 'invalid', 'missing'])
      assert.ok(
        rows.some((x) => x.status === status),
        id + ' ' + status,
      )
  }
})
