import test from 'node:test'
import assert from 'node:assert/strict'
import type { Facts } from '../src/engine.ts'
import { getRule, decide } from '../src/registry.ts'
import { issue, replay, digest } from '../src/receipt.ts'
import { cite } from '../src/source.ts'
import { creditsExamples } from '../src/examples/credits.ts'
import { creditFacts, creditReplies } from '../src/consult/credits.ts'
import { creditIds, driverPointChoices } from '../src/router/credits.ts'
import { replaceFact, acceptsText } from '../src/consult/fields.ts'
import { readReply } from '../src/consult/reply.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { subjectJoin } from '../src/consult/subject-details.ts'
import { creditsExamples as compound, creditsJourneys } from '../checks/credits-consult.ts'
import { inspectQuestion } from '../checks/compound-report.ts'

const ids = (s: string) => topicsFor(s).topics.map((x) => x.id)
const own = (s: string) => ids(s).filter((k) => creditIds.has(k))
const check = 'pointcarry',
  letter = 'pointnotice',
  doc = 'pointdoc'
const facts = (key: string, q: string) => creditFacts(key, q)
const base = {
  creditGoal: 'pair',
  creditScope: 'simple',
  creditAfter: 'middle',
  creditBefore: 'clear',
  creditOld: 2,
  creditNew: 3,
}
test('60件の入力・条文・判断・証明書の区別を固定し、打ち直したログも拒否する', async () => {
  assert.equal(creditsExamples.length, 60)
  for (const example of creditsExamples) {
    const receipt = await issue(example.rule, example.facts, 'test', example.id)
    const d = receipt.record.decision
    assert.equal(await replay(receipt, 'test'), 'match', example.id)
    assert.equal(d.status, example.status, example.id)
    assert.deepEqual(d.values, example.expected, example.id)
    assert.equal(receipt.record.schedule, undefined)
    const primary = getRule(example.rule)!.primary
    assert.ok(d.refs.includes(primary), example.id)
    if (example.rule === doc && d.status === 'calculated') {
      const expected: Record<string, string> = {
        current: '累積点数等証明書',
        history: '運転記録証明書',
        clear: '無事故・無違反証明書',
        both: '累積点数等証明書 と 運転記録証明書',
      }
      assert.equal(d.headline, expected[example.facts.creditRecord])
    }
  }
  const r = await issue(check, base, 'test')
  r.record.decision.values.creditTotal = 5
  assert.equal(await replay(r, 'test'), 'modified')
  r.sha256 = await digest(r.record)
  assert.equal(await replay(r, 'test'), 'mismatch')
  const s = await issue(letter, { creditNotice: 'case', creditHistory: 'once', noticeTotal: 3 }, 'test')
  s.record.decision.steps[0].refs[0] = 'traffic.7.1'
  s.sha256 = await digest(s.record)
  assert.equal(await replay(s, 'test'), 'mismatch')
  assert.match(
    cite('safetyCenterRules.8.1').text,
    /前歴がない者 ｜ 四点又は五点\n前歴が一回である者 ｜ 二点又は三点/,
  )
  assert.match(cite('safetyCenterRules.9.1').text, /累積点数等/)
})
test('3か月、1年、前2年、前回3点の境界で条件を一つずつ変更する', () => {
  for (const count of [0, 1, 2, 3, 4, 11, 12, 13, 23, 24, 35, 36, 37]) {
    const answer = readReply(getRule(check)!, 'creditAfter', {}, count + 'か月')
    const creditAfter = count < 3 ? 'early' : count < 12 ? 'middle' : 'year'
    assert.deepEqual(answer, { kind: 'answer', value: creditAfter })
    for (const old of [1, 2, 3, 4, 5])
      for (const next of [1, 2, 3, 4, 5])
        for (const years of ['clear', 'short']) {
          const f = { ...base, creditOld: old, creditNew: next, creditAfter }
          const resolved: Facts = { ...f }
          for (const k of getRule(check)!.inactive!(f)) delete resolved[k]
          if (resolved.creditBefore) resolved.creditBefore = years
          const d = decide(check, resolved)
          const extra = count >= 12 || (count >= 3 && old <= 3 && years === 'clear') ? 0 : old
          assert.equal(d.values.creditedOld, extra)
          assert.equal(d.values.creditTotal, next + extra)
          assert.match(d.detail, /違反歴/)
        }
  }
  for (const before of ['break', 'special']) {
    const d = decide(check, { creditGoal: 'prior', creditScope: before })
    assert.equal(d.status, 'review')
    assert.match(d.steps.at(-1)!.detail, /講習/)
    assert.deepEqual(d.values, {})
  }
})
test('前歴と点数の正確な4通りだけに通知する。違反回数だけで決めない', () => {
  const yes = []
  for (const creditHistory of ['none', 'once'])
    for (let noticeTotal = 1; noticeTotal < 100; noticeTotal++) {
      const d = decide(letter, { creditNotice: 'case', creditHistory, noticeTotal })
      if (d.status === 'met') yes.push([creditHistory, noticeTotal])
      else assert.equal(d.status, 'unmet')
    }
  assert.deepEqual(yes, [
    ['none', 4],
    ['none', 5],
    ['once', 2],
    ['once', 3],
  ])
  for (const q of [
    '違反1回。累積点数通知書は来ますか',
    '昨年1回事故を起こして累積点数は3点。はがきの対象？',
    '前歴なしと前歴1回の両方を比較。通知書の対象？',
  ]) {
    assert.equal(facts(letter, q).creditHistory, undefined, q)
  }
  assert.deepEqual(facts(letter, '前歴１回で今回は２点です。累積点数通知書の対象ですか？'), {
    creditNotice: 'case',
    creditHistory: 'once',
  })
})
test('不要になった回答を画面では消し、JSONでの残存は入力エラーにする', () => {
  const rule = getRule(check)!
  const year = replaceFact(rule, base, 'creditAfter', 'year')
  assert.equal(year.facts.creditBefore, undefined)
  assert.equal(decide(check, year.facts).values.creditTotal, 3)
  assert.equal(decide(check, { ...base, creditAfter: 'year' }).status, 'invalid')
  const held = replaceFact(rule, base, 'creditScope', 'break')
  assert.deepEqual(held.facts, { creditGoal: 'pair', creditScope: 'break' })
  const prior = replaceFact(rule, base, 'creditGoal', 'prior')
  assert.equal(prior.facts.creditNew, undefined)
  const p = replaceFact(
    getRule(letter)!,
    { creditNotice: 'case', creditHistory: 'none', noticeTotal: 4 },
    'creditHistory',
    'unknown',
  )
  assert.equal(p.facts.noticeTotal, undefined)
  assert.equal(decide(letter, p.facts).status, 'review')
})

