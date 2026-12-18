import assert from 'node:assert/strict'
import test from 'node:test'
import { ask, progress, proposals } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { getRule } from '../src/registry.ts'
import { type Facts, fieldError } from '../src/engine.ts'

const today = '2024-03-01'
function propose(id: string, text: string) {
  const r = getRule(id)!
  const values = proposals(r, text, today)
  for (const [key, value] of Object.entries(values)) {
    assert.equal(fieldError(r.fields[key], value), undefined, id + '.' + key + ' ' + text)
    assert.ok(!['applicability', 'doctor', 'request', 'terms', 'consent'].includes(key), key)
  }
  return values
}

test('必要な時間や希望は未回答のまま。明記した休憩、取れなかった休憩、希望を区別する', () => {
  for (const [work, minutes] of [
    ['6時間', 360],
    ['7時間半', 450],
    ['８時間', 480],
    ['八時間一分', 481],
    ['9時間', 540],
  ] as const) {
    for (const start of ['実働' + work, work + '働きました', '今日は' + work + '勤務']) {
      for (const [rest, duration] of [
        ['15分', 15],
        ['三十分', 30],
        ['４５分', 45],
        ['1時間', 60],
        ['一時間半', 90],
      ] as const) {
        for (const question of [
          '休憩は' + rest + '必要ですか？',
          rest + 'の休憩が必要？',
          '休憩を' + rest + 'は取りたいです',
          '休憩' + rest + 'が義務ですか',
          '休憩は' + rest + '取れますか？',
          '休憩' + rest + 'を取れなかった',
          '休憩は' + rest + '取るべき？',
        ]) {
          const text = start + '。' + question
          assert.deepEqual(propose('break', text), { work: minutes }, text)
        }
        for (const report of [
          '休憩は' + rest + 'でした',
          rest + 'の休けいを取りました',
          rest + 'しか休めなかった',
          '昼休みは' + rest + 'しか取れませんでした',
        ]) {
          const text = start + '、' + report
          assert.deepEqual(propose('break', text), { work: minutes, rest: duration }, text)
        }
      }
      for (const report of [
        '休憩を取れませんでした。',
        '休憩はゼロです',
        '休憩なし',
        '休憩が全く取れなかった',
      ]) {
        const text = start + '。' + report
        assert.deepEqual(propose('break', text), { work: minutes, rest: 0 }, text)
      }
    }
  }
})

test('話し言葉からテーマを選び、判定に必要な残りの項目だけを尋ねる', () => {
  const rows: [string, string, Facts, string][] = [
    ['バイトで8時間働きました。休みは何分取れますか', 'break', { work: 480 }, 'rest'],
    ['8時間働いて30分しか休めなかった', 'break', { work: 480, rest: 30 }, 'applicability'],
    ['仕事で八時間勤務して、45分の休けいを取りました', 'break', { work: 480, rest: 45 }, 'applicability'],
    ['8時間働いたら、1時間の休憩が必要？', 'break', { work: 480 }, 'rest'],
    ['時給1200円で東京で働いています。違法ですか？', 'wage', { hourly: 1200, prefecture: '東京都' }, 'day'],
    [
      '東京でバイトしていて、時給は1,200円です。大丈夫？',
      'wage',
      { prefecture: '東京都', hourly: 1200 },
      'day',
    ],
    [
      '勤続6か月、週3日・週20時間です。有給は何日もらえる？',
      'leave',
      { months: 6, days: 3, period: 'weekly', minutes: 1200 },
      'total',
    ],
    ['入社して半年です。年休は何日？', 'leave', { months: 6 }, 'total'],
    ['産後43日目。仕事に戻れますか？', 'postpartum', { day: 43 }, 'request'],
    ['元本が50万円で年利18パーセントは大丈夫ですか', 'interest', { principal: 500000, rate: 1800 }, 'kind'],
    ['訪問販売でクーリングオフしたい', 'cooling', { method: 'door' }, 'applicability'],
    ['電話勧誘販売で契約。クーリングオフしたい', 'cooling', { method: 'phone' }, 'applicability'],
  ]
  for (const [q, id, facts, key] of rows) {
    const out = ask(q)
    assert.equal(out.kind, 'dialog', q)
    assert.equal(out.session.rule.id, id, q)
    assert.deepEqual(out.session.facts, facts, q)
    assert.deepEqual(new Set(out.session.proposed), new Set(Object.keys(facts)))
    assert.equal(progress(out.session).key, key, q)
  }
})

