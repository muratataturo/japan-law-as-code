import test from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { parkingIds } from '../src/router/parking.ts'
import { parkingDocuments } from '../src/router/street.ts'
import { subjectJoin, missingSubject } from '../src/consult/subject-details.ts'
import { parkingFacts } from '../src/consult/parking-inputs.ts'
import { readReply } from '../src/consult/reply.ts'
import { start, answer, progress } from '../src/consult/dialog.ts'
import {
  createPlan,
  focusTopic,
  respond,
  confirm,
  offers,
  reuse,
  itemFor,
  editFact,
} from '../src/consult/plan/index.ts'
import { decide, getRule } from '../src/registry.ts'
import { cite } from '../src/source.ts'
import { issue, replay, digest } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'

// Handwritten development checks, separate from the fixed external question sets.
const expected: Record<string, string[]> = {
  parkamount: [
    '使用者が払う放置違反金の本体はいくらなの？',
    '原付の放置駐車違反金は何円でしょう',
    '放置違反金の金額を普通車で確認',
    '放置違反金の額を車種で比べたい',
    '中型自動車で駐車違反をした場合の使用者の金額は？',
    '放置違反金、納付命令書に書かれた本体額を確認したい',
    '原動機付自転車の放置違反金はいくらになりますか',
    '放置駐車の使用者側の違反金って何円？',
    '駐停車禁止の放置違反金の額を教えて',
    '大型自動二輪車で高齢運転者等専用の駐車禁止。放置違反金は何円？',
    '普通車。別表第一の四の放置違反金はいくら？',
    '放置違反金はいくら払えばよいですか',
  ],
  parkday: [
    '駐車違反の標章の翌日から30日目はいつか',
    '駐禁のステッカーを貼られた日の翌日から三十日目はいつ？',
    '放置駐車で確認標章の30日間を知りたい',
    '標章から30日後。放置違反金の例外期間を教えて',
    '放置車両確認標章が2026年6月30日に付いた。30日後は？',
    '放置車両確認標章の取付日は令和8年2月9日です。翌日から30日目を調べたい',
    '放置違反金の納付命令の例外期間の始まりと終わりはいつ？',
    '駐禁の黄色い紙の30日の数え方は？',
  ],
  parkuse: [
    '放置駐車で何回目から使用制限になる？',
    '原付の放置駐車で使えなくなる回数と期間の上限は？',
    '過去の納付命令が何回なら放置駐車の使用制限になりますか',
    '放置駐車違反による使用制限は最大何カ月？',
    '放置違反金の納付命令が何回来れば使用禁止の対象？',
    '車両の使用制限の上限は？放置違反金で何回か納付命令を受けました。',
    '放置駐車で運転できなくなるのは何回から？',
    '放置駐車で使用制限の前歴なし。過去6か月の納付命令は2回。使用制限の回数基準を知りたい',
    '使用制限の前歴1回、放置駐車で車を使えなくなる条件は？',
    '放置違反金の車両使用制限命令の回数基準について',
  ],
  parkcredit: [
    '反則金と放置違反金を二重に払うとどう返金されますか',
    '放置違反金を納めた後に反則金を納めたら還付の対象になる？',
    '放置違反金の仮納付の返還条件は？',
    '公訴を提起された場合に放置違反金は戻る？',
    '放置違反金を納付済みで家裁の審判に付されたら還付の対象か',
    '放置違反金の納付命令が取り消される条件は？',
    '反則金を払っても放置違反金の命令が出た。取消しと還付は可能？',
    '放置違反金は仮納付しただけ。戻ってきますか？',
    '放置違反金が返ってくるか知りたい',
    '放置違反金の還付対象になる条件を教えて',
  ],
}
const nearby = [
  '放置違反金をどこで払えばいいですか',
  '駐禁の放置違反金の納付方法',
  '放置駐車で通知が来た。使用制限って何？',
  '放置違反金の延滞金の金額はいくらですか',
  '放置違反金の還付はいくらですか',
  '放置違反金の返金はいつになりますか',
  '放置違反金を仮納付したのに返ってこない',
  '放置違反金の還付手続きを教えて',
  '放置違反金の還付について必要書類と返金窓口を教えて',
  '放置違反金の二重払いで振込まで何日？',
  '放置違反金を間違えて2回払った。返金される？',
  '放置違反金の罰金に手数料はいくらかかる',
  '放置違反金を分納する場合はいくらずつ？',
  '放置違反金を払わなかったときの督促料はいくら',
  '放置違反金の額が違うので異議申立てをしたい',
  '放置違反金を払いました。別件で年収500万円の所得税はいくら？',
  '放置違反金を払いました。年収500万の住民税はいくら？',
  '放置違反金のことではなく反則金の金額は？',
  '放置違反金じゃなく運転者に来た青切符の金額です',
  '放置駐車の反則金の金額いくら？',
  '駐車違反者の罰金は何円ですか',
  '駐車違反の反則金を納付して30日後に通知が来る？',
  '放置駐車の標章が付いたら納付期限は30日後？',
  '放置駐車の標章の取付日から30日以内が弁明期限ですか',
  '駐禁の確認標章から免停30日間か？',
  '放置車両確認標章からの30日ではなく納付書の支払期限を知りたい',
  '放置車両確認標章を取っていいか',
  '放置駐車だと何点？',
  '放置違反金の仮納付書と納付命令の違いは？',
  '放置駐車で何回目に免停？',
  '放置違反金ならば何回出頭したらいい？',
  '何回駐禁で切符を切られたら免許の使用制限になる？',
  '放置違反金に対する使用制限の回数を調べる窓口は？',
  '何回も車両の使用制限を受けた。放置違反金を払う場所は？',
  '放置駐車の使用制限に対する不服申立期限は何か月？',
  '放置違反金で使用制限は何回もあるの？',
  '自転車の放置違反金はいくらですか',
  '放置自転車を撤去された。罰金の金額は？',
  '私有地の放置違反金はいくら取れますか？',
  'マンションに無断駐車された時の放置違反金はいくら？',
  '放置違反金の金額が書かれたフィッシングメールが来た',
  '海外で駐車違反。放置違反金の額を知りたい',
  '偽物の放置違反金の請求はいくら？',
  '放置違反金の額ではなく免許の点数は？',
  '使用者の支払額はいくら？',
  '黄色い紙を渡された。支払い金額は？',
  '納付命令が3回なら使用制限？',
  '駐車場代を払ったら返金されますか',
  '駐車違反で青切符。反則金が戻る条件は？',
  '放置違反金の還付ではなく車検について教えて',
  '放置違反金の返金条件ではなく納付方法です',
  '新しい放置違反金の改正で金額が変わった？',
  '昔の放置違反金の金額を知りたい',
  '駐車場の使用制限は何回までですか',
  '放置駐車で車両の使用制限を受けた。自転車には乗れますか？',
  '放置駐車の使用制限の話。所得税の還付条件を教えて',
]