test('日本語の短い回答と構造化した数値を区別する。不明と先送りも区別する', () => {
  for (const [key, dict] of Object.entries(creditReplies)) {
    const [id, field] = key.split('.')
    const rule = getRule(id)!
    assert.equal(acceptsText(rule.fields[field], field, rule), true, key)
    for (const [value, answers] of Object.entries(dict))
      for (const text of answers) {
        assert.deepEqual(readReply(rule, field, {}, text), { kind: 'answer', value }, key + ' ' + text)
        assert.equal(readReply(rule, field, {}, text + 'とは言っていない').kind, 'error', key + ' ' + text)
      }
    assert.equal(readReply(rule, field, {}, 'あとで').kind, 'skip', key)
  }
  const rule = getRule(letter)!
  for (const text of ['2', '2点', '二点', '２点'])
    assert.deepEqual(readReply(rule, 'noticeTotal', {}, text), { kind: 'answer', value: 2 })
  for (const noticeTotal of [null, undefined, ''])
    assert.equal(
      decide(letter, { creditNotice: 'case', creditHistory: 'none', noticeTotal }).status,
      'missing',
    )
  for (const noticeTotal of ['2', '２', [], 0, -1, 1.5, 100])
    assert.equal(
      decide(letter, { creditNotice: 'case', creditHistory: 'none', noticeTotal }).status,
      'invalid',
    )
  for (const input of [
    '1年未満',
    '3か月以上',
    '91日',
    '89日',
    '約3か月',
    '2.9か月',
    '2か月か3か月',
    '2026年5月1日',
  ]) {
    assert.equal(readReply(getRule(check)!, 'creditAfter', {}, input).kind, 'error', input)
  }
  assert.deepEqual(readReply(getRule(check)!, 'creditAfter', {}, '分からない'), {
    kind: 'answer',
    value: 'unknown',
  })
  assert.deepEqual(readReply(getRule(letter)!, 'creditHistory', {}, '前歴は2回'), {
    kind: 'answer',
    value: 'more',
  })
})
test('5つの候補は選んだ目的にだけ進む。元の曖昧な文から別の相談を生成しない', () => {
  const expected = [
    [check, { creditGoal: 'guide' }],
    [check, { creditGoal: 'pair' }],
    [doc, { creditRecord: 'current' }],
    [doc, { creditRecord: 'history' }],
    [letter, { creditNotice: 'letter' }],
  ] as const
  for (const q of [
    '免許の点数について教えて',
    '運転免許証の点数は？',
    '2点は3ヶ月で消える？',
    '違反点数って？',
  ]) {
    driverPointChoices.forEach(([, intent], i) => {
      const prepared = intent + subjectJoin + q
      const [id, answer] = expected[i]
      assert.deepEqual(ids(prepared), [id], prepared)
      assert.deepEqual(facts(id, prepared), answer, prepared)
    })
  }
})
test('期間・照会・通知が各単独で選ばれ、紛失や違反料金と混ざらない', () => {
  for (const [id, questions] of [
    [
      check,
      [
        '交通違反の点数はいつ消える？',
        '免許の違反点数の累積は何年分',
        '点数は加点制？減点制？運転免許です',
        '免許の減点は何年でなくなる？',
        '免許の持ち点は何点？',
        '運転免許の3ヶ月ルールって何?',
        '前の違反が3点です。1年無事故無違反なら加算されない？',
        '違反で点数がつくと何年後に消える？',
        '普通車の信号無視で違反点数2点です、3ヶ月で消えますか？',
        'スピード違反の点数が消えるのはいつ？',
        '信号無視の点数はいつ消える？',
        '一時不停止の点数がリセットされるのは？',
        '普通車の違反点数は前回3点。その後3か月間無事故無違反。リセットされましたか',
        '前回4点です。3か月でリセット？',
        '違反点数は減点方式ですか',
      ],
    ],
    [
      doc,
      [
        '違反点数を調べたい',
        '自分の違反点数を調べたい',
        '今の違反点数の調べ方を知りたい',
        '運転免許で現在何点かを確認したい',
        '運転記録証明書は何年分？',
        '違反点数が何点あるのかどこで確認できます？',
        '免許の累積点数ってどこでわかるの',
        '累積点数が0点かどうか調べたい',
        '累積点数等証明書とは？',
        '自分の違反歴を調べる方法',
        '無事故・無違反証明書に何が書かれているの？',
        '今の点数を知りたい。免許の番号を入れたら見られますか',
        '運転記録証明書と累積点数等証明書の違いは？',
        '免許を返納した。違反歴を証明したい',
      ],
    ],
    [
      letter,
      [
        '累積点数通知書が届いた',
        '違反点数のはがきが来た。対応は？',
        '前歴1回で累積2点です。点数通知書の対象？',
        '行政処分の前歴が1回。今回は2点です。通知書の対象になります？',
        '点数のはがきが来た。無視していい？',
        '累積4点で通知ハガキの対象ですか？',
        '免許の点数の累積通知書が届きました。どうすれば',
      ],
    ],
  ] as const)
    for (const q of questions) assert.deepEqual(ids(q), [id], q)
})
test('他の分野の点数、本人照会でない違反額、別の期限、処分自体の照会に加算を当てない', () => {
  const outside = [
    '誰が免許の技能試験の点数を採点しますか',
    '自動車学校の卒業検定の減点はいつリセット？',
    '学科試験の点数を確認',
    '免許の試験の点数はいつ消える？',
    '診療報酬の点数を計算して',
    '医療点数は何年有効？',
    '保険点数を調べたい',
    '介護報酬の累積点数は何年で消える？',
    '免許のためのテストの点数を調べたい',
    'クレジットカードのポイントはいつ失効？',
    'アカウントの違反点数はいつリセット？',
    'フリマの違反点数を調べたい',
    'ゲームの減点はいつ回復？',
    '会員の累積点数の調べ方',
    '会社の人事評価の累積点数はいつリセット？',
    '建設業の違反点数の計算方法',
    '運送会社の違反点数の累積期間',
    '医師免許の処分の点数を調べる方法',
    '宅建の免許の点数制度',
    '野球の点数は何点？',
    '運転免許の点数の英訳',
    '点数のはがきの翻訳',
    '米国の免許の違反点数は何年でリセット？',
    '韓国で違反点数はいつ消える？',
    '外国での交通違反の点数は加算されるのか',
    '自転車の信号無視でも点数はいつ消える？',
    '自分の車で速度超過すると何点？',
    '自分が一時停止を無視した時の点数は？',
    '今日の駐車違反で何点ですか？',
    '普通車で信号無視は何点？',
    '一時停止違反の点数を調べたい',
    '普通車の信号無視の違反点数は何点？',
    '自転車の青切符の違反点数は何点？',
    '青きっぷの違反点数って何点ですか？',
    '赤キップでの違反点数が何点か教えて',
    '自転車のながらスマホの違反点数は何点？',
    '携帯電話使用等（保持）の違反点数は何点？',
    '前歴が1回。免停まであと何点？',
    '違反点数が残ると免許更新の講習は何時間？',
    '免停期間はいつ終わる？累積6点',
    '免許返納後の本人確認書類を作りたい',
    '運転経歴証明書とは？',
    '交通事故証明書の取り方を教えて',
    '違反点数を取り消したい',
    '違反者講習のはがきが届いた。累積点数は6点です',
    '信号無視の点数と反則金。納付はいつまで？',
    'スピード違反の点数と反則金の納期限はいつまで？',
    '年収5000万税金の計算方法と信号無視の点数',
    '免許更新日の確認方法と交通違反の点数',
    '普通車の一時停止違反は何点？ゴールド免許はいつ戻るの？',
    '免許更新の手続きはいつまで？違反点数は何点必要？',
  ]
  for (const q of outside) assert.deepEqual(own(q), [], q)
})