test('支給日・居住地・相対日の衝突や曖昧な条件を補わない', () => {
  for (const [q, day] of [
    ['昨日は祝日？', '2024-02-29'],
    ['本日は祝日ですか', '2024-03-01'],
    ['明日は祝日？', '2024-03-02'],
    ['一昨日は祝日？', '2024-02-28'],
    ['昨日と今日は祝日？', undefined],
    ['昨日か2025年2月4日は？', undefined],
    ['明後日は祝日？', undefined],
  ])
    assert.equal(propose('holiday', q!).day, day, q)
  assert.deepEqual(propose('wage', '今日、東京で時給1,200円で働きました。最低賃金は満たす？'), {
    hourly: 1200,
    prefecture: '東京都',
    day: today,
  })
  for (const q of [
    '今日の給与の時給は1200円',
    '支給日は2024年3月1日です',
    '給料日が昨日、働いたのはいつか忘れた',
    '明日が改定日です。昨日働きました',
    '昨日と今日勤務しました',
  ])
    assert.equal(propose('wage', q).day, undefined, q)
  for (const q of [
    '東京に住んでいます',
    '勤務先は東京と京都です',
    '東京で在宅勤務',
    '東京で勤務していたが大阪に転勤',
  ])
    assert.equal(propose('wage', q).prefecture, undefined, q)
  for (const q of [
    '訪問販売か通信販売のどちら？',
    '訪問販売に該当する？',
    '訪問販売ではなく電話勧誘販売です',
    '訪問販売のような気がするが、ネットで契約した',
  ])
    assert.deepEqual(propose('cooling', q), {}, q)
  for (const q of [
    '勤続1年ではなく半年',
    '週4日か週5日',
    '週2〜4日',
    '週20時間の予定',
    '週20時間と週30時間',
    '週3日を希望',
    '週3日は休みです',
    '有給を週に3日取れますか',
    '今週3日働いた',
    '来週は週20時間だけ働く',
    '週に20時間30分と15分の残業',
    '勤続1年6か月から2年',
  ])
    assert.deepEqual(propose('leave', q), {}, q)
  assert.deepEqual(propose('postpartum', '産後43日目か44日目に復帰できますか'), {})
  for (const q of [
    '時給1200円の求人の探し方',
    '時給1200円だと手取りはいくら？',
    '希望時給1200円という交渉は大丈夫？',
  ])
    assert.equal(ask(q).kind, 'choose', q)
})

test('追加質問への短い回答を解釈し、希望や単位の取り違えを受理しない', () => {
  for (const [id, k, s, value, facts] of [
    ['wage', 'day', '働いたのは昨日です', '2024-02-29', {}],
    ['wage', 'day', '2024年2月29日に勤務しました', '2024-02-29', {}],
    ['break', 'work', '8時間と1分', 481, {}],
    ['break', 'rest', '休憩は四十五分しか取れませんでした。', 45, {}],
    ['break', 'rest', '全く休めなかった', 0, {}],
    ['leave', 'months', '勤続半年です', 6, {}],
    ['leave', 'days', '週に3日', 3, { period: 'weekly' }],
    ['leave', 'minutes', '毎週20時間', 1200, {}],
    ['leave', 'days', '年間で150日です', 150, { period: 'annual' }],
    ['postpartum', 'day', '産後43日目です', 43, {}],
    ['interest', 'rate', '年利は18パーセントでした', 1800, {}],
  ] as const)
    assert.deepEqual(readReply(getRule(id)!, k, facts, s, today), { kind: 'answer', value }, s)
  for (const [id, k, s, facts] of [
    ['break', 'rest', '休憩は30分必要ですか', {}],
    ['break', 'rest', '1時間休みたい', {}],
    ['break', 'rest', '30分と15分しか取れなかった', {}],
    ['leave', 'days', '週に3日', { period: 'annual' }],
    ['leave', 'days', '年間200日', { period: 'weekly' }],
    ['interest', 'rate', '18パーセントか15パーセント', {}],
  ] as const)
    assert.equal(readReply(getRule(id)!, k, facts, s, today).kind, 'error', s)
})
