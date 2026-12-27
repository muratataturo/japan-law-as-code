import test from 'node:test'
import assert from 'node:assert/strict'
import { fieldError, type Facts } from '../src/engine.ts'
import { rules, getRule, decide } from '../src/registry.ts'
import { unreachableInputs } from './inactive-cases.ts'
import { examples } from '../src/examples/index.ts'
import { answer, ask, progress, proposals, start } from '../src/consult/dialog.ts'
import { formatValue, japanDay, optionsFor } from '../src/consult/options.ts'
import { promptFor } from '../src/consult/prompts.ts'
import { readReply } from '../src/consult/reply.ts'
import { outside, complex } from '../checks/questions.ts'

const today = '2026-12-18'
const spec = (id: string) => getRule(id)!
const read = (id: string, k: string, s: string, f: Facts = {}) => readReply(spec(id), k, f, s, today)

test('相談では明示された数値を取り出し、不足した項目に進む。テーマが複数なら質問を分ける', () => {
  for (const [s, id, expected, next] of [
    ['８時間働いて休憩は４５分、足りる？', 'break', { work: 480, rest: 45 }, 'applicability'],
    ['八時間働きました。四十五分の休憩で足りる？', 'break', { work: 480, rest: 45 }, 'applicability'],
    ['昨日8時間働いて30分休憩してた', 'break', { work: 480, rest: 30 }, 'applicability'],
    ['実働8時間1分です。休憩は足りますか？', 'break', { work: 481 }, 'rest'],
    ['休憩は必要？', 'break', {}, 'work'],
    ['年収700万円の所得税は？', 'income', {}, 'taxable'],
    ['課税所得が700万円です。所得税は？', 'income', { taxable: 7000000 }, 'applicability'],
    [
      '東京都で働いています。時給1200円は最低賃金を満たす？',
      'wage',
      { prefecture: '東京都', hourly: 1200 },
      'day',
    ],
    ['元本50万円、年利18%で借りても大丈夫？', 'interest', { principal: 500000, rate: 1800 }, 'kind'],
    ['2026年9月22日は祝日？', 'holiday', { day: '2026-09-22' }, undefined],
  ] as const) {
    const a = ask(s)
    assert.equal(a.kind, 'dialog', s)
    assert.equal(a.session.rule.id, id, s)
    assert.deepEqual(a.session.facts, expected, s)
    assert.equal(progress(a.session).key, next, s)
    assert.ok(!('applicability' in a.session.facts))
  }
  for (const s of [
    '8時間か9時間働き、休憩は30分',
    '実働8時間ではなく7時間。休憩は？',
    '休憩込みで8時間働いた',
    '8時間働き、残業1時間。休憩45分',
    '7.5時間勤務、休憩は何分',
  ])
    assert.deepEqual(proposals(spec('break'), s), {}, s)
  for (const s of outside) {
    const a = ask(s)
    assert.equal(a.kind, 'choose', s)
    assert.equal(a.matches.length, 0)
  }
  for (const [s, ids] of complex) {
    const a = ask(s)
    assert.equal(a.kind, 'choose', s)
    assert.ok(ids.every((id) => a.matches.some((x) => x.id === id)))
  }
})

test('都道府県の正式名・略称を区別し、複数地域や住所から適用先を補わない', () => {
  const r = spec('wage')
  const field = r.fields.prefecture
  assert.equal(field.type, 'choice')
  for (const name of Object.keys(field.choices)) {
    for (const text of [name, name.replace(/[都府県]$/, '')]) {
      assert.equal(proposals(r, text + 'で働く場合の最低賃金は？').prefecture, name)
      assert.deepEqual(read('wage', 'prefecture', text + 'です'), { kind: 'answer', value: name })
    }
  }
  for (const s of [
    '京都と東京で勤務',
    '東京に在住',
    '派遣で大阪で勤務',
    '大阪から京都に通勤',
    '在宅勤務で東京都の事業所',
  ])
    assert.equal(proposals(r, s).prefecture, undefined, s)
})

