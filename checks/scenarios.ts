import type { Facts, Status } from '../src/engine.ts'
import { residentSuites } from './resident.ts'
import { familyChangeSuites } from './familyChange.ts'
import { occupationSuites } from './occupation.ts'
import { employerSuites } from './employer.ts'
import { copiesSuites } from './copies.ts'
import { cargoSuites } from './cargo.ts'
import { roadsideSuites } from './roadside.ts'
import { garageSuites } from './garage.ts'
import { offenceSuites } from './offences.ts'
import { phoneFineSuites } from './phone-fine.ts'
import { licFineSuites } from './lic-fine.ts'
import { lightingSuites } from './lighting.ts'
import { laneSuites } from './lanes.ts'
import { termSuites } from './term.ts'
import { creditsSuites } from './credits.ts'
import { velocitySuites } from './velocity.ts'
import { spacingSuites } from './spacing.ts'
import { passingSuites } from './passing.ts'
import { manoeuvreSuites } from './manoeuvres.ts'
import { pensionReliefSuites } from './pension-relief.ts'
import { lossSuites } from './nhi-loss.ts'
import { taitoSuites } from './taito.ts'
import { billingSuites } from './billing.ts'
import { exchangeSuites } from './exchange.ts'
import { visitorSuites } from './visitors.ts'
import { internationalSuites } from './international.ts'
import { dailySuite } from './basic-benefit.ts'
import { reemploymentSuite } from './reemployment.ts'
import { weeklySuite } from './week-overtime.ts'
import { monthlySuite } from './month-premium.ts'
import { expenseSuites } from './health-expenses.ts'
import { wardenSuites } from './warden.ts'
import { ticketCalendarSuites } from './ticket-calendar.ts'
import { ticketSuites } from './ticket.ts'
import { parkingSuites } from './parking.ts'
import { householdsSuites } from './households.ts'
import { collectionSuites } from './collection.ts'
import { insolvencySuites } from './insolvency.ts'
import { averageSuites } from './average.ts'
import { lectureSuites } from './lecture.ts'
import { licenceSuites } from './licence.ts'
import { renewalSuites } from './renewal.ts'
import { incidentSuites } from './incident.ts'
import { servicesSuites } from './services.ts'
import { accidentSuites } from './accident.ts'
import { filingSuites } from './filing.ts'
import { equalitySuites } from './equality.ts'
import { workProtectionSuites } from './workProtection.ts'
import { mobilitySuites } from './mobility.ts'
import { cycleSuites } from './cycle.ts'
import { travelSuites } from './travel.ts'
import { roadDutySuites } from './roadDuties.ts'
import { parentBenefitsSuites } from './parentBenefits.ts'
import { parentingSuites } from './parenting.ts'
import { inheritanceTaxSuites } from './inheritanceTax.ts'
import { successionSuites } from './succession.ts'
import { medicalSuites } from './medical.ts'
import { quick } from './quick.ts'
import wages from '../data/wages.json' with { type: 'json' }
import cabinet from '../data/cabinet-holidays.json' with { type: 'json' }

// A suite emits expected values, not implementation calls. Keep oracles independent of src/rules.
export type Probe = (input: Facts, status: Status, expected?: Facts) => void
export type Suite = { source?: string; rule: string; method: string; generate: (probe: Probe) => void }
const group = (rule: string, method: string, generate: (probe: Probe) => void): Suite => ({
  rule,
  method,
  generate,
})
const applicability = 'standard'
const verdict = (ok: boolean) => (ok ? 'met' : 'unmet')
const date = (year: number, month: number, day: number) =>
  new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10)