const variants = (s: string) => [
  s,
  s.replaceAll('？', '?').replace(/\d/g, (d) => String.fromCharCode(d.charCodeAt(0) + 0xfee0)),
  '　' + s.replace(/([はのがを、])/g, ' $1 ') + ' ',
]
test('使用者への放置違反金。金額、30日目、制限の回数と還付の条件を40問×3表記で聞き分ける', () => {
  assert.deepEqual(new Set(Object.keys(expected)), parkingIds)
  assert.equal(new Set(Object.values(expected).flat()).size, 40)
  for (const [id, rows] of Object.entries(expected))
    for (const q of rows.flatMap(variants)) assert.deepEqual(observe(q).selected, [id], q)
})
test('近い56問×3表記。反則金、別の金額、私有地の請求、支払期日や還付の進捗に4計算を使わない', () => {
  assert.equal(new Set(nearby).size, 56)
  for (const q of nearby.flatMap(variants)) {
    const a = observe(q)
    assert.deepEqual(
      [...a.selected, ...a.suggestions].filter((x) => parkingIds.has(x)),
      [],
      q,
    )
  }
})
test('金額だけでは宛先を特定できない。納付命令書・仮納付書を選んだ後も金額や命令の有無は質問する', () => {
  for (const q of [
    '駐禁はいくら？',
    '違法駐車でいくら払う？',
    '普通車の駐車違反の金額は？',
    '駐車違反の点数と金額を知りたい',
  ]) {
    assert.ok(missingSubject(q), q)
    assert.deepEqual(observe(q).selected, [])
    for (const [k, v] of Object.entries(parkingDocuments)) {
      const asked = v + subjectJoin + q
      const owner = k === 'order' || k === 'provisional'
      assert.deepEqual(observe(asked).selected, owner ? ['parkamount'] : [], asked)
      if (owner) assert.equal(parkingFacts('parkamount', asked)!.violation, undefined)
    }
  }
})
test('入力候補は明記された車種・区分・取付日だけ。年収、弁明や別人の情報は切り離す', () => {
  for (const [id, q, facts] of [
    ['parkamount', '普通自動二輪車の放置違反金はいくら？', { vehicle: 'bike' }],
    [
      'parkamount',
      '大型自動二輪車で高齢運転者等専用の駐車禁止',
      { vehicle: 'bike', violation: 'specialPark' },
    ],
    ['parkamount', '普通車。一般の駐停車禁止', { vehicle: 'car', violation: 'standing' }],
    ['parkamount', '中型自動車の放置違反金と税額。年収5000万。', { vehicle: 'large' }],
    ['parkamount', '駐車禁止の放置違反金', {}],
    ['parkamount', '原動機付自転車の放置違反金', { vehicle: 'bike' }],
    ['parkamount', '普通車と大型車の放置違反金を比較したい', {}],
    ['parkamount', '普通車ではなく中型車の放置違反金', {}],
    ['parkamount', '普通車の自動車税と放置違反金はいくら', {}],
    ['parkday', '放置車両確認標章の取付日は令和8年12月2日', { markedOn: '2026-12-02' }],
    ['parkday', '放置駐車の通知書が2026年12月2日に届いた。確認標章の30日目は？', {}],
    ['parkday', '2026年10月1日に標章を貼られた。2026年10月17日が弁明期限', {}],
    ['parkday', '取付日不明。2026年10月17日が支払い期日', {}],
    ['parkday', '標章の取付日は2026年2月29日', {}],
    ['parkday', '標章の取付日は令和8年13月2日', {}],
    ['parkday', '標章の取付日は2026年12月2日頃', {}],
    ['parkuse', '使用制限の前歴なし、過去6か月の対象納付命令は3回', { history: 'none', orders: 3 }],
    ['parkuse', '使用制限命令の前歴は2回、過去半年の納付命令は1回', { history: 'repeated', orders: 1 }],
    ['parkuse', '使用制限命令の前歴は1回、過去半年の納付命令は3回以上', { history: 'once' }],
    ['parkuse', '前歴3回、標章4枚。合計3回で何か月', {}],
    ['parkuse', '過去半年の納付命令は3回、今回を含む', {}],
    ['parkcredit', '運転者も出頭しました。二重払いになりませんか', {}],
    ['parkcredit', '反則金と放置違反金を両方納めました', {}],
  ] as const)
    assert.deepEqual(parkingFacts(id, q), facts, q)
})
test('言葉で答える。未到達なら車種を飛ばす。仮納付後の命令なしと、命令後の返金を分ける', () => {
  for (const [id, key, text, value] of [
    ['parkamount', 'vehicle', '大型自動二輪車', 'bike'],
    ['parkamount', 'violation', '一般の駐車禁止', 'parking'],
    ['parkamount', 'violation', '高齢運転者等専用の駐停車禁止', 'specialStop'],
    ['parkday', 'markedOn', '令和8年12月2日', '2026-12-02'],
    ['parkuse', 'history', '前歴なし', 'none'],
    ['parkuse', 'orders', '３回', 3],
    ['parkcredit', 'stage', '仮納付だけ', 'wait'],
    ['parkcredit', 'driverEvent', '出頭しただけ', 'unverified'],
  ] as const)
    assert.deepEqual(readReply(getRule(id)!, key, {}, text), { kind: 'answer', value }, text)
  assert.ok(readReply(getRule('parkamount')!, 'violation', {}, '駐車禁止').kind !== 'answer')
  let s = start(getRule('parkuse')!)
  for (const [k, v] of [
    ['applicability', 'standard'],
    ['history', 'none'],
    ['orders', 2],
  ] as const) {
    assert.equal(progress(s).key, k)
    s = answer(s, k, v)
  }
  assert.equal(progress(s).stage, 'ready')
  assert.deepEqual(progress(s).decision.values, { threshold: 3 })
  assert.equal(progress(answer(s, 'orders', 3)).key, 'vehicle')
  assert.deepEqual(decide('parkcredit', { stage: 'declined' }).values, { cancel: 0, repay: 1 })
  assert.deepEqual(decide('parkcredit', { stage: 'unpaid', driverEvent: 'charged' }).values, {
    cancel: 1,
    repay: 0,
  })
  assert.equal(decide('parkcredit', { stage: 'wait' }).status, 'review')
  assert.equal(decide('parkcredit', { stage: 'paid', driverEvent: 'unverified' }).status, 'review')
  assert.equal(decide('parkcredit', { stage: 'wait', driverEvent: 'tampered' }).status, 'invalid')
})
test('車種の引き継ぎを明示。同じ車の確認後のみ使い、修正時に引き継ぎ先も空欄に戻す', () => {
  const draft = (q: string) => {
    let p = focusTopic(createPlan(q, ['parkamount', 'parkuse']), 'parkamount')
    p = respond(respond(p, 'violation', 'standing'), 'vehicle', 'car')
    return focusTopic(confirm(p), 'parkuse')
  }
  for (const word of ['別の車', 'もう一台の車', '他の車', '2台目', '異なる車'])
    assert.deepEqual(offers(draft('放置違反金の金額。' + word + 'の使用制限は最長何か月？')), [])
  const p = draft('放置違反金の額と使用制限の回数基準')
  assert.deepEqual(itemFor(p).session.facts, {})
  assert.deepEqual(
    offers(p).map((x) => x.from),
    ['parkamount'],
  )
  const shared = reuse(p, 'parkamount')
  assert.deepEqual(itemFor(shared).session.facts, { vehicle: 'car' })
  const edited = respond(editFact(focusTopic(shared, 'parkamount'), 'vehicle'), 'vehicle', 'bike')
  assert.deepEqual(itemFor(edited, 'parkuse').session.facts, {})
})
test('別表第一は本文と別に保存。同じ計算結果でも原文、円換算、備考の変更を再現検査が検出する', async () => {
  const key = 'trafficOrder.17_3.1'
  const c = cite(key),
    table = c.relatedTable!
  assert.equal(table.lawId, c.lawId)
  assert.equal(table.revision, c.revision)
  assert.equal(cite('traffic.51_4.8').relatedTable, undefined)
  assert.equal(table.groups.length, 5)
  assert.equal(table.groups.flatMap((r) => r.vehicles).length, 15)
  const input = { vehicle: 'car', violation: 'parking' }
  assert.equal(decide('parkamount', { ...input, days: 3 }).status, 'invalid')
  assert.equal(
    decide('parkuse', { applicability: 'standard', history: 'none', orders: 2, vehicle: 'none' }).status,
    'invalid',
  )
  const result = await issue('parkamount', input, engineId)
  assert.equal(await replay(result, engineId), 'match')
  for (const field of ['yen', 'original', 'description', 'notes', 'sha256'] as const) {
    const log = structuredClone(result)
    const legal = log.record.citations.find((x) => x.key === key)!.relatedTable!
    if (field === 'yen') legal.groups[3].vehicles[1].yen++
    else if (field === 'original') legal.groups[2].vehicles[0].original = '二万円'
    else if (field === 'description') legal.groups[0].description = ''
    else legal[field] = ''
    assert.equal(await replay(log, engineId), 'modified')
    log.sha256 = await digest(log.record)
    assert.equal(await replay(log, engineId), 'mismatch')
  }
  table.groups[3].vehicles[1].yen = 1
  assert.equal(cite(key).relatedTable!.groups[3].vehicles[1].yen, 15000)
  assert.equal(decide('parkamount', input).values.yen, 15000)
})