test('全テーマを名前で指定でき、全項目の問い・入力例・単位が宣言と一致する', () => {
  for (const r of rules) {
    const chosen = ask(r.name)
    assert.equal(chosen.kind, 'dialog', r.name)
    assert.equal(chosen.session.rule.id, r.id)
    for (const [key, field] of Object.entries(r.fields)) {
      const label = r.id + '.' + key
      assert.notEqual(promptFor(r, key, {}), field.label + 'を教えてください。', label)
      const options = optionsFor(r, key, {}, today)
      if (key !== 'born' && key !== 'workerBirth') assert.ok(options.length > 0, label)
      assert.equal(new Set(options.map((x) => x.value)).size, options.length, label)
      for (const { value, label: text } of options) {
        assert.equal(fieldError(field, value), undefined, label)
        assert.deepEqual(read(r.id, key, text), { kind: 'answer', value }, label + ' ' + text)
      }
    }
  }
})

test('入力例から回答する全経路で、元の判定と一致するか安全な保留になる', () => {
  let coverage = 0
  for (const e of examples) {
    const r = spec(e.rule)
    const expected = decide(e.rule, e.facts)
    const base = start(r, '', e.facts)
    assert.deepEqual(progress(base).decision, expected, e.id)
    if (expected.status === 'invalid') {
      assert.equal(progress(base).stage, 'question', e.id)
      assert.ok(expected.fieldsToCheck?.includes(progress(base).key), e.id)
      const stale = unreachableInputs.get(e.id)
      if (stale) {
        let walk = start(r)
        const asked: string[] = []
        for (let n = 0; n <= Object.keys(r.fields).length; n++) {
          const step = progress(walk)
          if (step.stage !== 'question') break
          assert.ok(!asked.includes(step.key) && !stale.hidden.includes(step.key), e.id + ' ' + step.key)
          asked.push(step.key)
          assert.ok(Object.hasOwn(e.facts, step.key), e.id)
          walk = answer(walk, step.key, e.facts[step.key])
        }
        assert.deepEqual(
          Object.keys(e.facts).filter((k) => !asked.includes(k)),
          stale.hidden,
          e.id,
        )
        assert.deepEqual(walk.facts, Object.fromEntries(asked.map((k) => [k, e.facts[k]])), e.id)
        const live = progress(walk)
        assert.equal(live.stage, stale.status === 'review' ? 'review' : 'ready', e.id)
        assert.equal(live.decision.status, stale.status, e.id)
        assert.deepEqual(live.decision.values, stale.values, e.id)
        continue
      }
      // For other invalid records the error must be reachable in a fresh session.
      // A malformed field skipped by an early review belongs in an engine test.
      let walk = start(r)
      for (let turn = 0; ; turn++) {
        const step = progress(walk)
        assert.ok(
          turn <= Object.keys(r.fields).length && step.stage === 'question',
          e.id + ' did not block in Ask',
        )
        if (step.decision.status === 'invalid') break
        const v = e.facts[step.key]
        if (v !== undefined && fieldError(r.fields[step.key], v)) break
        walk = answer(walk, step.key, v)
      }
      continue
    }
    let session = start(r)
    for (let i = 0; i <= Object.keys(r.fields).length; i++) {
      const { key, stage } = progress(session)
      if (stage !== 'question') break
      assert.ok(i < Object.keys(r.fields).length, e.id + ' did not terminate')
      const v = e.facts[key]
      if (v !== undefined) {
        const label = formatValue(r.fields[key], v)
        assert.deepEqual(
          read(e.rule, key, label, session.facts),
          { kind: 'answer', value: v },
          e.id + ' ' + key + ' ' + label,
        )
        coverage++
      }
      session = answer(session, key, v)
    }
    const { stage, decision } = progress(session)
    assert.equal(decision.status, e.status, e.id)
    if (expected.status === 'missing') assert.equal(stage, 'paused', e.id)
    else if (expected.status === 'review') assert.equal(stage, 'review', e.id)
    else {
      assert.equal(stage, 'ready', e.id)
      assert.deepEqual(decision, expected, e.id)
    }
  }
  assert.ok(coverage > 500)
})