const nth = (n: number) => date(2024, 1, n)
const holidays: Record<string, string> = cabinet.days
const family = { spouse: 'yes', children: 0, grandchildren: 0, ancestors: 0, full: 0, half: 0, applicability }
const tables = [
  [10, 7, 5, 3, 1],
  [11, 8, 6, 4, 2],
  [12, 9, 6, 4, 2],
  [14, 10, 8, 5, 2],
  [16, 12, 9, 6, 3],
  [18, 13, 10, 6, 3],
  [20, 15, 11, 7, 3],
]
const suites: Suite[] = [
  group(
    'wage',
    '47都道府県で2022年1月1日から収録最終日まで全日付を走査。公表額の1円下・同額・1円上を比較',
    (p) => {
      for (const [prefecture, rates] of Object.entries(wages.regions)) {
        // Walk the change dates forwards, independently of the reverse lookup in the rule.
        let index = 0
        for (let t = Date.parse(wages.firstDay); t <= Date.parse(wages.lastDay); t += 86400000) {
          const day = new Date(t).toISOString().slice(0, 10)
          while (index + 1 < rates.length && rates[index + 1].from <= day) index++
          const { rate: floor, from: effective } = rates[index]
          for (const delta of [-1, 0, 1])
            p({ prefecture, day, hourly: floor + delta, applicability }, verdict(delta !== -1), {
              floor,
              effective,
              deficit: delta < 0 ? 1 : 0,
            })
        }
      }
      p({ applicability: 'review' }, 'review')
    },
  ),
  group(
    'wage-conversion',
    '日給から逆算した必要月額の上下1円。年間1〜366日・日ごとの所定時間・除外賃金を変え、整数で切り上げた必要額と照合',
    (p) => {
      for (let annualDays = 1; annualDays <= 366; annualDays++)
        for (const minutes of [1, 359, 441, 450, 477, 480, 481, 1440])
          for (const daily of [0, 3000, 7599])
            for (const requiredRate of [950, 1000, 1280])
              for (const excluded of [0, 5017]) {
                const short = BigInt(requiredRate) * BigInt(minutes) - 60n * BigInt(daily)
                const threshold = short <= 0 ? 0 : Number((short * BigInt(annualDays) + 719n) / 720n)
                for (const adjustment of [-1, 0, 1]) {
                  const monthly = threshold + excluded + adjustment
                  p(
                    { daily, monthly, excluded, annualDays, minutes, requiredRate, applicability },
                    monthly < excluded ? 'invalid' : verdict(adjustment >= 0),
                  )
                }
              }
      p({ applicability: 'review' }, 'review')
    },
  ),
  group(
    'wage-commission',
    '月間の総労働時間1〜744時間。所定時間・固定給を変え、必要な歩合給を有理数で逆算し境界の1円前後を比較',
    (p) => {
      for (let actual = 60; actual <= 44640; actual += 60)
        for (const scheduled of [3600, 9673, 10200, 10500, 44640])
          for (const fixed of [0, 101337, 136000, 169915])
            for (const requiredRate of [950, 1280]) {
              const shortage = BigInt(scheduled) * BigInt(requiredRate) - BigInt(fixed) * 60n
              const divisor = 60n * BigInt(scheduled)
              const need = shortage <= 0n ? 0 : Number((BigInt(actual) * shortage + divisor - 1n) / divisor)
              for (const variable of [need - 1, need, need + 1])
                p(
                  { fixed, variable, scheduled, actual, requiredRate, applicability },
                  variable < 0 ? 'invalid' : verdict(variable >= need),
                )
            }
      p({ applicability: 'review' }, 'review')
    },
  ),

  group('break', '1日内の実労働と休憩の組合せを1分刻みで調べ、合計が1日を1分超える入力も検査', (p) => {
    for (let work = 0; work <= 1440; work++) {
      const required = 45 * Number(work >= 361) + 15 * Number(work >= 481)
      for (let rest = 0; rest <= Math.min(1440, 1441 - work); rest++) {
        const f = { work, rest, applicability }
        if (work + rest > 1440 || (!work && rest > 0)) p(f, 'invalid')
        else p(f, verdict(rest >= required), { required, shortfall: rest < required ? required - rest : 0 })
      }
    }
  }),
  group(
    'leave',
    '全労働日1〜366日の全出勤数を欠勤許容日数で判定。比例付与表は全7列・日数・週30時間の前後を照合',
    (p) => {
      for (let total = 1; total <= 366; total++)
        for (let attended = 0; attended <= total + 1; attended++) {
          const f = { total, attended, months: 18, minutes: 2400, period: 'weekly', days: 5, applicability }
          if (attended > total) p(f, 'invalid')
          else if (total - attended > Math.floor(total / 5)) p(f, 'unmet', { grant: 0 })
          else p(f, 'calculated', { grant: 11 })
        }
      for (let year = 0; year <= 10; year++)
        for (const minutes of [1200, 1799, 1800, 1801])
          for (let days = 1; days <= 366; days++) {
            const f = {
              months: 6 + 12 * year,
              total: 100,
              attended: 80,
              minutes,
              days,
              period: 'annual',
              applicability,
            }
            const category =
              minutes >= 1800
                ? 0
                : days <= 47
                  ? 5
                  : days <= 72
                    ? 4
                    : days <= 120
                      ? 3
                      : days <= 168
                        ? 2
                        : days <= 216
                          ? 1
                          : 0
            const grant = tables[Math.min(year, 6)][category] ?? 0
            p(f, grant ? 'calculated' : 'unmet', { grant })
          }
    },
  ),
  group('designation', '法定付与0〜20日、請求・計画取得0〜40日を全組合せで比較', (p) => {
    for (let grant = 0; grant <= 20; grant++)
      for (let credited = 0; credited <= 40; credited++) {
        p({ grant, credited, applicability }, 'calculated', {
          remaining: grant <= 9 ? 0 : credited >= 5 ? 0 : 5 - credited,
        })
      }
  }),
  group('notice', '予告期間0〜3,650日と、30日に届くまでの最小の追加日数を照合', (p) => {
    for (let notice = 0; notice <= 3650; notice++) {
      let days = 0
      while (notice + days < 30) days++
      p({ notice, applicability }, 'calculated', { days })
    }
  }),
  group('conversion', '契約1〜60件・通算1〜240か月で、月数と契約数の矛盾を含め検査', (p) => {
    for (let contracts = 1; contracts <= 60; contracts++)
      for (let months = 1; months <= 240; months++) {
        const f = { months, contracts, applicability }
        if (contracts > months) p(f, 'invalid')
        else p(f, verdict(contracts > 1 && months >= 61))
      }
  }),
  group('postpartum', '産後365日 × 本人の請求3区分 × 医師の判断3区分。未確認の分岐を含む', (p) => {
    const options = ['yes', 'no', 'unknown']
    for (let day = 1; day <= 365; day++)
      for (const request of options)
        for (const doctor of options) {
          const f = { day, request, doctor }
          if (day >= 57) p(f, 'calculated', { restricted: 0 })
          else if (day <= 42 || request === 'no' || doctor === 'no') p(f, 'calculated', { restricted: 1 })
          else if (doctor === 'yes' && request === 'yes') p(f, 'calculated', { restricted: 0 })
          else p(f, 'review')
        }
  }),
  group('holiday', '2022〜2027年の毎日を内閣府のCSVで照合。休日の内訳は同府の備考と比較', (p) => {
    for (let i = 1; i <= 2191; i++) {
      const day = date(2022, 1, i)
      const n = holidays[day]
      const name = n === '休日' ? (day === '2026-09-22' ? '国民の休日' : '振替休日') : (n ?? 'なし')
      p({ day }, 'calculated', { name })
    }
  }),
  group('adult', '連続8年分の生年月日を18年後の前後5日間で検査。2月29日の年繰上げを含む', (p) => {
    for (let i = 1; i <= 2922; i++) {
      const born = date(2005, 1, i)
      const [y, m, d] = born.split('-').map(Number)
      for (let offset = -2; offset <= 2; offset++)
        p({ born, on: date(y + 18, m, d + offset) }, verdict(offset >= 0), { adult: Number(offset >= 0) })
    }
  }),
  group('election', '国政選挙の投票と6種類の被選挙権を年齢の境界5日間で比較', (p) => {
    const offices = { voter: 18, lower: 25, upper: 30, governor: 30, mayor: 25, prefecture: 25, council: 25 }
    for (const [post, minimum] of Object.entries(offices))
      for (let i = 1; i <= 1461; i++) {
        const born = date(2005, 1, i)
        const [y, m, d] = born.split('-').map(Number)
        for (let offset = -2; offset <= 2; offset++)
          p({ born, on: date(y + minimum, m, d + offset), post }, verdict(offset >= -1), { minimum })
      }
  }),
  group('period', '初日算入・不算入と、日・週・月・年の末日を暦計算の別式で比較', (p) => {
    for (let i = 1; i <= 1461; i++)
      for (const start of ['later', 'midnight'])
        for (const unit of ['days', 'weeks', 'months', 'years'])
          for (const amount of [1, 2, 6, 12]) {
            const event = nth(i),
              first = nth(i + Number(start === 'later'))
            const [y, m, d] = first.split('-').map(Number)
            const target = m + amount * (unit === 'years' ? 12 : 1)
            const end =
              unit === 'days' || unit === 'weeks'
                ? date(y, m, d + amount * (unit === 'weeks' ? 7 : 1) - 1)
                : date(y, target, Math.min(d - 1, new Date(Date.UTC(y, target, 0)).getUTCDate()))
            p({ event, start, amount, unit, custom: 'none' }, 'calculated', { first, end, adjusted: end })
          }
  }),
  group('registry', '国内の出生と死亡の届出期間を4年分の日付から初日算入で確認', (p) => {
    for (let i = 1; i <= 1461; i++)
      for (const event of ['birth', 'death']) {
        p({ event, on: nth(i), location: 'jp' }, 'calculated', { end: nth(i + (event === 'birth' ? 13 : 6)) })
      }
  }),
  ...['appeal', 'suit'].map((rule) =>
    group(rule, '毎月1〜27日に処分があり、知った日まで0〜13か月空いた場合の二つの期間を比較', (p) => {
      for (let m = 1; m <= 12; m++)
        for (let d = 1; d <= 27; d++)
          for (let gap = 0; gap <= 13; gap++) {
            const made = date(2025, m, d),
              learned = date(2025, m + gap, d)
            const byAction = date(2026, m, d),
              byKnowledge = date(2025, m + gap + (rule === 'appeal' ? 3 : 6), d)
            p({ made, learned, applicability }, 'calculated', {
              byAction,
              byKnowledge,
              end: [byAction, byKnowledge].sort()[0],
            })
          }
    }),
  ),
  group('court-day', '民事訴訟の休日調整を内閣府データ・土日・年末年始から逆順に計算', (p) => {
    let next = ''
    for (let i = 2191; i >= 1; i--) {
      const end = date(2022, 1, i)
      const w = new Date(end).getUTCDay()
      if (w > 0 && w < 6 && !holidays[end] && end.slice(5) > '01-03' && end.slice(5) < '12-29') next = end
      if (next) p({ end, applicability }, 'calculated', { adjusted: next })
      else p({ end, applicability }, 'review')
    }
  }),
  group('inheritance', '配偶者の有無と第1〜第3順位の人数を変化。均等な取り分の逆数で確認', (p) => {
    for (const spouse of ['no', 'yes'])
      for (const key of ['children', 'ancestors', 'full'])
        for (let count = 1; count <= 100; count++) {
          const base = spouse === 'no' ? 1 : key === 'children' ? 2 : key === 'ancestors' ? 3 : 4
          const denom = base * count
          p({ ...family, spouse, [key]: count }, 'calculated', {
            [key]: denom === 1 ? '1' : '1/' + denom,
            ...(spouse === 'yes' ? { spouse: base - 1 + '/' + base } : {}),
          })
        }
  }),
  group('allowance', '養子の算入人数、実子の有無と上限を検査。実子あり・他の相続人0人は保留', (p) => {
    for (let others = 0; others <= 8; others++)
      for (let adopted = 0; adopted <= 20; adopted++)
        for (const natural of ['yes', 'no']) {
          const f = { others, adopted, natural, applicability }
          if (natural === 'yes' && !others) p(f, 'review')
          else {
            const count = others + Number(adopted > 0) + Number(natural === 'no' && adopted >= 2)
            p(f, 'calculated', { count, amount: (5 + count) * 6000000 })
          }
        }
  }),
  group('estate', '配偶者と子1〜6人の仮定取得額を国税庁の速算表で計算し、総額と比較', (p) => {
    for (let children = 1; children <= 6; children++)
      for (let k = 0; k <= 2000000; k += 601) {
        const taxable = k * 1000
        const tax =
          quick('estate', Math.floor(k / 2) * 1000) +
          children * quick('estate', Math.floor(k / (2 * children)) * 1000)
        p({ ...family, children, taxable }, 'calculated', { tax })
      }
  }),
  group('income', '0〜3億3,000万円まで1,000円ごとに速算表と102.1%の整数計算で国税2項目を照合', (p) => {
    for (let taxable = 0; taxable <= 330000000; taxable += 1000) {
      const tax = quick('income', taxable)
      const national = Number((BigInt(tax) * 1021n) / 1000n)
      p({ taxable, applicability }, 'calculated', { tax, surtax: national - tax, national })
    }
  }),
  group('gift', '控除後5,000万円まで両税率を1,000円ごとに照合。混合の按分・端数も比較', (p) => {
    for (let base = 0; base <= 50000000; base += 1000) {
      const total = base + 1100000
      p({ general: total, preferred: 0, applicability }, 'calculated', { tax: quick('general', base) })
      p({ preferred: total, general: 0, applicability }, 'calculated', { tax: quick('preferred', base) })
      if (base % 10000 === 0) {
        const general = Math.floor(total / 7),
          preferred = total - general
        const share = (tax: number, part: number) => Number((BigInt(tax) * BigInt(part)) / BigInt(total))
        const tax = share(quick('general', base), general) + share(quick('preferred', base), preferred)
        p({ general, preferred, applicability }, 'calculated', { tax })
      }
    }
  }),
  group('interest', '10万・100万円の前後10円を1円刻み、年0〜25%を0.01ポイント刻みで照合', (p) => {
    for (const threshold of [100000, 1000000])
      for (let principal = threshold - 10; principal <= threshold + 10; principal++) {
        const cap = 2000 - 200 * Number(principal >= 100000) - 300 * Number(principal >= 1000000)
        for (let rate = 0; rate <= 2500; rate++)
          p({ kind: 'single', principal, rate, balance: 0 }, verdict(rate <= cap), { cap })
      }
  }),
  group('damages', '営業・非営業、元本区分ごとに年0〜30%を0.01ポイント刻みで検査', (p) => {
    for (const kind of ['business', 'private'])
      for (const [principal, limit] of [
        [99999, 2920],
        [100000, 2628],
        [1000000, 2190],
      ]) {
        const cap = kind === 'business' ? 2000 : limit
        for (let rate = 0; rate <= 3000; rate++) p({ kind, principal, rate }, verdict(rate <= cap), { cap })
      }
  }),
  group('cancellation', '解約料と確認済みの平均的損害を1円単位の差額から検査', (p) => {
    for (const average of [0, 1000, 100000, 1000000])
      for (let delta = -1000; delta <= 1000; delta++) {
        if (average + delta < 0) continue
        p({ average, fee: average + delta, applicability }, verdict(delta <= 0), {
          excess: Math.max(0, delta),
        })
      }
  }),
  group('consumer-delay', '単利年率0〜30%で境界と超過分を検査', (p) => {
    for (let rate = 0; rate <= 3000; rate++)
      p({ rate, applicability }, verdict(rate <= 1460), { excess: rate > 1460 ? rate - 1460 : 0 })
  }),
  group('cooling', 'うるう年366日 × 6類型 × 受領から25日分と通販の保留', (p) => {
    for (let i = 1; i <= 366; i++) {
      for (const [method, days] of Object.entries({
        door: 8,
        phone: 8,
        purchase: 8,
        service: 8,
        work: 20,
        chain: 20,
      })) {
        for (let k = 1; k <= 25; k++)
          p({ method, start: nth(i), sent: nth(i + k - 1), applicability }, verdict(k <= days), {
            end: nth(i + days - 1),
          })
      }
      p({ method: 'online', start: nth(i), sent: nth(i), applicability }, 'review')
    }
  }),
  group('mail-return', '4年分の引渡日ごとに、特約なし・表示あり・未確認を比較', (p) => {
    for (let i = 1; i <= 1461; i++) {
      p({ received: nth(i), terms: 'none' }, 'calculated', { end: nth(i + 7) })
      for (const terms of ['terms', 'review']) p({ received: nth(i), terms }, 'review')
    }
  }),
  group('minor', '有償の契約と例外3類型、事実評価が必要な場合を全件比較', (p) => {
    p({ action: 'purchase' }, 'calculated', { consent: 1 })
    for (const action of ['benefit', 'allowed', 'business']) p({ action }, 'calculated', { consent: 0 })
    p({ action: 'review' }, 'review')
  }),
  group('land', '設定・初回更新・2回目以降の更新それぞれで合意期間0〜999年を検査', (p) => {
    for (const [stage, lower] of Object.entries({ first: 30, renew: 20, later: 10 }))
      for (let years = 0; years <= 999; years++)
        p({ stage, years, applicability }, 'calculated', { years: years < lower ? lower : years })
  }),
  group('building', '普通借家・定期借家・未確認を1〜1,200か月で比較', (p) => {
    for (let months = 1; months <= 1200; months++) {
      p({ months, kind: 'standard' }, 'calculated', { indefinite: Number(months <= 11) })
      p({ months, kind: 'fixed' }, 'calculated', { indefinite: 0 })
      p({ months, kind: 'review' }, 'review')
    }
  }),
  group('marriage', '双方の満年齢0〜150歳の組合せを個別の不等式で確認', (p) => {
    for (let first = 0; first <= 150; first++)
      for (let second = 0; second <= 150; second++) p({ first, second }, verdict(first >= 18 && second >= 18))
  }),
  group('quorum', '総議員1〜1,000人の全出席数と総数超過の矛盾を確認', (p) => {
    for (let seats = 1; seats <= 1000; seats++)
      for (let present = 0; present <= seats + 1; present++)
        p({ seats, present }, present > seats ? 'invalid' : verdict(3 * present >= seats))
  }),
  group('repass', '総議員1〜100人で全出席・賛成数を変化させ、分母2種類を照合', (p) => {
    for (let seats = 1; seats <= 100; seats++)
      for (let present = 0; present <= seats; present++)
        for (let yes = 0; yes <= present; yes++)
          p({ seats, present, yes }, verdict(3 * present >= seats && 3 * yes >= 2 * present))
  }),
  group('amendment', '衆院465人・参院248人を仮定し、それぞれの全賛成数を独立に比較', (p) => {
    for (let lowerYes = 0; lowerYes <= 465; lowerYes++)
      for (let upperYes = 0; upperYes <= 248; upperYes++)
        p({ lower: 465, upper: 248, lowerYes, upperYes }, verdict(lowerYes >= 310 && upperYes >= 166))
  }),
  group('stock', '行使可能な議決権1〜100個の全出席・賛成数を普通決議・特別決議の両方で確認', (p) => {
    for (let total = 1; total <= 100; total++)
      for (let attending = 0; attending <= total; attending++)
        for (let votes = 0; votes <= attending; votes++)
          for (const kind of ['ordinary', 'special'])
            p(
              { total, attending, votes, kind, applicability },
              verdict(
                attending * 2 > total &&
                  (kind === 'ordinary' ? votes * 2 > attending : votes * 3 >= attending * 2),
              ),
            )
  }),
  group('childseat', '0〜125歳で年齢条件と一般旅客・免除未確認を交差', (p) => {
    for (let age = 0; age <= 125; age++) {
      for (const ride of ['standard', 'passenger', 'review']) {
        if (age <= 5 && ride === 'review') p({ age, ride }, 'review')
        else p({ age, ride }, 'calculated', { limit: 6, required: Number(age <= 5 && ride === 'standard') })
      }
    }
  }),
  group('sidewalk', '全年齢に標識・障害・安全・判断保留と指示の全パターンを組み合わせる', (p) => {
    for (let age = 0; age <= 125; age++) {
      for (const bicycle of ['ordinary', 'directed', 'review'])
        for (const ground of ['none', 'sign', 'necessary', 'disability', 'review']) {
          const facts = { age, bicycle, ground }
          const needsOther = 13 <= age && age <= 69
          if (bicycle === 'review' || (bicycle === 'ordinary' && needsOther && ground === 'review'))
            p(facts, 'review')
          else {
            const ok =
              bicycle === 'ordinary' && (!needsOther || ['sign', 'necessary', 'disability'].includes(ground))
            p(facts, verdict(ok), { allowed: Number(ok) })
          }
        }
    }
  }),
  group('helmet', '運転者、同乗者に着用させる運転者、保護責任者の3区分', (p) => {
    for (const role of ['driver', 'rider', 'guardian']) p({ role }, 'calculated', { role, effort: 1 })
  }),
  group('blueticket', '0〜125歳で16歳未満の対象外を確認', (p) => {
    for (let age = 0; age <= 125; age++)
      p({ age }, verdict(age > 15), { minimum: 16, ageEligible: Number(age > 15) })
  }),
  group('license', '各歳の全12か月で受験と取得の年齢条件を独立に比較', (p) => {
    for (let age = 0; age <= 125; age++)
      for (let months = 0; months < 12; months++)
        p({ age, months }, 'calculated', {
          examAge: Number(age > 17 || (age === 17 && months > 5)),
          issueAge: Number(age > 17),
        })
  }),
  group('stoptype', '目的と運転者の状態で、独立に成立する2つの駐車条件と未確定を全件確認', (p) => {
    const outcomes: Record<string, number[]> = {
      wait: [1, 1, 1],
      boarding: [0, 1, -1],
      short: [0, 1, -1],
      long: [1, 1, 1],
      review: [-1, 1, -1],
    }
    for (const [purpose, row] of Object.entries(outcomes))
      for (const [index, driver] of ['ready', 'away', 'review'].entries()) {
        const value = row[index]
        if (value < 0) p({ purpose, driver }, 'review')
        else p({ purpose, driver }, 'calculated', { parked: value })
      }
  }),
  ...(['nostop', 'nopark'] as const).map((rule) =>
    group(rule, '場所と禁止距離の対応をメートルで定め、0〜12mまで1cm刻みで境界を照合', (p) => {
      const table: [number, string[]][] =
        rule === 'nostop'
          ? [
              [5, ['intersection', 'corner', 'crossing', 'cycle']],
              [10, ['rail', 'zone', 'bus']],
            ]
          : [
              [1, ['alarm']],
              [3, ['entrance']],
              [5, ['works', 'hydrant', 'tank']],
            ]
      for (const [meters, places] of table)
        for (const place of places) {
          for (let distance = 0; distance <= 1200; distance++)
            p({ distance, place, applicability }, 'calculated', {
              limitCm: meters * 100,
              prohibited: Number(distance / 100 <= meters),
            })
          p({ distance: 0, place, applicability: 'review' }, 'review')
        }
    }),
  ),
  group('clearance', '0〜12mで右側余地の不足分と、指定・例外未確認の保留を比較', (p) => {
    for (let width = 0; width <= 1200; width++) {
      p({ width, applicability }, verdict(width > 349), {
        minimumCm: 350,
        shortfallCm: width < 350 ? 350 - width : 0,
      })
      p({ width, applicability: 'review' }, 'review')
    }
  }),
  ...['alcohol', 'tobacco'].map((rule) =>
    group(rule, '0〜125歳で成年年齢と20歳の境界を区別', (p) => {
      for (let age = 0; age <= 125; age++)
        p({ age }, verdict(age > 19), { minimum: 20, ageEligible: Number(age > 19) })
    }),
  ),
  group('criminalage', '0〜125歳で刑法41条の除外と非除外を比較', (p) => {
    for (let age = 0; age <= 125; age++)
      p({ age }, 'calculated', { minimum: 14, excluded: Number(age <= 13) })
  }),
  group('regulations', '常用1〜1,000人と事業場単位が不明な場合を確認', (p) => {
    for (let workers = 1; workers <= 1000; workers++)
      p({ workers, applicability }, 'calculated', { minimum: 10, required: Number(workers > 9) })
    p({ workers: 10, applicability: 'review' }, 'review')
  }),
  group('protection', '業務災害・産休について休業中から終了後365日目までと例外を照合', (p) => {
    for (const reason of ['birth', 'injury', 'other'])
      for (let elapsed = 0; elapsed <= 365; elapsed++) {
        if (reason === 'other') p({ reason, elapsed, applicability }, 'review')
        else
          p({ reason, elapsed, applicability }, 'calculated', {
            restricted: Number(elapsed < 31),
            afterDays: 30,
          })
        p({ reason, elapsed, applicability: 'review' }, 'review')
      }
  }),
  group('hours', '日と週の枠を別々に比較し、実現できない合計は入力エラーにする', (p) => {
    const weeklyCases = [0, 1, 479, 480, 481, 1920, 2399, 2400, 2401, 2640, 2880, 10080]
    for (let longest = 0; longest <= 1440; longest++) {
      for (const weekly of new Set([...weeklyCases, longest, longest * 7, longest * 6])) {
        const input = { longest, weekly, applicability }
        if (weekly < longest || Math.ceil(weekly / 7) > longest) p(input, 'invalid')
        else
          p(input, verdict(longest / 60 <= 8 && weekly / 60 <= 40), {
            dayOver: longest < 480 ? 0 : longest - 480,
            weekOver: weekly < 2400 ? 0 : weekly - 2400,
          })
      }
    }
    p({ longest: 480, weekly: 2400, applicability: 'review' }, 'review')
  }),
  group('dayoff', '休日0〜28日と毎週制・4週制・制度未確認を組み合わせる', (p) => {
    for (const cycle of ['week', 'four', 'review'])
      for (let daysOff = 0; daysOff <= 28; daysOff++) {
        const f = { cycle, daysOff }
        const n = cycle === 'four' ? 4 : 1
        if (cycle === 'review') p(f, 'review')
        else if (cycle === 'week' && daysOff > 7) p(f, 'invalid')
        else p(f, verdict(daysOff >= n), { required: n, missing: daysOff < n ? n - daysOff : 0 })
      }
  }),
  group('overtime', '1年単位の変形制と一般について年・月の限度を1分刻みで比較', (p) => {
    for (const [window, regime, h] of [
      ['month', 'ordinary', 45],
      ['month', 'annual', 42],
      ['year', 'ordinary', 360],
      ['year', 'annual', 320],
    ] as const) {
      for (let extended = 0; extended <= h * 60 + 900; extended++) {
        p({ window, regime, extended }, verdict(extended / 60 <= h), {
          limitMinutes: h * 60,
          extra: extended > h * 60 ? extended - h * 60 : 0,
        })
      }
    }
    p({ window: 'month', regime: 'review', extended: 3600 }, 'review')
    p({ window: 'month', regime: 'ordinary', extended: 44641 }, 'invalid')
  }),
  group('workload', '単月と連続2〜6か月の各合計を1分刻みで、別計算の月平均から判定', (p) => {
    for (let span = 1; span <= 6; span++) {
      for (let combined = 0; combined <= span * 6100; combined++) {
        const meanMinutes = combined / span
        const within = span > 1 ? meanMinutes / 60 <= 80 : combined / 60 < 100
        p({ span, combined, applicability }, verdict(within), {
          totalLimit: span * (span > 1 ? 80 : 100) * 60,
          inclusive: Number(span > 1),
          within: Number(within),
        })
      }
      p({ span, combined: 1 + 44640 * span, applicability }, 'invalid')
      p({ span, combined: 0, applicability: 'review' }, 'review')
    }
  }),
  group('premium', '深夜と昼の割増率表全8区分と区分不明を比較', (p) => {
    for (const [band, day, late] of [
      ['regular', 100, 125],
      ['extra', 125, 150],
      ['holiday', 135, 160],
      ['over', 150, 175],
    ] as const) {
      for (const night of ['yes', 'no']) {
        const totalRate = night === 'yes' ? late : day
        p({ band, night }, 'calculated', { totalRate, extraRate: totalRate - 100 })
      }
    }
    for (const night of ['yes', 'no']) p({ band: 'review', night }, 'review')
  }),
  group('suspension', '平均賃金1円〜2万円について6割以上の最小整数円の直前・一致・直後を比較', (p) => {
    for (let averagePay = 1; averagePay <= 20000; averagePay++) {
      const min = Math.ceil((averagePay * 60) / 100)
      for (const paid of [min - 1, min, min + 1])
        p({ averagePay, paid, applicability }, verdict(paid >= min), {
          thresholdTenths: averagePay * 6,
          enough: Number(paid >= min),
          rate: 60,
        })
    }
    p({ averagePay: 10000, paid: 6000, applicability: 'review' }, 'review')
  }),
  group('finalpay', '請求から0〜365日と争いがある金品を比較', (p) => {
    for (let afterRequest = 0; afterRequest <= 365; afterRequest++)
      p({ afterRequest, applicability }, verdict(afterRequest < 8), {
        deadline: 7,
        over: afterRequest > 7 ? afterRequest - 7 : 0,
      })
    p({ afterRequest: 7, applicability: 'review' }, 'review')
  }),
  group('prenatal', '単胎と多胎のそれぞれの週数と暦日数を確認', (p) => {
    p({ pregnancy: 'single' }, 'calculated', { weeks: 6, days: 42 })
    p({ pregnancy: 'multiple' }, 'calculated', { weeks: 14, days: 98 })
  }),
  group('feeding', '0〜240か月と短時間等の要確認を照合', (p) => {
    for (let infantMonths = 0; infantMonths <= 240; infantMonths++) {
      const under = Math.floor(infantMonths / 12) === 0
      p({ infantMonths, applicability }, 'calculated', { times: under ? 2 : 0, minutesEach: under ? 30 : 0 })
      p({ infantMonths, applicability: 'review' }, 'review')
    }
  }),
  group('retirement', '定年1〜125歳で下限60歳と確保措置65歳の2条件を照合', (p) => {
    for (let retirementAge = 1; retirementAge <= 125; retirementAge++) {
      p({ retirementAge, applicability }, 'calculated', {
        minimumMet: Number(retirementAge > 59),
        measures: Number(retirementAge <= 64),
      })
      p({ retirementAge, applicability: 'review' }, 'review')
    }
  }),
  ...[
    ['childcare', 'childrenCount', 'childUsed'],
    ['carebreak', 'familyCount', 'careUsed'],
  ].map(([rule, count, days]) =>
    group(rule, '1〜100人・0〜365日の全域で年度上限と残日数、上乗せ利用の保留を確認', (p) => {
      for (let n = 1; n <= 100; n++)
        for (let taken = 0; taken <= 365; taken++) {
          const limit = Math.min(n, 2) * 5,
            f = { [count]: n, [days]: taken, applicability }
          if (taken > limit) p(f, 'review')
          else p(f, 'calculated', { limit, remaining: limit - taken })
        }
      p({ [count]: 1, [days]: 0, applicability: 'review' }, 'review')
    }),
  ),
  ...(
    [
      ['careleave', 'careDays', 'careTimes', 93, 3],
      ['papaleave', 'birthDays', 'birthTimes', 28, 2],
    ] as const
  ).map(([rule, days, times, maxDays, maxTimes]) =>
    group(rule, '1〜365日と1〜15回を組み合わせ、回数と日数を個別に確認', (p) => {
      for (let d = 1; d <= 365; d++)
        for (let n = 1; n <= 15; n++) {
          const f = { [days]: d, [times]: n, applicability }
          if (d < n) p(f, 'invalid')
          else
            p(f, verdict(d < maxDays + 1 && n < maxTimes + 1), {
              maxDays,
              maxTimes,
              daysOk: Number(d <= maxDays),
              timesOk: Number(n <= maxTimes),
            })
        }
      p({ [days]: 1, [times]: 1, applicability: 'review' }, 'review')
    }),
  ),
  group('national', '年齢0〜130歳と扶養の有無を全て組み合わせる。対象外なら区分0。', (p) => {
    for (const applicability of ['spouse', 'own'])
      for (let age = 0; age <= 130; age++)
        p({ age, applicability }, 'calculated', {
          category: age <= 19 || age >= 60 ? 0 : applicability === 'spouse' ? 3 : 1,
        })
    p({ applicability: 'review' }, 'review')
  }),
  group('kosei', '通常の常用従業員を0〜130歳で比較。70歳から外す。', (p) => {
    for (let age = 0; age <= 130; age++)
      p({ age, applicability }, 'calculated', { member: Number(age <= 69) })
    p({ applicability: 'review' }, 'review')
  }),
  ...['pensionbase', 'pensionwork'].map((id) =>
    group(id, '受給資格1〜600か月と50〜100歳。厚生年金なし・1か月・1年を比較。', (p) => {
      for (let age = 50; age <= 100; age++)
        for (let qualified = 1; qualified <= 600; qualified++) {
          for (const employeeMonths of id === 'pensionwork' ? [0, 1, 12] : [undefined]) {
            const ok = age > 64 && qualified > 119 && employeeMonths !== 0
            p(
              { age, qualified, applicability, ...(employeeMonths === undefined ? {} : { employeeMonths }) },
              verdict(ok),
              {
                remainingMonths: qualified >= 120 ? 0 : 120 - qualified,
                remainingYears: age > 64 ? 0 : 65 - age,
              },
            )
          }
        }
      p(
        { age: 65, qualified: 0, applicability, ...(id === 'pensionwork' ? { employeeMonths: 0 } : {}) },
        'invalid',
      )
      p({ applicability: 'review' }, 'review')
    }),
  ),
  group(
    'pensionstart',
    '1954〜2035年の全ての誕生日を走査。1日生まれ、うるう日、年またぎを暦で確認。',
    (p) => {
      for (let t = Date.UTC(1954, 0, 1); t < Date.UTC(2036, 0, 1); t += 86400000) {
        const d = new Date(t),
          born = d.toISOString().slice(0, 10)
        const month = d.getUTCMonth() + 1,
          year = d.getUTCFullYear() + 65,
          day = d.getUTCDate()
        const reached = date(year, month, day - 1)
        const startMonth = date(year, day === 1 ? month : month + 1, 1).slice(0, 7)
        p({ born, applicability }, 'calculated', { reached, startMonth })
      }
      p({ applicability: 'review' }, 'review')
    },
  ),
  ...['pensionpay', 'pensiondue'].map((id) =>
    group(id, '2022〜2027年の全日付を対象に内閣府の休日表で前・後の金融機関営業日を別計算。', (p) => {
      const pay = id === 'pensionpay'
      for (let t = Date.UTC(2022, 0, 1); t < Date.UTC(2028, 0, 1); t += 86400000) {
        const d = new Date(t),
          coveredDay = d.toISOString().slice(0, 10),
          m = d.getUTCMonth()
        const nominal = pay
          ? date(d.getUTCFullYear(), (Math.floor((m + 1) / 2) + 1) * 2, 15)
          : date(d.getUTCFullYear(), m + 3, 0)
        let target = nominal
        while (true) {
          if (target > '2027-12-31') {
            p({ coveredDay, applicability }, 'review')
            break
          }
          const week = new Date(target).getUTCDay()
          if (
            week >= 1 &&
            week <= 5 &&
            !holidays[target] &&
            !['12-31', '01-02', '01-03'].includes(target.slice(5))
          ) {
            p({ coveredDay, applicability }, 'calculated', { nominal, [pay ? 'paidOn' : 'due']: target })
            break
          }
          target = new Date(Date.parse(target) + (pay ? -86400000 : 86400000)).toISOString().slice(0, 10)
        }
      }
      p({ applicability: 'review' }, 'review')
    }),
  ),
  group('pensionfee', '日本年金機構の公表月額と12か月の合計を付加保険料の有無で照合。', (p) => {
    for (const [fiscal, base] of [
      ['fy26', 17920],
      ['fy27', 18290],
    ] as const)
      for (const add of [0, 400])
        p({ fiscal, applicability: add ? 'extra' : 'standard' }, 'calculated', {
          base,
          monthly: base + add,
          annual: 12 * (base + add),
        })
    p({ applicability: 'review' }, 'review')
  }),
  group('jobcover', '0〜週60時間まで1分刻みで継続見込み0〜62日と比較。', (p) => {
    for (let weekly = 0; weekly <= 3600; weekly++)
      for (let prospect = 0; prospect <= 62; prospect++)
        p({ weekly, prospect, applicability }, verdict(Math.trunc(weekly / 60) >= 20 && prospect > 30), {
          hoursMet: Number(weekly > 1199),
          daysMet: Number(prospect > 30),
        })
    p({ applicability: 'review' }, 'review')
  }),
  group(
    'jobmonth',
    '0〜31日と100時間までの全分を通常と再集計で比較。時間が日数の範囲を超える入力も含む。',
    (p) => {
      for (let paidDays = 0; paidDays <= 31; paidDays++)
        for (let paidMinutes = 0; paidMinutes <= 6000; paidMinutes++)
          for (const applicability of ['ordinary', 'fallback']) {
            const f = { paidDays, paidMinutes, applicability }
            if (paidMinutes > paidDays * 1440) {
              p(f, 'invalid')
              continue
            }
            const ok = paidDays > 10 || (applicability === 'fallback' && Math.trunc(paidMinutes / 60) > 79)
            p(f, verdict(ok), { months: Number(ok) })
          }
      p({ applicability: 'review' }, 'review')
    },
  ),
  group('jobqual', '2年と直近1年の月数であり得ない内訳を区別し、離職区分ごとに必要期間を照合。', (p) => {
    for (let recentTwo = 0; recentTwo <= 24; recentTwo++)
      for (let recentOne = 0; recentOne <= 12; recentOne++)
        for (const applicability of ['ordinary', 'special']) {
          const f = { recentTwo, recentOne, applicability }
          const earlier = recentTwo - recentOne
          if (earlier < 0 || earlier > 12) {
            p(f, 'invalid')
            continue
          }
          const reduced = recentTwo < 12 && applicability === 'special'
          const required = reduced ? 6 : 12,
            months = reduced ? recentOne : recentTwo
          p(f, verdict(months >= required), { months, required })
        }
    p({ applicability: 'review' }, 'review')
  }),
  group('jobwait', '通算0〜1461日。初日と7日満了の残り日数を確認。', (p) => {
    for (let idle = 0; idle <= 1461; idle++)
      p({ idle }, verdict(idle > 6), { remaining: idle > 6 ? 0 : 7 - idle })
  }),
  group(
    'jobdays',
    '給付日数の公表表を年数ごとに転置。離職区分3種、年齢0〜130歳、年数0〜65年を走査。',
    (p) => {
      const special = [
        [90, 90, 90, 90, 90],
        [90, 120, 150, 180, 150],
        [120, 180, 180, 240, 180],
        [180, 210, 240, 270, 210],
        [180, 240, 270, 330, 240],
      ]
      for (let separation = 0; separation <= 130; separation++)
        for (let earnedYears = 0; earnedYears <= 65; earnedYears++)
          for (const applicability of ['ordinary', 'special', 'difficulty']) {
            const f = { separation, earnedYears, applicability }
            if (separation > 64) {
              p(f, 'review')
              continue
            }
            if (earnedYears > separation) {
              p(f, 'invalid')
              continue
            }
            if (separation < 15 || earnedYears + 14 > separation) {
              p(f, 'review')
              continue
            }
            const band = [29, 34, 44, 59, 64].findIndex((x) => separation <= x)
            const column = [0, 4, 9, 19, 65].findIndex((x) => earnedYears <= x)
            const days =
              applicability === 'ordinary'
                ? [90, 90, 90, 120, 150][column]
                : applicability === 'special'
                  ? special[column][band]
                  : !earnedYears
                    ? 150
                    : band <= 2
                      ? 300
                      : 360
            p(f, 'calculated', { days })
          }
      p({ applicability: 'review' }, 'review')
    },
  ),
  group('jobsenior', '算定基礎期間6〜120か月で、受給期限までの全日数を上限と比較。', (p) => {
    for (let seniorMonths = 6; seniorMonths <= 120; seniorMonths++)
      for (let daysLeft = 1; daysLeft <= 366; daysLeft++) {
        const maximum = seniorMonths <= 11 ? 30 : 50
        p({ seniorMonths, daysLeft, applicability }, 'calculated', {
          maximum,
          days: daysLeft < maximum ? daysLeft : maximum,
        })
      }
    p({ applicability: 'review' }, 'review')
  }),
  ...medicalSuites.map((s) => ({ ...s, source: 'checks/medical.ts' })),
  ...successionSuites.map((s) => ({ ...s, source: 'checks/succession.ts' })),
  ...inheritanceTaxSuites.map((s) => ({ ...s, source: 'checks/inheritanceTax.ts' })),
  ...parentingSuites.map((s) => ({ ...s, source: 'checks/parenting.ts' })),
  ...parentBenefitsSuites.map((s) => ({ ...s, source: 'checks/parentBenefits.ts' })),
  ...occupationSuites.map((s) => ({ ...s, source: 'checks/occupation.ts' })),
  ...employerSuites.map((s) => ({ ...s, source: 'checks/employer.ts' })),
  ...copiesSuites.map((s) => ({ ...s, source: 'checks/copies.ts' })),
  ...cargoSuites.map((s) => ({ ...s, source: 'checks/cargo.ts' })),
  ...roadsideSuites.map((s) => ({ ...s, source: 'checks/roadside.ts' })),
  ...garageSuites.map((s) => ({ ...s, source: 'checks/garage.ts' })),
  weeklySuite,
  ...pensionReliefSuites,
  ...offenceSuites,
  ...creditsSuites,
  ...phoneFineSuites,
  ...licFineSuites,
  ...termSuites,
  ...laneSuites,
  ...lightingSuites,
  ...velocitySuites,
  ...spacingSuites,
  ...passingSuites,
  ...manoeuvreSuites,
  ...lossSuites,
  ...taitoSuites,
  ...billingSuites,
  ...exchangeSuites,
  ...visitorSuites,
  ...internationalSuites,
  dailySuite,
  reemploymentSuite,
  monthlySuite,
  ...expenseSuites.map((s) => ({ ...s, source: 'checks/health-expenses.ts' })),
  ...wardenSuites.map((s) => ({ ...s, source: 'checks/warden.ts' })),
  ...ticketCalendarSuites.map((s) => ({ ...s, source: 'checks/ticket-calendar.ts' })),
  ...ticketSuites.map((s) => ({ ...s, source: 'checks/ticket.ts' })),
  ...parkingSuites.map((s) => ({ ...s, source: 'checks/parking.ts' })),
  ...householdsSuites.map((s) => ({ ...s, source: 'checks/households.ts' })),
  ...collectionSuites.map((s) => ({ ...s, source: 'checks/collection.ts' })),
  ...insolvencySuites.map((s) => ({ ...s, source: 'checks/insolvency.ts' })),
  ...averageSuites.map((s) => ({ ...s, source: 'checks/average.ts' })),
  ...lectureSuites.map((s) => ({ ...s, source: 'checks/lecture.ts' })),
  ...licenceSuites.map((s) => ({ ...s, source: 'checks/licence.ts' })),
  ...renewalSuites.map((s) => ({ ...s, source: 'checks/renewal.ts' })),
  ...incidentSuites.map((s) => ({ ...s, source: 'checks/incident.ts' })),
  ...servicesSuites.map((s) => ({ ...s, source: 'checks/services.ts' })),
  ...accidentSuites.map((s) => ({ ...s, source: 'checks/accident.ts' })),
  ...filingSuites.map((s) => ({ ...s, source: 'checks/filing.ts' })),
  ...equalitySuites.map((s) => ({ ...s, source: 'checks/equality.ts' })),
  ...workProtectionSuites.map((s) => ({ ...s, source: 'checks/workProtection.ts' })),
  ...mobilitySuites.map((s) => ({ ...s, source: 'checks/mobility.ts' })),
  ...cycleSuites.map((s) => ({ ...s, source: 'checks/cycle.ts' })),
  ...travelSuites.map((s) => ({ ...s, source: 'checks/travel.ts' })),
  ...roadDutySuites.map((s) => ({ ...s, source: 'checks/roadDuties.ts' })),
  ...residentSuites.map((s) => ({ ...s, source: 'checks/resident.ts' })),
  ...familyChangeSuites.map((s) => ({ ...s, source: 'checks/familyChange.ts' })),
]
export { suites }
