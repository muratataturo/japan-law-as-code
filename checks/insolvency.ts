import type { Facts } from '../src/engine.ts'
import type { Probe, Suite } from './scenarios.ts'
const flag = (x: boolean) => (x ? 'met' : 'unmet')
function employer(p: Probe) {
  for (const employment of ['worker', 'still', 'independent', 'other'])
    for (const business of ['yes', 'no', 'short', 'other'])
      for (const failure of ['court', 'recognized', 'pending', 'none', 'other']) {
        const state =
          employment === 'worker'
            ? business === 'yes'
              ? failure === 'none'
                ? 0
                : failure === 'court' || failure === 'recognized'
                  ? 1
                  : 2
              : business === 'other'
                ? 2
                : 0
            : employment === 'other'
              ? 2
              : 0
        p(
          { employment, business, failure },
          state === 2 ? 'review' : flag(state === 1),
          state === 2 ? {} : { covers: state },
        )
      }
}
function scale(p: Probe) {
  for (const [industry, staffLimit, capitalLimit] of [
    ['retail', 50, 5e7],
    ['wholesale', 100, 1e8],
    ['general', 300, 3e8],
    ['service', 100, 5e7],
  ] as const)
    for (let staff = 0; staff <= 320; staff++)
      for (const capital of [
        0, 1, 49999999, 50000000, 50000001, 99999999, 100000000, 100000001, 299999999, 300000000, 300000001,
        5000000000,
      ])
        for (const organization of ['owner', 'corporation', 'other']) {
          const f = { industry, staff, capital, organization }
          if (organization === 'other' && staff > staffLimit) {
            p(f, 'review')
            continue
          }
          const tooBig = staff > staffLimit && (organization === 'owner' || capital > capitalLimit)
          p(f, flag(!tooBig), { staffLimit, capitalLimit, covers: Number(!tooBig) })
        }
  p({ industry: 'other' }, 'review')
}
// Build an indexed calendar. Search by day within the chosen month instead
// of relying on JavaScript's normalization of invalid calendar dates.
const day = 86400000
const dates = Array.from({ length: (Date.UTC(2032, 0, 1) - Date.UTC(2020, 0, 1)) / day }, (_, i) =>
  new Date(Date.UTC(2020, 0, 1) + i * day).toISOString().slice(0, 10),
)
const months: number[][] = []
for (const [i, d] of dates.entries()) {
  if (d.endsWith('-01')) months.push([])
  months[months.length - 1].push(i)
}
function calendar(p: Probe, field: 'fundend' | 'fundwhen' | 'funditem') {
  for (let month = 24; month < 96; month++) {
    for (const [i, t] of months[month].entries()) {
      const prior = months[month - 6][i]
      if (field === 'fundwhen') {
        for (const filing of ['recognition', 'recognized', 'claim']) {
          const n = filing === 'recognition' ? 6 : 24
          const target = months[month + n]
          const through = i + 1 === months[month].length ? target.at(-1)! : (target[i] ?? target.at(-1)!)
          p({ filing, trigger: dates[t] }, 'calculated', {
            months: n,
            start: dates[t + 1],
            through: dates[through],
          })
        }
      } else if (field === 'fundend') {
        const first = prior
        for (const origin of ['deFacto', 'court', 'official']) {
          if (first === undefined) {
            p({ origin, petition: dates[t], left: dates[t] }, 'review')
            continue
          }
          const endMonth = months[month + 18]
          const last = (endMonth[i] ?? endMonth.at(-1)! + 1) - 1
          for (const [when, yes] of [
            [first - 1, 0],
            [first, 1],
            [t, 1],
            [last, 1],
            [last + 1, 0],
          ] as const)
            p({ origin, petition: dates[t], left: dates[when] }, flag(yes === 1), {
              covers: yes,
              start: dates[first],
              through: dates[last],
            })
        }
      } else {
        const demand = dates[t + 30],
          left = dates[t],
          k = { wageType: 'salary', demand, left }
        if (prior === undefined) {
          p({ ...k, due: left }, 'review')
          continue
        }
        for (const [when, includes] of [
          [prior - 1, 0],
          [prior, 1],
          [t, 1],
          [t + 29, 1],
          [t + 30, 0],
        ] as const)
          p({ ...k, due: dates[when] }, flag(includes === 1), {
            includes,
            start: dates[prior],
            through: dates[t + 29],
          })
        p({ ...k, wageType: 'exit', due: dates[t - 1] }, 'invalid')
        p({ ...k, wageType: 'exit', due: dates[t + 29] }, 'met', { includes: 1 })
        p({ ...k, demand: dates[t - 1], due: dates[t] }, 'invalid')
      }
    }
  }
  if (field === 'funditem') {
    for (const wageType of ['bonus', 'dismissal', 'interest', 'expense'])
      p({ wageType }, 'unmet', { includes: 0 })
    p({ wageType: 'other' }, 'review')
  }
  if (field === 'fundend') p({ origin: 'other' }, 'review')
  if (field === 'fundwhen') p({ filing: 'other' }, 'review')
}
function cash(p: Probe) {
  const inputs = new Set([0, 1, 7777, 100000, 500000000])
  for (const at of [20000, 1100000, 2200000, 3700000]) for (let z = at - 21; z <= at + 21; z++) inputs.add(z)
  for (let ageAtExit = 0; ageAtExit <= 130; ageAtExit++) {
    const ceiling = ageAtExit >= 45 ? 2960000 : ageAtExit >= 30 ? 1760000 : 880000
    for (const total of inputs) {
      const out = Number((BigInt(total) * 8n) / 10n)
      const status = total <= 19999 ? 'unmet' : 'calculated'
      const facts = { ageAtExit, verified: 'standard' }
      const expected: Facts =
        total < 20000
          ? { total, paymentYen: 0 }
          : {
              total,
              paymentYen: Math.min(out, ceiling),
              cap: (ceiling * 5) / 4,
              base: Math.min(total, (ceiling * 5) / 4),
            }
      p({ ...facts, accounting: 'total', arrears: total }, status, expected)
      for (const fraction of [0, 0.3, 0.5, 1]) {
        const wageOwed = Math.floor(total * fraction)
        p({ ...facts, accounting: 'parts', wageOwed, exitOwed: total - wageOwed }, status, expected)
      }
    }
    p(
      { ageAtExit, verified: 'standard', accounting: 'parts', wageOwed: 500000000, exitOwed: 500000000 },
      'calculated',
      { total: 1e9, paymentYen: ceiling },
    )
    p({ ageAtExit, verified: 'review', accounting: 'total', arrears: 5000000 }, 'review')
    p({ ageAtExit, verified: 'standard', accounting: 'total', arrears: 20000, wageOwed: 20000 }, 'invalid')
    p(
      { ageAtExit, verified: 'standard', accounting: 'parts', arrears: 0, wageOwed: 21000, exitOwed: 0 },
      'invalid',
    )
  }
  p({ accounting: 'other' }, 'review')
}
function interest(p: Probe) {
  for (let t = 739; t < 2940; t++) {
    for (const delta of [-8, 0, 5]) {
      const last = delta > 0 ? t + 5 : t
      for (const after of [-1, 0, 1, 2, 29, 90, 365]) {
        const principal = t * 8111
        const f = {
          kind: 'wage',
          exception: 'standard',
          left: dates[t],
          due: dates[t + delta],
          paid: dates[last + after],
          principal,
        }
        if (after <= 0) {
          p(f, 'unmet', { days: 0 })
          continue
        }
        const year = Number(dates[last + 1].slice(0, 4))
        const ordinary = dates[last + after].startsWith(String(year)) && year % 4 !== 0
        const parts = (BigInt(principal) * 1460n * BigInt(after)) / 365n
        p(f, 'calculated', {
          days: after,
          start: dates[last + 1],
          annualBps: 1460,
          ...(ordinary ? { interestUnits: Number(parts) } : {}),
        })
      }
    }
  }
  p({ kind: 'grant' }, 'unmet', { covers: 0 })
  p({ kind: 'other' }, 'review')
  p({ kind: 'wage', exception: 'review' }, 'review')
}
function withheld(p: Probe) {
  p({ payment: 'salary' }, 'calculated', { category: '給与所得' })
  p({ payment: 'other' }, 'review')
  for (const payment of ['fund', 'notice', 'retiring']) {
    for (const declaration of ['submitted', 'other']) p({ payment, declaration }, 'review')
    p({ payment, declaration: 'classify' }, 'calculated', { category: '退職所得' })
    // Cover every residue class of 20.42%, including the exact yen boundaries.
    const test = (paymentYen: number) =>
      p({ payment, declaration: 'absent', paymentYen }, 'calculated', {
        category: '退職所得',
        withheld: Number((BigInt(paymentYen) * 1021n) / 5000n),
      })
    for (let i = 1; i <= 5000; i++) {
      test(i)
      test(3000000 + i)
      test(500000001 - i)
    }
  }
}
export const insolvencySuites: Suite[] = [
  {
    rule: 'fundcase',
    method: '退職・適用事業・倒産手続の全組合せで、対象条件と保留を比較',
    generate: employer,
  },
  {
    rule: 'fundsize',
    method: '4業種・3事業主区分で人数0〜320人、資本金の各境界を1円刻みで照合',
    generate: scale,
  },
  {
    rule: 'fundend',
    method: '6年分の日付から6か月前の応当日と2年後の前日を独立した日付表で検査',
    generate: (p) => calendar(p, 'fundend'),
  },
  {
    rule: 'fundwhen',
    method: '6年分の暦の各日で退職・開始決定・認定の翌日からの期間を比較',
    generate: (p) => calendar(p, 'fundwhen'),
  },
  {
    rule: 'funditem',
    method: '支払期日を6か月前・請求日の境界で動かし、退職金の矛盾や除外項目も検査',
    generate: (p) => calendar(p, 'funditem'),
  },
  {
    rule: 'fundsum',
    method: '0〜130歳で2万円と3つの上限を前後21円ずつ動かし、合計入力と4通りの内訳を整数で照合',
    generate: cash,
  },
  {
    rule: 'paylate',
    method: '退職と期日の前後、同日、年越しとうるう年を含む暦で日数と平年内の参考額を検査',
    generate: interest,
  },
  {
    rule: 'fundtax',
    method: '3種類の支給と申告書の有無で、20.42％の全端数を3つの金額帯で照合',
    generate: withheld,
  },
]