test('回答の言い回しを単位ごとに解釈し、桁、日付、上限と複数の候補を検査する', () => {
  for (const [id, key, s, value] of [
    ['break', 'work', '７時間半です', 450],
    ['break', 'work', '7.5時間', 450],
    ['break', 'rest', '休憩は四十五分でした。', 45],
    ['break', 'rest', '休憩なし', 0],
    ['break', 'rest', '１時間休みました', 60],
    ['break', 'rest', '30', 30],
    ['leave', 'months', '1年6ヶ月', 18],
    ['leave', 'months', '半年', 6],
    ['leave', 'days', '三日です', 3],
    ['notice', 'notice', '即日', 0],
    ['notice', 'notice', '7日前', 7],
    ['income', 'taxable', '７００万５０００円です', 7005000],
    ['income', 'taxable', '1億2,345万円', 123450000],
    ['wage', 'hourly', '時給1,200円でした', 1200],
    ['interest', 'rate', '年率14.60%', 1460],
    ['interest', 'rate', '1000bp', 1000],
    ['inheritance', 'spouse', 'います', 'yes'],
    ['holiday', 'day', '2024年2月29日', '2024-02-29'],
    ['holiday', 'day', '2026/9/22', '2026-09-22'],
    ['holiday', 'day', '昨日です', '2026-12-17'],
    ['election', 'born', '2002-02-03', '2002-02-03'],
  ] as const)
    assert.deepEqual(read(id, key, s), { kind: 'answer', value }, s)
  assert.equal(japanDay(new Date('2026-12-31T14:59:59Z')), '2026-12-31')
  assert.equal(japanDay(new Date('2026-12-31T15:00:00Z')), '2027-01-01')
  for (const [id, key, texts] of [
    [
      'break',
      'work',
      [
        '8時間70分',
        '８時間半３０分',
        '1.01時間',
        '8 0',
        '1e2',
        '（8時間）',
        '25時間',
        '8時から5時',
        '8時間30分か9時間',
        'ー1',
      ],
    ],
    [
      'break',
      'rest',
      [
        '45分くらい',
        '30〜45分',
        '30分ではなく45分',
        '0.1分',
        '99分と60分',
        '0分じゃない',
        '8時間働いた',
        '昨日は45分、今日は30分',
      ],
    ],
    [
      'income',
      'taxable',
      ['年収500万円', '1万00000円', '年収1,000,000円', '1.23万円', '1,00円', '約500万円', '1億-1万'],
    ],
    [
      'holiday',
      'day',
      ['2026/2/29', '2026年4月31日', '2026-2/3', '2月11日', '来週の火曜', '2025-01-01と2026-02-01'],
    ],
    ['interest', 'rate', ['14.001%', '1460', '1.2.3', '1e3%', '年14%と15%']],
    ['income', 'applicability', ['はい', 'standard', '1', 'たぶん', '__proto__']],
  ] as const)
    for (const s of texts) assert.equal(read(id, key, s).kind, 'error', s)
})

test('未回答をゼロで埋めず、保留・組み合わせの修正・単位の変更を区別する', () => {
  let s = start(spec('break'), '実働8時間1分、休憩は？')
  assert.equal(read('break', 'rest', 'わかりません').kind, 'skip')
  s = answer(s, 'rest')
  assert.equal(progress(s).key, 'applicability')
  s = answer(s, 'applicability', 'standard')
  assert.equal(progress(s).stage, 'paused')
  assert.equal(s.facts.rest, undefined)
  s = answer(s, 'rest', 0)
  assert.equal(progress(s).stage, 'ready')
  assert.equal(progress(s).decision.values.shortfall, 60)
  s = answer(s, 'work', 1440)
  s = answer(s, 'rest', 60)
  assert.equal(progress(s).decision.status, 'invalid')
  s = answer(s, 'work', 480)
  assert.equal(progress(s).decision.status, 'met')
  assert.deepEqual(s.proposed, [])
  s = answer(s, 'work')
  assert.ok(!Object.hasOwn(s.facts, 'work'))
  s = answer(s, 'applicability', 'review')
  assert.equal(progress(s).stage, 'review')
  assert.equal(progress(answer(start(spec('cooling')), 'method', 'online')).stage, 'review')
  assert.equal(progress(answer(start(spec('mail-return')), 'terms', 'terms')).stage, 'review')
  assert.throws(() => answer(s, 'rest', -1))
  assert.throws(() => answer(s, '__proto__', 1))
  for (const [id, k, a, b, dependent] of [
    ['period', 'unit', 'weeks', 'days', 'amount'],
    ['leave', 'period', 'annual', 'weekly', 'days'],
    ['registry', 'event', 'birth', 'death', 'on'],
  ] as const) {
    const t = start(spec(id), '', { [k]: a, [dependent]: id === 'registry' ? today : 3 })
    assert.equal(answer(t, k, a).facts[dependent], t.facts[dependent])
    assert.equal(answer(t, k, b).facts[dependent], undefined)
    assert.equal(answer(t, k).facts[dependent], undefined)
  }
})