test('点数に関する期限だけを青切符の期限や督促に結びつけず、両方求められたら両方残す', () => {
  const q = '青切符が来た。違反点数の有効期限は？'
  assert.deepEqual(ids(q), [check])
  assert.ok(!guidesFor(q).some((g) => g.id === 'road-payment'))
  for (const order of [
    ['青切符の納付期限は？', '違反点数の有効期限は？'],
    ['免許の点数の期限と', '反則金の納付期限'],
  ]) {
    assert.deepEqual(ids(order.join('')).sort(), [check, 'ticketdays'])
  }
  assert.ok(!guidesFor('信号無視の反則金はいくら？').some((g) => g.id === 'driver-notice'))
  assert.ok(guidesFor('信号無視の青切符を無視したら？').some((g) => g.id === 'driver-notice'))
  assert.deepEqual(ids('免許証をなくしたので再交付したい。違反点数は何年でなくなる？'), ['licreissue', check])
  assert.deepEqual(ids('免許が失効していました。点数は累積される？'), [check])
})
test('複数候補・否定・期間不明は仮定せず、入力した年収や累積を個別点数に流用しない', () => {
  for (const q of [
    '前回2点ではなく3点。今回は1点。合計何点？',
    '前回約2点、今回3点。交通違反の合計は？',
    '前回は2点か3点、今回2点の合計は？',
    '前回2点、前回3点。違反点数はいつリセット？',
    '前回2.5点、今回3点なら合計何点？',
  ]) {
    assert.equal(facts(check, q).creditOld, undefined, q)
  }
  for (const v of ['3か月くらい', 'およそ90日', '1年未満', '3か月以上', '2か月と30日', '12月末']) {
    assert.equal(
      facts(check, '前回2点。その後' + v + 'が経過。違反点数はいつ消えますか').creditAfter,
      undefined,
      v,
    )
  }
  for (const v of ['5,000万円', '5000万円', '５０００万', '五千万円']) {
    assert.deepEqual(
      facts(
        check,
        '運転免許で前回3点。その後1年無事故無違反で今回2点。合計何点？それと年収' + v + 'の税金の内訳',
      ),
      { creditGoal: 'pair', creditOld: 3, creditAfter: 'year', creditNew: 2 },
    )
  }
  assert.equal(facts(letter, '前回2点、今回3点。前歴なし。点数通知書の対象になる？').noticeTotal, undefined)
  assert.deepEqual(facts(check, '違反点数は前回3点です。前回から3ヶ月経過で点数は合算されない？'), {
    creditGoal: 'prior',
    creditOld: 3,
    creditAfter: 'middle',
  })
})
test('38件の複合例と80論点。年収、違反名、前歴、合計点を区別する', () => {
  assert.equal(compound.length, 38)
  assert.equal(creditsJourneys.length, 38)
  assert.equal(compound.flatMap((c) => c.expected).length, 80)
  let fields = 0,
    fill = 0
  for (const c of compound) {
    const result = inspectQuestion(c)
    assert.equal(result.match, true, c.question)
    fields += result.fieldChecks.length
    fill += result.fieldChecks.filter((x) => x.expected !== null).length
  }
  assert.deepEqual([fields, fill], [258, 116])
})
