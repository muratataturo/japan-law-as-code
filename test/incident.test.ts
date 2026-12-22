import test from 'node:test'
import assert from 'node:assert/strict'
import { decide, getRule } from '../src/registry.ts'
import { incidentReplies } from '../src/consult/incident-inputs.ts'
import { acceptsText } from '../src/consult/fields.ts'
import { readReply } from '../src/consult/reply.ts'
import { proposals } from '../src/consult/extract.ts'
import { emergency } from '../src/consult/immediate.ts'
import { begin } from '../src/consult/plan/index.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { incidentIds, incidentRequests } from '../src/router/incident.ts'
import { reportContents, reportText, firstActions } from '../src/rules/incident.ts'

const selected = (q: string) => topicsFor(q).topics.map((t) => t.id)
const advice = (q: string) => guidesFor(q).map((g) => g.id)
const fields = (id: string, q: string) => proposals(getRule(id)!, q)

test('事故直後は入力を始めず、どの論点が一緒でも救護・通報・警察への報告事項を表示する', () => {
  for (const lead of [
    '今、自転車で車と接触した。',
    'さっきバイクが人にぶつかった。',
    '今、車をガードレールにこすった。',
    '今自転車が人をひいた。',
    '走行中に追突事故で相手が動かない。',
    'たった今、交差点で事故を起こした。',
    '交通事故で目の前に怪我人がいる。',
  ])
    for (const rest of ['救護と警察への報告は必要？', '労災の申請は？', '車の過失割合は？']) {
      const q = lead + rest
      assert.equal(emergency(q), 'road-accident', q)
      const consult = begin(q)
      assert.equal(consult.kind, 'choose', q)
      assert.deepEqual(consult.matches, [], q)
      const [guide] = guidesFor(q)
      assert.equal(guide.id, 'road-accident')
      assert.deepEqual(guide.refs, ['traffic.72.1'])
      assert.ok(guide.limit.includes(reportText))
      for (const [label, note] of firstActions)
        assert.ok(guide.answer.includes(label) && guide.answer.includes(note))
    }
  assert.equal(reportContents.length, 5)
  const decision = decide('crashreport', { operator: 'able', police: 'absent' })
  assert.ok(JSON.stringify(decision).includes(JSON.stringify(reportText).slice(1, -1)))
  for (const q of [
    '今から交通事故証明書を申請する方法は？',
    '昨年の交通事故で救急搬送された。証明書は必要？',
    '今月の交通事故統計の件数を調べたい',
  ])
    assert.equal(emergency(q), undefined, q)
})

test('報告者を問う相談と、帰ってよいかを急いで確認する相談を区別する', () => {
  for (const q of [
    '交通事故で相手の了承があれば警察に報告せず帰ってよい？',
    '物損事故なら警察へ連絡しなくてよいって本当？',
    '自転車で車体に接触したけれど、警察いる？',
  ]) {
    assert.deepEqual(advice(q), ['road-accident'], q)
    assert.deepEqual(selected(q), [], q)
  }
  assert.deepEqual(selected('交通事故で警察への報告先と報告事項を教えて'), ['crashreport'])
  assert.deepEqual(selected('交通事故の報告方法と過失割合を知りたい'), ['crashreport'])
  assert.match(topicsFor('交通事故の報告方法と過失割合を知りたい').notices.join(''), /判定できません/)
  assert.deepEqual(selected('自転車の物損事故で停止義務と警察への報告先は？'), ['crashaid', 'crashreport'])
  assert.deepEqual(selected('自転車の非接触事故で、救護と待機命令の対象を知りたい'), [
    'crashcase',
    'crashaid',
    'crashwait',
  ])
})

test('交通事故と別の報告、創作、損害算定、条文の枝番号を誤って開始しない', () => {
  for (const q of [
    '修理工場に出す交通事故報告書の記入例',
    '高速道路の穴の通報先は？',
    '電車で事故に遭いました。報告先は？',
    '交通事故を題材に警察に報告する作文を書いて',
    '海外の交通事故で救護義務があるか教えて',
    '労災事故の報告先は？',
    '学校の事故の報告書は必要？',
    '交通事故の慰謝料と過失割合は？',
    '事故物件の報告義務は？',
    '事故証明書を保険の手続で省略できる？',
    '交通事故証明書は保険金の請求に必須ですか',
    '無事故無違反証明書はどこで取れる？',
    '道路交通法第72条の2',
    '道交法73条第2項',
    '道路交通法第67条第1項',
  ]) {
    assert.deepEqual([...incidentRequests(q).keys()], [], q)
    assert.deepEqual(
      selected(q).filter((id) => incidentIds.has(id)),
      [],
      q,
    )
    assert.ok(!advice(q).some((id) => id.startsWith('incident-') || id === 'road-accident'), q)
  }
})