test('入力例は決め打ちせず、期間・出席数・金額の上限を使い分ける', () => {
  const picks = (id: string, key: string, facts: Facts) => optionsFor(spec(id), key, facts, today)
  const values = (id: string, key: string, facts: Facts) => picks(id, key, facts).map((o) => o.value)
  assert.deepEqual(values('break', 'rest', {}), [0, 30, 45, 60])
  assert.deepEqual(
    picks('break', 'rest', {}).map((o) => o.label),
    ['0分', '30分', '45分', '60分'],
  )
  assert.deepEqual(values('interest', 'balance', { kind: 'single' }), [0])
  assert.deepEqual(values('wage-conversion', 'excluded', { monthly: 6000 }), [0, 5000])
  assert.deepEqual(values('leave', 'days', { period: 'weekly' }), [3, 4, 5])
  assert.deepEqual(values('leave', 'days', { period: 'annual' }), [100, 150, 200, 240])
  assert.deepEqual(values('leave', 'attended', { total: 0 }), [0])
  assert.deepEqual(values('leave', 'attended', { total: 92 }), [0, 80, 92])
  assert.deepEqual(values('leave', 'total', { months: 6 }), [60, 100, 120])
  assert.deepEqual(values('period', 'amount', { unit: 'days' }), [7, 14, 30])
  for (const unit of ['weeks', 'months', 'years', 'days']) {
    for (const { value, label } of picks('period', 'amount', { unit })) {
      assert.ok(/(?:週間|か月|年|日)$/.test(label))
      assert.deepEqual(read('period', 'amount', label, { unit }), { kind: 'answer', value })
    }
  }
  for (const [id, key, limit] of [
    ['quorum', 'present', 'seats'],
    ['repass', 'yes', 'present'],
    ['amendment', 'upperYes', 'upper'],
    ['amendment', 'lowerYes', 'lower'],
    ['stock', 'attending', 'total'],
    ['stock', 'votes', 'attending'],
    ['wage-conversion', 'excluded', 'monthly'],
    ['leave', 'attended', 'total'],
  ] as const) {
    for (const bound of [0, 1, 2, 3, 4, 5, 10, 100, 120, 365]) {
      const got = values(id, key, { [limit]: bound })
      assert.ok(
        got.every((x) => typeof x === 'number' && x <= bound),
        id + '.' + key,
      )
      assert.equal(got.length, new Set(got).size)
    }
  }
})

test('日付候補は日本日付を基準に重複を除き、生年月日を推測しない', () => {
  const get = (id: string, key: string, facts: Facts) => optionsFor(spec(id), key, facts, '2024-03-01')
  assert.deepEqual(get('election', 'born', {}), [])
  assert.deepEqual(
    get('wage', 'day', {}).map((o) => o.value),
    ['2024-03-01', '2024-02-29', '2024-02-28'],
  )
  assert.deepEqual(get('appeal', 'learned', { made: '2024-03-01' })[0], {
    value: '2024-03-01',
    label: '処分と同じ日',
  })
  assert.deepEqual(
    get('suit', 'learned', { made: '2024-02-29' }).map((o) => o.value),
    ['2024-02-29', '2024-03-01', '2024-02-28'],
  )
  assert.deepEqual(get('cooling', 'sent', { start: '2024-02-12' })[0], {
    value: '2024-02-12',
    label: '起算日と同じ日',
  })
  assert.deepEqual(get('cooling', 'sent', { start: '2024-02-31' }), get('cooling', 'sent', {}))
})
