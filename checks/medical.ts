import type { Suite } from './scenarios.ts'
import ledger from '../data/provisions.json' with { type: 'json' }
import cabinet from '../data/cabinet-holidays.json' with { type: 'json' }

// Independent check of both columns and all boundaries of art. 40.
// The runtime uses fixed integer pairs, never the text reader used here.
export function readBands() {
  const text = ledger.laws.health.articles['40'].paragraphs['1'].text
  const rows = text.split('\n').slice(2)
  const decode = (s: string) =>
    Number(
      s
        .replaceAll('、', '')
        .replace(/[〇一二三四五六七八九]/g, (c) => String('〇一二三四五六七八九'.indexOf(c))),
    )
  if (rows.length !== 50) throw Error('健康保険法40条の行数')
  let previous = 0
  return rows.map((r, i) => {
    const [label, pay, range] = r.split(' ｜ ')
    const grade = decode(label.slice(1, -1))
    const standard = decode(pay.slice(0, -1))
    const lower = decode(range.match(/^([〇一二三四五六七八九、]+)円以上/)?.[1] ?? '0')
    const upper = decode(range.match(/([〇一二三四五六七八九、]+)円未満$/)?.[1] ?? '1000000001')
    if (grade !== i + 1 || lower !== previous || !(lower <= standard && standard < upper)) throw Error(r)
    previous = upper
    return { grade, standard, lower, upper }
  })
}
const applicability = 'standard'
const day = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10)
const dayRate = (n: number) => {
  const dailyBase = Math.round(n / 300) * 10
  return { dailyBase, daily: Math.round((dailyBase * 2) / 3) }
}
const holiday: Record<string, string> = cabinet.days
export const medicalSuites: Suite[] = [
  {
    rule: 'standardpay',
    method: '保存した健康保険法40条の表を読み、全50等級の両端とその内側、標準額を照合。',
    generate(p) {
      for (const { grade, lower, upper, standard } of readBands()) {
        for (const remuneration of [lower, lower + 1, standard, upper - 2, upper - 1])
          p({ remuneration, applicability }, 'calculated', { grade, standard })
      }
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'sick',
    method: '連続1〜365日と50等級の日額。10円丸めの全折返し点で直前・直後を含めて検査。',
    generate(p) {
      const check = (average: number, absent: number) => {
        const days = absent <= 3 ? 0 : absent - 3
        const rate = dayRate(average)
        const f = { average, absent, applicability }
        if (!days) p(f, 'unmet', { days: 0, total: 0 })
        else p(f, 'calculated', { ...rate, days, total: days * rate.daily })
      }
      for (const { standard } of readBands()) for (let n = 1; n <= 365; n++) check(standard, n)
      for (let n = 58050; n <= 1390000; n += 300) for (const offset of [-1, 0, 1]) check(n + offset, 4)
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'maternity',
    method: '予定日と出産日の差を前後で変え、単胎・多胎の期間を両端の日付から数え直す。',
    generate(p) {
      for (let m = 1; m <= 12; m++)
        for (let offset = -42; offset <= 42; offset++)
          for (const average of [58000, 170000, 300000, 1390000]) {
            for (const [applicability, first] of [
              ['single', 41],
              ['multiple', 97],
            ] as const) {
              const expectedBirth = day(2024, m, 1),
                actualBirth = day(2024, m, 1 + offset)
              const start = day(2024, m, (offset < 0 ? offset : 0) + 1 - first),
                end = day(2024, m, 57 + offset)
              const days = (Date.parse(end) - Date.parse(start)) / 86400000 + 1
              const { daily, dailyBase } = dayRate(average)
              p({ expectedBirth, actualBirth, average, applicability }, 'calculated', {
                start,
                end,
                days,
                daily,
                dailyBase,
                delay: offset > 0 ? offset : 0,
                total: days * daily,
              })
            }
          }
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'baby',
    method: '1〜10児、加算あり・なし。一人当たりの公表額を積算。',
    generate(p) {
      for (let infants = 1; infants <= 10; infants++)
        for (const [applicability, each] of [
          ['included', 500000],
          ['basic', 488000],
        ] as const)
          p({ infants, applicability }, 'calculated', {
            each,
            additional: each - 488000,
            total: each * infants,
          })
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'benefitlimit',
    method: '2000〜2032年の各日で、翌日起算と診療月翌月起算の違い、2年後のうるう日付近を検査。',
    generate(p) {
      for (let y = 2000; y <= 2032; y++)
        for (let m = 1; m <= 12; m++)
          for (let d = 1; d <= 31; d++) {
            const trigger = day(y, m, d)
            if (Number(trigger.slice(5, 7)) !== m) continue
            for (const applicability of ['birth', 'sick', 'maternity', 'high']) {
              const high = applicability === 'high'
              const start = high ? day(y, m + 1, 1) : day(y, m, d + 1)
              const end = high || start.slice(-2) === '01' ? day(y + 2, m + 1, 0) : day(y + 2, m, d)
              p({ trigger, applicability }, 'calculated', { start, end })
            }
          }
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'voluntary',
    method:
      '2026年の全退職日。加入期間と、内閣府休日・土日・協会けんぽ公表の年末年始を除く最初の受付日を照合。',
    generate(p) {
      for (let d = 1; d <= 365; d++) {
        const retired = day(2026, 1, d),
          start = day(2026, 1, d + 1),
          nominal = day(2026, 1, d + 20)
        let n = d + 20
        const closed = (v: string) =>
          [0, 6].includes(new Date(v).getUTCDay()) || !!holiday[v] || (v >= '2026-12-29' && v <= '2027-01-03')
        while (closed(day(2026, 1, n))) n++
        for (const continuous of [0, 1, 2, 3, 12, 900]) {
          const f = { retired, continuous, applicability }
          if (continuous < 2) p(f, 'unmet', { qualified: 0 })
          else p(f, 'calculated', { qualified: 1, start, nominal, end: day(2026, 1, n) })
        }
      }
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'nhi',
    method: '2000〜2032年の退職翌日と当日を含む14日目を月末・年末をまたいで照合。',
    generate(p) {
      for (let d = 1; d <= 12054; d++)
        p({ retired: day(2000, 1, d), applicability }, 'calculated', {
          start: day(2000, 1, d + 1),
          day14: day(2000, 1, d + 14),
        })
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'copay',
    method: '1996〜2004年の全誕生日で、就学、70歳の区分変更、75歳の移行前後。一般と現役並みを区別。',
    generate(p) {
      for (let y = 1996; y <= 2004; y++)
        for (let m = 1; m <= 12; m++)
          for (let d = 1; d <= 31; d++) {
            const born = day(y, m, d)
            if (Number(born.slice(5, 7)) !== m) continue
            const endYear = y + (m < 4 || (m === 4 && d === 1) ? 6 : 7)
            const schoolEnd = day(endYear, 3, 31)
            const change = m + (d === 1 ? 0 : 1)
            const older = day(y + 70, change, 1)
            const senior = day(y + 75, m, d)
            for (const serviceDay of [
              day(endYear, 3, 31),
              day(endYear, 4, 1),
              day(y + 70, change, 0),
              older,
              day(y + 75, m, d - 1),
              senior,
            ])
              for (const applicability of ['normal', 'active']) {
                const f = { born, serviceDay, applicability }
                if (serviceDay >= senior) p(f, 'review')
                else if (serviceDay < older && applicability === 'active') p(f, 'invalid')
                else {
                  const three = serviceDay > schoolEnd && (serviceDay < older || applicability === 'active')
                  p(f, 'calculated', { schoolEnd, older, percent: three ? 30 : 20 })
                }
              }
          }
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'seniorcover',
    method: '0〜130歳、通常と広域連合による認定あり。65歳未満との矛盾を分離。',
    generate(p) {
      for (let age = 0; age <= 130; age++)
        for (const applicability of ['ordinary', 'recognized']) {
          const f = { age, applicability },
            cutoff = applicability === 'ordinary' ? 75 : 65
          if (age < 65 && applicability === 'recognized') p(f, 'invalid')
          else p(f, age < cutoff ? 'unmet' : 'met', { included: Number(age >= cutoff) })
        }
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'seniorrate',
    method: '所得区分の全選択肢と、未判定時の保留。',
    generate(p) {
      for (const [applicability, percent] of Object.entries({ ordinary: 10, middle: 20, active: 30 }))
        p({ applicability }, 'calculated', { percent })
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'carecover',
    method: '0〜130歳の年齢と医療保険の有無を総当たり。',
    generate(p) {
      for (let age = 0; age <= 130; age++)
        for (const applicability of ['insured', 'none']) {
          let category = 0
          if (age >= 40 && applicability === 'insured') category = 2
          if (age >= 65) category = 1
          p({ age, applicability }, 'calculated', { category })
        }
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'childamount',
    method: '3つの人数を0〜30人まで総当たり。年長順に一人ずつ第何子かを数え、月額を合算。',
    generate(p) {
      for (let underThree = 0; underThree <= 30; underThree++)
        for (let older = 0; older <= 30; older++)
          for (let siblings = 0; siblings <= 30; siblings++) {
            let amount = 0,
              regularYoung = 0,
              regularOlder = 0,
              added = 0
            for (let i = 1; i <= older + underThree; i++) {
              if (siblings + i > 2) {
                added++
                amount += 30000
              } else if (i > older) {
                regularYoung++
                amount += 15000
              } else {
                regularOlder++
                amount += 10000
              }
            }
            p({ applicability, underThree, older, siblings }, 'calculated', {
              amount,
              regularYoung,
              regularOlder,
              added,
            })
          }
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'childage',
    method: '2000〜2032年の全誕生日。4月1日と2日、初日と月末、うるう日の区切りを含む。',
    generate(p) {
      for (let y = 2000; y <= 2032; y++)
        for (let m = 1; m <= 12; m++)
          for (let d = 1; d <= 31; d++) {
            const born = day(y, m, d)
            if (Number(born.slice(5, 7)) !== m) continue
            const yr = y + (m * 100 + d <= 401 ? 18 : 19)
            p({ born, applicability }, 'calculated', {
              last: day(yr, 3, 31),
              siblingEnd: day(yr + 4, 3, 31),
              revised: day(y + 3, m + 1, 1),
            })
          }
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'childrequest',
    method:
      '2025〜2028年の全事由日で、前日〜35日後に請求。出生と転出予定日の両方で月またぎの15日特例を検査。',
    generate(p) {
      for (let d = 1; d <= 1461; d++)
        for (let i = -1; i <= 35; i++)
          for (const applicability of ['birth', 'move']) {
            const eventDay = day(2025, 1, d),
              applied = day(2025, 1, d + i),
              f = { eventDay, applied, applicability }
            if (i < 0) {
              p(f, 'invalid')
              continue
            }
            const when = new Date(applied),
              m = when.getUTCMonth() + 1
            const exception = Number(i <= 15 && new Date(eventDay).getUTCMonth() !== when.getUTCMonth())
            p(f, 'calculated', {
              fifteenth: day(2025, 1, d + 15),
              exception,
              first: day(when.getUTCFullYear(), m + 1 - exception, 1),
            })
          }
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'childmonth',
    method: '2024年10月から2200年12月までの全月。偶数月の支払いから逆算した2か月の範囲で照合。',
    generate(p) {
      for (let m = 10; m <= 12 * 177; m += 2)
        for (const n of [m, m + 1]) {
          if (n > 12 * 177) continue
          const ym = (num: number) => day(2024, num, 1).slice(0, 7)
          p({ applicability, coveredDay: day(2024, n, 1) }, 'calculated', {
            payment: ym(m + 2),
            earlier: ym(m),
            later: ym(m + 1),
          })
        }
      p({ applicability: 'review' }, 'review')
    },
  },
]