test('証明書の費用、未着、受取場所だけでは申請資格や期間を聞かない。条件を一緒に聞かれたら両方を扱う', () => {
  for (const [q, expected] of [
    ['交通事故証明書をネットで申請したが届きません', 'incident-post'],
    ['交通事故証明書は県外でも即日交付？', 'incident-window'],
    ['交通事故証明書をどこで取ればいい？', 'incident-window'],
    ['4年前の物件事故です。交通事故証明書のオンライン申請の費用は？', 'incident-cost'],
    ['ネットで申請した事故証明書の手数料を知りたい', 'incident-cost'],
  ]) {
    assert.deepEqual(advice(q), [expected], q)
    assert.deepEqual(selected(q), [], q)
    assert.equal(guidesFor(q)[0].sources[0], 'incidentOffice', q)
  }
  const mixed = '交通事故証明書のネット申請の条件と費用は？'
  assert.deepEqual(advice(mixed), ['incident-cost'])
  assert.deepEqual(selected(mixed), ['crashnet'])
  const change = '4年前の交通事故証明書を取りました。住所の訂正をしたい。'
  assert.deepEqual(selected(change), [])
  assert.match(topicsFor(change).notices.join(''), /訂正/)
})
test('年数、事故区分と申請日を区別する。満3年・5年かどうかは曖昧な昔の話から決めない', () => {
  const r = getRule('crashyears')!
  for (const [elapsed, ages] of Object.entries({ under3: [1, 2], mid: [3, 4], expired: [5, 6, 10] })) {
    for (const age of ages)
      for (const [type, accidentType] of [
        ['物件', 'property'],
        ['物損', 'property'],
        ['人身', 'injury'],
      ]) {
        const q = type + '事故から' + age + '年経過。交通事故証明書は申請できる？'
        assert.deepEqual(fields(r.id, q), { accidentType, elapsed }, q)
        const previous = age + '年前の' + type + '事故で交通事故証明書は取れる？'
        const boundary = age === 3 || age === 5
        assert.deepEqual(
          fields(r.id, previous),
          boundary ? { accidentType } : { accidentType, elapsed },
          previous,
        )
        const result = decide(r.id, { accidentType, elapsed })
        const max = accidentType === 'injury' ? 5 : 3
        assert.deepEqual(result.values, { within: +(age < max), years: max })
        assert.deepEqual(readReply(r, 'elapsed', {}, age + '年経過'), { kind: 'answer', value: elapsed })
      }
  }
  for (const text of [
    '申請から4年経過',
    '2024年の事故',
    '4年くらい前の事故',
    '4年前の事故から1年通院',
    '事故から4年経っていない',
    '3年か5年前の事故',
    '4年半前の事故',
    '事故から0年経過',
    '事故から３年未満',
  ]) {
    assert.equal(fields(r.id, text + 'で交通事故証明書は取れる？').elapsed, undefined, text)
  }
  for (const text of ['物損事故から人身事故へ切替え中', '人身事故か不明', '物損事故ではなかった']) {
    assert.equal(fields(r.id, text + '。交通事故証明書は？').accidentType, undefined, text)
  }
  assert.equal(decide(r.id, { elapsed: 'boundary', accidentType: 'injury' }).status, 'review')
})

test('報告先と警察への届出を推測しない。郵送先の住所を書かなくても確認できる', () => {
  const proof = '交通事故証明書をネットで取るには？'
  assert.deepEqual(fields('crashnet', '私は被害者です。警察に届出済み。' + proof), {
    requester: 'party',
    filed: 'yes',
  })
  assert.deepEqual(fields('crashcert', '私は被害者です。警察に届出済み。' + proof), {
    applicant: 'victim',
    filed: 'yes',
  })
  assert.deepEqual(fields('crashcert', '私は被害者です。親族に頼まれました。' + proof), {})
  for (const lead of [
    '保険会社に届出済み。',
    '警察に届出済みか不明。',
    '警察に届出済みではない。',
    '警察に届け出た場合と届け出ていない場合の違い。',
    '最初の事故は警察に届出済み。もう1件ある。',
    '事故現場と今の住所は違う。',
  ]) {
    assert.deepEqual(fields('crashnet', lead + proof), {}, lead)
  }
  for (const lead of [
    '現場に警察官がいますか？',
    '現場に警察官はいませんか？',
    '警察官がいたら',
    '現場に警察官がいます。これは別件です。',
    '現場に警察官がいない場合、',
  ]) {
    assert.deepEqual(fields('crashreport', lead + '交通事故の報告先は？'), {}, lead)
  }
})

test('すべての登録済み短答が前の会話や他の項目を変更せず、正しい選択肢を返す', () => {
  for (const [name, options] of Object.entries(incidentReplies)) {
    const [id, key] = name.split('.')
    const r = getRule(id)!
    assert.ok(acceptsText(r.fields[key], key, r), name)
    for (const [value, aliases] of Object.entries(options))
      for (const text of aliases)
        assert.deepEqual(readReply(r, key, {}, text), { kind: 'answer', value }, name + ' ' + text)
  }
  for (const text of ['まだ決めていない', '同じかも', '住所が同じとは言えません', '〒100-0000']) {
    assert.equal(readReply(getRule('crashnet')!, 'delivery', {}, text).kind, 'error', text)
  }
})
