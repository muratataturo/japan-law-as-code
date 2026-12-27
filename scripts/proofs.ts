import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { createInterface } from 'node:readline'
import {
  openSync,
  closeSync,
  createReadStream,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import holidays from '../data/cabinet-holidays.json' with { type: 'json' }
import wages from '../data/wages.json' with { type: 'json' }
import manifest from '../proofs/manifest.json' with { type: 'json' }
import type { Facts } from '../src/engine.ts'
import { decide as evaluate, getRule, rules } from '../src/registry.ts'
import { leaveBand } from '../src/rules/labor.ts'
import { defaultCap, interestCap } from '../src/rules/interest.ts'
import { twoThirds, third, majority } from '../src/rules/votes.ts'
import { checkFamilyProof, familyNames, familyProof } from './family-proof.ts'
import { checkSalaryProof, salaryProof, salaryNames } from './salary-proof.ts'
import { thousand } from '../src/rules/tax.ts'

const read = (file: string) => readFileSync(file, 'utf8')
const version = read('lean-toolchain').trim().split(':v')[1]
const theoremFile = 'proofs/JapanLaw.lean'
const body = read(theoremFile)
const names = Array.from(body.matchAll(/^theorem (\w+)/gm), (m) => m[1])
assert.equal(new Set(names).size, names.length)
assert.deepEqual(
  names,
  manifest.map((row) => row[0]),
)
assert.doesNotMatch(body, /\b(sorry|admit|axiom|unsafe|native_decide)\b/)
for (const [, ids] of manifest) for (const id of ids) assert.ok(getRule(id), id)

const byRule: Record<string, number> = {}
const ruleNames = rules.map((r) => r.id).sort()
assert.deepEqual([...new Set(manifest.flatMap((row) => row[1]))].sort(), ruleNames, 'Missing theorem mapping')
const decide: typeof evaluate = (id, input) => {
  const d = evaluate(id, input)
  assert.ok(!['invalid', 'unsupported', 'missing'].includes(d.status), id + ' ' + d.detail)
  byRule[id] = (byRule[id] ?? 0) + 1
  return d
}
const applicability = 'standard'
const family = { spouse: 'yes', children: 0, grandchildren: 0, ancestors: 0, full: 0, half: 0, applicability }
const estate = (k: number) => decide('estate', { ...family, taxable: k * 1000 }).values.tax
const day = (i: number) => new Date(Date.UTC(2024, 0, 1 + i)).toISOString().slice(0, 10)
const regions = Object.entries(wages.regions)
const ordinal = (s: string) => Date.parse(s) / 86400000
const iso = (d: number) => new Date(d * 86400000).toISOString().slice(0, 10)
function compare(line: string) {
  const [kind, ...raw] = line.split(',')
  assert.ok(
    raw.every((x) => /^\d+$/.test(x) && Number.isSafeInteger(Number(x))),
    line,
  )
  const [x, y, z, u, v] = raw.map(Number)
  const equal = (actual: unknown, expected: unknown) => assert.equal(actual, expected, line)
  switch (kind) {
    case 'benefitqual':
      equal(decide(kind, { applicability, insuredMonths: x, scheme: 'child' }).values.shortfall, y)
      break
    case 'benefitend': {
      const r = decide(kind, {
        applicability,
        born: iso(x),
        stage: ['ordinary', 'first', 'second'][y],
      }).values
      equal(r.reaches, iso(z))
      equal(r.end, iso(u))
      break
    }
    case 'benefitdays':
      equal(
        decide(kind, {
          applicability,
          fromDay: day(0),
          throughDay: day(y - 1),
          unitKind: x ? 'final' : 'regular',
        }).values.paidDays,
        z,
      )
      break
    case 'childwork':
      equal(decide(kind, { applicability, workDays: x, workMinutes: y }).status, z ? 'met' : 'unmet')
      break
    case 'birthwork': {
      const r = decide(kind, { applicability, birthDays: x, workDays: y, workMinutes: z })
      equal(r.values.dayLimit, u)
      equal(r.status, v ? 'met' : 'unmet')
      break
    }
    case 'carework':
      equal(decide(kind, { applicability, calendarDays: x, workDays: y }).status, z ? 'met' : 'unmet')
      break
    case 'leavepay':
      equal(
        decide(kind, { applicability, wageDay: x, paidDays: y, priorDays: u, unitPay: z }).values.benefit,
        v,
      )
      break
    case 'birthpay':
      equal(decide(kind, { applicability, wageDay: x, birthDays: y, unitPay: z }).values.benefit, u)
      break
    case 'carepay':
      equal(decide(kind, { applicability, wageDay: x, paidDays: y, unitPay: z }).values.benefit, u)
      break
    case 'supportpay': {
      const r = decide(kind, {
        applicability,
        wageDay: x,
        supportDays: y,
        partner: z ? 'enough' : 'short',
      }).values
      equal(r.days, u)
      equal(r.benefit, v)
      break
    }
    case 'shortpay': {
      const r = decide(kind, { applicability, baseMonth: x, shortWage: y }).values
      equal(r.rate, z)
      equal(r.benefit, u)
      break
    }
    case 'benefitfree':
      equal(decide(kind, { applicability, kind: 'short', benefit: x }).values.included, y)
      break
    case 'leavefile':
    case 'carefile': {
      const r = decide(kind, {
        applicability,
        ...(kind === 'leavefile' ? { fromDay: iso(x) } : { endDay: iso(x - 1) }),
      })
      if (z === 0) equal(r.status, 'review')
      else {
        equal(r.values.nominal, iso(y))
        equal(r.values.deadline, iso(z))
      }
      break
    }
    case 'leavepremium':
    case 'motherpremium':
      equal(decide(kind, { applicability, fromDay: iso(x), throughDay: iso(y) }).values.count, z)
      break
    case 'leavebonus': {
      const r = decide(kind, { applicability, fromDay: iso(x), throughDay: iso(y), bonusDay: iso(z) })
      equal(r.status, v ? 'met' : 'unmet')
      equal(r.values.oneMonth, iso(u))
      break
    }
    case 'carepension':
      equal(decide(kind, { applicability, born: iso(x), applied: iso(y) }).values.count, z)
      break
    case 'schoolstart': {
      const r = decide(kind, { born: iso(x) }).values
      equal(r.elementary, iso(y))
      equal(r.middle, iso(z))
      equal(r.end, iso(u))
      break
    }
    case 'nurseage': {
      const r = decide(kind, { born: iso(x) }).values
      equal(r.ninth, iso(y))
      equal(r.end, iso(z))
      break
    }
    case 'nursecause':
      equal(
        decide(kind, {
          cause: [
            'illness',
            'vaccine',
            'checkup',
            'closure',
            'suspended',
            'ceremony',
            'event',
            'storm',
            'other',
          ][x],
        }).status,
        ['unmet', 'met', 'review'][y],
      )
      break
    case 'parententry':
      equal(
        decide(kind, {
          applicability,
          contractEnd: ['open', 'continuing', 'ending'][x],
          agreement: y ? 'excluded' : 'none',
        }).status,
        z ? 'met' : 'unmet',
      )
      break
    case 'parentparts': {
      const r = decide(kind, { applicability, parts: x })
      equal(r.values.remaining, y)
      equal(r.status, x + y === 2 ? 'met' : 'unmet')
      break
    }
    case 'parentend': {
      const r = decide(kind, {
        applicability,
        born: iso(x),
        stage: ['ordinary', 'first', 'second'][y],
      }).values
      equal(r.months, z)
      equal(r.end, iso(u))
      break
    }
    case 'parentplus': {
      const r = decide(kind, { applicability, born: iso(x), planned: iso(y), partner: iso(x), usedDays: z })
      equal(r.status, v ? 'met' : 'unmet')
      equal(r.values.remaining, u)
      equal(r.values.end, v ? iso(v) : undefined)
      break
    }
    case 'parentnotice':
      for (const delta of [-1, 0, 1]) {
        const r = decide(kind, {
          applicability,
          applied: iso(x),
          planned: iso(z + delta),
          kind: ['ordinary', 'extend', 'urgent'][y],
        })
        equal(r.values.latest, iso(z))
        equal(r.status, delta < 0 ? 'unmet' : 'met')
      }
      break
    case 'shortshift': {
      const r = decide(kind, { applicability, scheduledMinutes: x })
      equal(r.values.over, y)
      equal(r.status, y ? 'met' : 'unmet')
      break
    }
    case 'flexwork':
      equal(decide(kind, { applicability, measures: x }).values.shortfall, y)
      break
    case 'flexdays': {
      const d = decide(kind, { applicability, supportDays: x })
      equal(d.values.shortfall, y)
      equal(d.status, y ? 'unmet' : 'met')
      if (x <= 31) {
        const r = decide('flexremote', { applicability, remoteDays: x })
        equal(r.values.shortfall, y)
        equal(r.status, y ? 'unmet' : 'met')
      }
      break
    }
    case 'familySpan':
      for (const support of ['family', 'child']) {
        const f = { applicability, support, spanMonths: x }
        equal(decide('familyexempt', f).status, y ? 'met' : 'unmet')
        equal(decide('familynight', f).status, z ? 'met' : 'unmet')
      }
      break
    case 'familyhours':
      for (const support of ['family', 'child'])
        for (const window of ['month', 'year']) {
          const r = decide(kind, { applicability, support, window, extended: x })
          const n = window === 'year' ? z : y
          equal(r.values.excess, n)
          equal(r.status, n ? 'unmet' : 'met')
        }
      break
    case 'parentpublish': {
      const r = decide(kind, { employees: x })
      equal(r.values.required, y)
      equal(r.values.minimum, y)
      break
    }
    case 'careoptions':
      equal(decide(kind, { applicability, careMonths: x, uses: y }).status, z ? 'met' : 'unmet')
      break
    case 'careinfo': {
      const d = decide(kind, { workerBirth: iso(x), yearStart: y })
      if (z === 0) {
        equal(d.status, 'review')
        break
      }
      const r = d.values
      equal(r.first, iso(z))
      equal(r.last, iso(u))
      equal(r.birthday, iso(v))
      break
    }
    case 'estateprice': {
      const r = decide(kind, { applicability, net: x, count: y })
      equal(r.values.amount, z)
      equal(r.values.taxable, u)
      break
    }
    case 'deathBenefit': {
      for (const id of ['lifeallowance', 'deathpay']) {
        const r = decide(id, { applicability, received: x, count: y, recipients: z ? 'heirs' : 'other' })
        equal(r.values.limit, u)
        equal(r.values.included, v)
        equal(r.values.exempt, x - v)
      }
      break
    }
    case 'credits': {
      const f = { applicability, age: x }
      equal(decide('minorcredit', f).values.credit, y)
      equal(decide('disabilitycredit', { ...f, kind: 'general' }).values.credit, z)
      equal(decide('disabilitycredit', { ...f, kind: 'special' }).values.credit, u)
      break
    }
    case 'spousecap': {
      const r = decide(kind, {
        applicability,
        family: ['child', 'parent', 'sibling', 'alone'][x],
        net: y * 1000,
        acquired: z * 1000,
      })
      equal(r.values.ceiling, u * 1000)
      equal(r.values.within, v)
      break
    }
    case 'surcharge': {
      const relation = ['spouse', 'direct', 'represent', 'adopted', 'grandchild', 'sibling', 'other'][x]
      equal(decide(kind, { applicability, relation }).values.rate, y)
      break
    }
    case 'funeral': {
      const expense = ['burial', 'transport', 'wake', 'religious', 'return', 'grave', 'memorial'][x]
      equal(decide(kind, { applicability, expense }).values.deductible, y)
      break
    }
    case 'ritualasset': {
      const use = ['worship', 'investment', 'stock'][x]
      equal(decide(kind, { applicability, use }).values.exempt, y)
      break
    }
    case 'giftperiod': {
      const fromNumber = (n: number) => String(n).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3')
      const r = decide(kind, { applicability, opened: fromNumber(x) })
      equal(r.values.first, fromNumber(y))
      equal(r.values.recentStart, fromNumber(z))
      equal(r.values.end, fromNumber(x))
      break
    }
    case 'giftadd': {
      const r = decide(kind, { applicability, opened: '2031-07-03', recent: x, earlier: y })
      equal(r.values.added, z)
      equal(r.values.deduction, x + y - z)
      break
    }
    case 'renounce': {
      const r = decide(kind, { applicability, known: iso(x) })
      equal(r.values.first, iso(x + 1))
      equal(r.values.end, iso(y))
      break
    }
    case 'legitime': {
      const r = decide(kind, { applicability, opened: iso(x), discovered: iso(y) })
      equal(r.values.shortEnd, iso(z))
      equal(r.values.longEnd, iso(u))
      equal(r.values.end, iso(v))
      break
    }
    case 'lastreturn':
    case 'estatefile': {
      const r = decide(kind, { applicability, known: iso(x) })
      if (!z) equal(r.status, 'review')
      else {
        equal(r.values.first, iso(x + 1))
        equal(r.values.end, iso(y))
        equal(r.values.adjusted, iso(z))
      }
      break
    }
    case 'giftfile': {
      const r = decide(kind, { applicability, givenYear: x })
      equal(r.values.first, iso(y))
      equal(r.values.end, iso(z))
      equal(r.values.adjusted, iso(u))
      break
    }
    case 'landheir': {
      for (const [a, b] of [
        [x, y],
        [y, x],
      ]) {
        const r = decide(kind, { applicability, known: iso(a), acquired: iso(b) })
        equal(r.values.first, iso(z))
        equal(r.values.end, iso(u))
      }
      break
    }
    case 'landdivide':
    case 'landname': {
      const r = decide(
        kind,
        kind === 'landname'
          ? { applicability, changed: iso(x) }
          : { applicability: 'share', divided: iso(x) },
      )
      equal(r.values.first, iso(y))
      equal(r.values.end, iso(z))
      if (kind === 'landdivide' && iso(x) >= '2024-04-01')
        equal(decide(kind, { applicability: 'notice', divided: iso(x) }).values.end, iso(z))
      break
    }
    case 'residents':
      for (const id of ['movein', 'movewithin', 'household']) {
        const r = decide(id, { applicability, occurred: iso(x) })
        equal(r.values.first, iso(x + 1))
        equal(r.values.end, iso(y))
      }
      break
    case 'moveout':
      equal(
        decide(kind, { applicability, leaving: iso(x), submitted: iso(y) }).status,
        ['unmet', 'met', 'review'][z],
      )
      break
    case 'standardpay':
      equal(decide(kind, { applicability, remuneration: x }).values.grade, y)
      break
    case 'sick': {
      const r = decide(kind, { applicability, absent: 4, average: x })
      equal(r.values.dailyBase, y)
      equal(r.values.daily, z)
      break
    }
    case 'absence':
      equal(decide('sick', { applicability, absent: x, average: 300000 }).values.days, y)
      break
    case 'maternity': {
      const r = decide(kind, {
        applicability: y ? 'multiple' : 'single',
        expectedBirth: iso(20000),
        actualBirth: iso(x),
        average: 170000,
      })
      equal(r.values.start, iso(z))
      equal(r.values.end, iso(x + 56))
      equal(r.values.days, u)
      equal(r.values.total, u * v)
      break
    }
    case 'baby':
      equal(decide(kind, { applicability: 'basic', infants: x }).values.total, y)
      equal(decide(kind, { applicability: 'included', infants: x }).values.total, z)
      break
    case 'benefitlimit': {
      const a = decide(kind, { applicability: 'birth', trigger: iso(x) })
      const b = decide(kind, { applicability: 'high', trigger: iso(x) })
      equal(a.values.start, iso(y))
      equal(a.values.end, iso(z))
      equal(b.values.start, iso(u))
      equal(b.values.end, iso(v))
      break
    }
    case 'retired':
      equal(decide('nhi', { applicability, retired: iso(x) }).values.day14, iso(y))
      equal(decide('voluntary', { applicability, continuous: 2, retired: iso(x) }).values.nominal, iso(z))
      break
    case 'medicalAge':
      equal(decide('seniorcover', { applicability: 'ordinary', age: x }).values.included, y)
      if (x >= 65) equal(decide('seniorcover', { applicability: 'recognized', age: x }).values.included, z)
      equal(decide('carecover', { applicability: 'none', age: x }).values.category, u)
      equal(decide('carecover', { applicability: 'insured', age: x }).values.category, v)
      break
    case 'seniorrate':
      equal(decide(kind, { applicability: ['ordinary', 'middle', 'active'][x] }).values.percent, y)
      break
    case 'childamount': {
      const r = decide(kind, { applicability, siblings: x, older: y, underThree: z })
      equal(r.values.added, u)
      equal(r.values.amount, v)
      break
    }
    case 'copay': {
      const r = decide(kind, { born: iso(x), serviceDay: iso(y), applicability: 'normal' })
      equal(r.values.percent, z)
      equal(r.values.schoolEnd, iso(u))
      equal(r.values.older, iso(v))
      break
    }
    case 'childage': {
      const r = decide(kind, { applicability, born: iso(x) })
      equal(r.values.revised, iso(y))
      equal(r.values.last, iso(z))
      equal(r.values.siblingEnd, iso(u))
      break
    }
    case 'childmonth':
      equal(decide(kind, { applicability, coveredDay: iso(x) }).values.payment, iso(y).slice(0, 7))
      break
    case 'childrequest': {
      const r = decide(kind, { applicability: 'birth', eventDay: iso(x), applied: iso(y) })
      equal(r.values.exception, z)
      equal(r.values.first, iso(u))
      break
    }
    case 'national':
      equal(decide('national', { age: x, applicability: 'own' }).values.category, y)
      equal(decide('national', { age: x, applicability: 'spouse' }).values.category, z)
      equal(decide('kosei', { age: x, applicability }).values.member, u)
      break
    case 'pensionbase':
      equal(decide(kind, { age: x, qualified: y, applicability }).status, z ? 'met' : 'unmet')
      break
    case 'pensionwork':
      equal(
        decide(kind, { age: x, qualified: y, employeeMonths: z, applicability }).status,
        u ? 'met' : 'unmet',
      )
      break
    case 'pensionstart': {
      const result = decide(kind, { born: iso(x), applicability })
      equal(result.values.reached, iso(y))
      equal(result.values.startMonth, iso(z).slice(0, 7))
      break
    }
    case 'pensionpay':
    case 'pensiondue': {
      const result = decide(kind, { coveredDay: iso(x), applicability })
      equal(result.values.nominal, iso(y))
      equal(result.values[kind === 'pensionpay' ? 'paidOn' : 'due'], iso(z))
      break
    }
    case 'pensionfee':
      equal(
        decide(kind, { fiscal: x ? 'fy27' : 'fy26', applicability: y ? 'extra' : 'standard' }).values.monthly,
        z,
      )
      break
    case 'jobcover':
      equal(decide(kind, { weekly: x, prospect: y, applicability }).status, z ? 'met' : 'unmet')
      break
    case 'jobmonth':
      for (const [applicability, ok] of [
        ['ordinary', z],
        ['fallback', u],
      ] as const)
        equal(decide(kind, { paidDays: x, paidMinutes: y, applicability }).status, ok ? 'met' : 'unmet')
      break
    case 'jobqual':
      for (const [applicability, ok] of [
        ['ordinary', z],
        ['special', u],
      ] as const)
        equal(decide(kind, { recentTwo: x, recentOne: y, applicability }).status, ok ? 'met' : 'unmet')
      break
    case 'jobwait':
      equal(decide(kind, { idle: x }).values.remaining, y)
      break
    case 'jobdays':
      for (const [applicability, days] of [
        ['ordinary', z],
        ['special', u],
        ['difficulty', v],
      ] as const)
        equal(decide(kind, { separation: x, earnedYears: y, applicability }).values.days, days)
      break
    case 'jobsenior':
      equal(decide(kind, { seniorMonths: x, daysLeft: y, applicability }).values.days, z)
      break
    case 'regulations':
      equal(decide(kind, { workers: x, applicability }).values.required, y)
      break
    case 'protection':
      for (const reason of ['injury', 'birth'])
        equal(decide(kind, { reason, elapsed: x, applicability }).values.restricted, y)
      break
    case 'hours': {
      const d = decide(kind, { longest: x, weekly: y, applicability })
      equal(d.values.dayOver, z)
      equal(d.values.weekOver, u)
      equal(d.status, z + u ? 'unmet' : 'met')
      break
    }
    case 'dayoff': {
      const d = decide(kind, { cycle: x ? 'four' : 'week', daysOff: y })
      equal(d.values.missing, z)
      equal(d.status, z ? 'unmet' : 'met')
      break
    }
    case 'overtime': {
      const d = decide(kind, { regime: y ? 'annual' : 'ordinary', window: x ? 'year' : 'month', extended: z })
      equal(d.values.limitMinutes, u)
      equal(d.values.extra, v)
      equal(d.status, v ? 'unmet' : 'met')
      break
    }
    case 'workload':
      equal(decide(kind, { span: x, combined: y, applicability }).status, z ? 'met' : 'unmet')
      break
    case 'premium': {
      const d = decide(kind, { band: ['regular', 'extra', 'over', 'holiday'][x], night: y ? 'yes' : 'no' })
      equal(d.values.extraRate, z)
      equal(d.values.totalRate, z + 100)
      break
    }
    case 'suspension':
      equal(decide(kind, { averagePay: x, paid: y, applicability }).status, z ? 'met' : 'unmet')
      break
    case 'finalpay':
      equal(decide(kind, { afterRequest: x, applicability }).values.over, y)
      break
    case 'prenatal':
      equal(decide(kind, { pregnancy: x ? 'multiple' : 'single' }).values.weeks, y)
      break
    case 'feeding':
      equal(decide(kind, { infantMonths: x, applicability }).values.times, y)
      break
    case 'retirement': {
      const v = decide(kind, { retirementAge: x, applicability }).values
      equal(v.minimumMet, y)
      equal(v.measures, z)
      break
    }
    case 'familydays':
      for (const r of [
        decide('childcare', { childrenCount: x, childUsed: y, applicability }),
        decide('carebreak', { familyCount: x, careUsed: y, applicability }),
      ]) {
        equal(r.values.limit, z)
        equal(r.values.remaining, u)
      }
      break
    case 'leaveperiod': {
      const r = x
        ? decide('papaleave', { birthDays: y, birthTimes: z, applicability })
        : decide('careleave', { careDays: y, careTimes: z, applicability })
      equal(r.status, u ? 'met' : 'unmet')
      break
    }
    case 'thresholds': {
      for (const id of ['alcohol', 'tobacco']) equal(decide(id, { age: x }).values.ageEligible, y)
      equal(decide('blueticket', { age: x }).values.ageEligible, z)
      equal(decide('criminalage', { age: x }).values.excluded, 1 - u)
      break
    }
    case 'walkedge': {
      const d = decide(kind, { route: ['path', 'marked', 'blocked', 'none', 'danger'][x] })
      equal(d.status, 'calculated')
      equal(d.values.path, y)
      equal(d.values.right, z)
      equal(d.values.leftOption, u)
      equal(d.values.avoid, v)
      break
    }
    case 'footcross': {
      const d = decide(kind, {
        place: ['on', 'near', 'far', 'forbidden'][x],
        direction: ['straight', 'allowed', 'diagonal'][y],
        position: ['apart', 'signal', 'close'][z],
      })
      equal(d.status, 'calculated')
      equal(d.values.restricted, u)
      equal(d.values.location, v)
      equal(d.values.slant, Number(raw[5]))
      equal(d.values.close, Number(raw[6]))
      break
    }
    case 'bikestrip': {
      const d = decide(kind, { strip: ['left', 'right', 'closed'][x], crowd: ['clear', 'blocked'][y] })
      equal(d.status, 'calculated')
      equal(d.values.allowed, z)
      break
    }
    case 'bikefoot': {
      const d = decide(kind, { situation: ['regular', 'blocked', 'marked', 'obstruct', 'empty'][x] })
      equal(d.status, 'calculated')
      equal(d.values.marked, y)
      equal(d.values.slow, z)
      equal(d.values.stop, u)
      break
    }
    case 'bikepass': {
      const d = decide(kind, { action: ['short', 'wide', 'change'][x] })
      equal(d.status, 'calculated')
      equal(d.values.adjust, y)
      equal(d.values.left, z)
      equal(d.values.overtake, u)
      break
    }
    case 'crossyield': {
      const d = decide(kind, { state: ['crossing', 'intent', 'hidden', 'clear'][x] })
      equal(d.status, 'calculated')
      equal(d.values.ready, y)
      equal(d.values.stop, z)
      equal(d.values.yield, u)
      break
    }
    case 'crossblind': {
      const d = decide(kind, { signal: ['open', 'closed'][x] })
      equal(d.status, 'calculated')
      equal(d.values.stop, y)
      break
    }
    case 'crosspass': {
      const d = decide(kind, { distance: x, action: ['change', 'straight', 'closed'][y] })
      equal(d.status, 'calculated')
      equal(d.values.banned, z)
      equal(d.values.limit, u)
      break
    }
    case 'unmarked': {
      const d = decide(kind, { scene: ['crossing', 'waiting', 'away'][x] })
      equal(d.status, 'calculated')
      equal(d.values.protect, y)
      break
    }
    case 'stopline': {
      const d = decide(kind, { sign: ['line', 'none', 'undesignated', 'controlled'][x] })
      equal(d.status, 'calculated')
      equal(d.values.stop, y)
      equal(d.values.line, z)
      break
    }
    case 'slowzone': {
      const d = decide(kind, {
        location: ['sign', 'corner', 'crest', 'downhill', 'blind', 'priority', 'controlled', 'elsewhere'][x],
      })
      equal(d.status, 'calculated')
      equal(d.values.slow, y)
      break
    }
    case 'railstop': {
      const d = decide(kind, { condition: ['alarm', 'jam', 'clear'][x], signal: ['none', 'go', 'red'][y] })
      equal(d.status, 'calculated')
      equal(d.values.banned, z)
      equal(d.values.stop, u)
      break
    }
    case 'emergency': {
      const d = decide(kind, { place: ['junction', 'elsewhere'][x], way: ['both', 'left', 'right'][y] })
      equal(d.status, 'calculated')
      equal(d.values.right, z)
      equal(d.values.stop, u)
      break
    }
    case 'horn': {
      const d = decide(kind, { use: ['point', 'zone', 'duty', 'danger', 'courtesy'][x] })
      equal(d.status, 'calculated')
      equal(d.values.mandatory, y)
      equal(d.values.banned, z)
      break
    }
    case 'jamblock': {
      const d = decide(kind, { scene: ['junction', 'free', 'crossing', 'rail', 'marked', 'clear'][x] })
      equal(d.status, 'calculated')
      equal(d.values.banned, y)
      break
    }
    case 'schoolbus': {
      const d = decide(kind, { bus: ['boarding', 'other', 'route'][x] })
      equal(d.status, 'calculated')
      equal(d.values.slow, y)
      equal(d.values.check, z)
      break
    }

    case 'visitweeks':
    case 'pregend':
    case 'sexbias':
    case 'powercheck':
    case 'customercheck':
    case 'reportharm':
    case 'equalpart':
    case 'explainpart':
    case 'unionharm':
    case 'bargain':
    case 'strikevote': {
      const vectors = Object.entries(
        {
          visitweeks: { visitAdvice: 'regular directed after review', gestation: '' },
          pregend: {
            maternityStage: 'pregnant recent later review',
            otherProof: 'absent claim proved review',
          },
          sexbias: {
            jobPhase: 'hire place type end other review',
            jobGround: 'direct indirect positive review',
          },
          powercheck: {
            powerRelation: 'yes no review',
            powerRange: 'yes no review',
            powerImpact: 'yes no review',
          },
          customercheck: {
            clientRelation: 'yes no review',
            clientRange: 'yes no review',
            clientImpact: 'yes no review',
          },
          reportharm: {
            reportTopic: 'power customer sexual job pregnancy review',
            reportAction: 'report witness applicant review',
            reportConsequence: 'because timing review',
          },
          equalpart: {
            shortKind: 'short fixed both other review',
            sameDuties: 'same different review',
            sameRange: 'same different review',
          },
          explainpart: {
            shortKind: 'short fixed both other review',
            explainWhen: 'hire request harm review',
          },
          unionharm: {
            unionActivity: 'member organize lawful petition review',
            unionHarm: 'because timing other review',
          },
          bargain: {
            bargainingParty: 'representative individual review',
            bargainingReason: 'without with disputed review',
          },
          strikevote: { voteMethod: 'members delegates stricter other review', voteMembers: '', voteYes: '' },
        }[kind],
      )
      const fields = getRule(kind)!.fields
      assert.deepEqual(
        Object.keys(fields),
        vectors.map(([key]) => key),
        line,
      )
      equal(raw.length, vectors.length + (kind === 'strikevote' ? 3 : 1))
      const inputs = Object.fromEntries(
        vectors.map(([key, label], i) => {
          const f = fields[key],
            v = Number(raw[i])
          if (!label) {
            assert.equal(f.type, 'integer')
            return [key, v]
          }
          const options = label.split(' ')
          assert.ok(f.type === 'choice')
          assert.deepEqual(Object.keys(f.choices), options, line)
          assert.ok(v < options.length, line)
          return [key, options[v]]
        }),
      )
      const code = Number(raw[vectors.length])
      const d = evaluate(kind, inputs)
      byRule[kind] = (byRule[kind] ?? 0) + 1
      if (!code || (kind === 'strikevote' && code === 3)) {
        equal(d.status, code === 0 ? 'review' : 'invalid')
        assert.deepEqual(d.values, {}, line)
      } else if (kind === 'strikevote') {
        assert.ok(code === 1 || code === 2)
        equal(d.status, code === 2 ? 'met' : 'unmet')
        assert.deepEqual(d.values, { minimum: v, shortfall: Number(raw[5]) }, line)
      } else {
        equal(d.status, 'calculated')
        const check = { count: code - 1, all: Number(code === 4) }
        const answer = {
          visitweeks: { weeks: code },
          pregend: { special: code - 1 },
          sexbias: { article: code },
          powercheck: check,
          customercheck: check,
          reportharm: { banned: code },
          equalpart: { eligible: code - 1 },
          explainpart: { paragraph: code },
          unionharm: { item: code },
          bargain: { banned: code - 1 },
        }
        assert.deepEqual(d.values, answer[kind], line)
      }
      break
    }
    case 'payfile':
    case 'pensionfile':
    case 'townfile':
    case 'yearadjust':
    case 'onestop':
    case 'sideprofit':
    case 'fileday': {
      const vectors = Object.entries(
        {
          payfile: {
            filingPay: '',
            filingCase: 'one many special review',
            filingOther: '',
            secondPay: '',
            filingCredits: '',
          },
          pensionfile: { pensionKind: 'source abroad unusual review', filePension: '', pensionOther: '' },
          townfile: {
            localReturn: 'sent none exception review',
            localIncome: 'onlypay onlypension side various unreported review',
          },
          yearadjust: {
            adjustPay: '',
            adjustSituation: 'year joined separate retired disaster review',
            adjustForm: 'filed missing review',
          },
          onestop: {
            filingRoute: 'none income local must review',
            recipients: '',
            noticeState: 'all missing mismatch review',
          },
          sideprofit: { sideKind: 'ordinary payroll business mixed review', sideSales: '', sideCosts: '' },
          fileday: { returnKind: 'ordinary refund special review', incomeYear: '' },
        }[kind],
      )
      const fields = getRule(kind)!.fields
      assert.deepEqual(
        Object.keys(fields),
        vectors.map(([key]) => key),
        line,
      )
      equal(raw.length, vectors.length + 3)
      const inputs = Object.fromEntries(
        vectors.map(([key, label], i) => {
          const f = fields[key],
            v = Number(raw[i])
          if (!label) {
            assert.equal(f.type, 'integer')
            return [key, v]
          }
          const options = label.split(' ')
          assert.ok(f.type === 'choice')
          assert.deepEqual(Object.keys(f.choices), options, line)
          assert.ok(v < options.length, line)
          return [key, options[v]]
        }),
      )
      const code = Number(raw[vectors.length])
      const d = evaluate(kind, inputs)
      byRule[kind] = (byRule[kind] ?? 0) + 1
      const x = Number(raw[vectors.length + 1]),
        y = Number(raw[vectors.length + 2])
      if (code === 2 || code === 3) {
        equal(d.status, code === 2 ? 'review' : 'invalid')
        assert.deepEqual(d.values, {}, line)
      } else {
        equal(d.status, 'calculated')
        if (kind === 'fileday') {
          const calendar = Number(inputs.incomeYear) + 1
          assert.deepEqual(
            d.values,
            { first: calendar + '-02-16', end: calendar + '-03-15', adjusted: calendar + '-03-' + x },
            line,
          )
        } else if (kind === 'sideprofit') {
          assert.deepEqual(d.values, { amount: y ? -x : x }, line)
        } else if (kind === 'townfile') assert.deepEqual(d.values, { separate: code }, line)
        else
          assert.deepEqual(
            d.values,
            { eligible: code, ...(x ? { combined: x - 1 } : {}), ...(y ? { limit: y } : {}) },
            line,
          )
      }
      break
    }
    case 'acccover':
    case 'commuteway':
    case 'accmed':
    case 'accdays':
    case 'accpay':
    case 'accbase':
    case 'acccharge':
    case 'accclaim':
    case 'accassist':
    case 'injuryreport': {
      const vectors = Object.entries(
        {
          acccover: { workerCase: 'employee part unsure', injuryCause: 'task site private unsure' },
          commuteway: {
            journey: 'ordinary business other unsure',
            stop: 'direct minor returning during private unsure',
          },
          accmed: { incident: 'work commute unsure', careSite: 'designated other mistaken unsure' },
          accdays: {
            incident: 'work commute unsure',
            absence: 'full part unsure',
            lostDays: '',
            payment: 'count amount',
            dailyBasis: '',
          },
          accpay: { benefitDay: 'eligible waiting special unsure', dailyBasis: '' },
          accbase: { wageCase: 'standard other unsure', injuryMonth: '', priorWages: '' },
          acccharge: {
            firstPayment: 'both outside third settled unsure',
            workerHealth: 'regular special unsure',
            careTotal: '',
          },
          accclaim: {
            claimType: 'care absence disability survivors funeral nursing unsure death treatment all',
          },
          accassist: { difficulty: 'refused unregistered retired assistance unsure' },
          injuryreport: { reportCase: 'death injury unsure', awayDays: '', occurredMonth: '' },
        }[kind],
      )
      const fields = getRule(kind)!.fields
      assert.deepEqual(
        Object.keys(fields),
        vectors.map(([key]) => key),
        line,
      )
      equal(raw.length, vectors.length + 8)
      const inputs = Object.fromEntries(
        vectors.map(([key, label], i) => {
          const f = fields[key],
            v = Number(raw[i])
          if (!label) {
            assert.equal(f.type, 'integer')
            return [key, v]
          }
          const options = label.split(' ')
          assert.ok(f.type === 'choice')
          assert.deepEqual(Object.keys(f.choices), options, line)
          assert.ok(v < options.length, line)
          return [key, options[v]]
        }),
      )
      const code = Number(raw[vectors.length])
      const d = evaluate(kind, inputs)
      byRule[kind] = (byRule[kind] ?? 0) + 1
      const [x, y, z, a, b, c, t] = raw.slice(vectors.length + 1).map(Number)
      if (code === 2) {
        equal(d.status, 'review')
        assert.deepEqual(d.values, {}, line)
      } else if (kind === 'acccover' || kind === 'commuteway') {
        equal(d.status, code ? 'met' : 'unmet')
        assert.deepEqual(d.values, kind === 'acccover' ? { related: code } : { onRoute: code }, line)
      } else {
        equal(d.status, 'calculated')
        const display = (values: Record<string, number | string>) => assert.deepEqual(d.values, values, line)
        switch (kind) {
          case 'accmed':
            display({
              form: (
                { 5: '第5号', 7: '第7号（1）', 163: '第16号の3', 165: '第16号の5（1）' } as Record<
                  number,
                  string
                >
              )[code],
              direct: x,
            })
            break
          case 'accdays':
            display({
              waiting: x,
              paid: y,
              company: z,
              ...(t ? { benefit: a, addition: b, perDay: c, subtotal: t } : {}),
            })
            break
          case 'accpay':
            display({ benefit: x, addition: y, perDay: z })
            break
          case 'accbase':
            display({ calendarDays: x, rounded: y, basis: z })
            break
          case 'acccharge':
            display({ deduction: x, ...(code ? { limit: y } : {}) })
            break
          case 'accclaim':
            if (code === 7) {
              display({ funeral: b, survivors: a })
              break
            }
            if (code === 8) {
              display({ care: x, absence: y })
              break
            }
            if (code === 9) {
              display({ care: x, absence: y, disability: z, survivors: a, funeral: b, nursing: c })
              break
            }
            display({
              years: x,
              from: [
                '療養費を支出した日ごとの翌日',
                '賃金を受けない日ごとの翌日',
                '傷病が治った日（症状固定を含む）の翌日',
                '被災労働者が亡くなった日の翌日',
                '介護を受けた月の翌月1日',
              ][y],
            })
            break
          case 'accassist':
            display(code ? { support: 1 } : { claim: 1 })
            break
          case 'injuryreport':
            display(
              code === 0
                ? { timing: 'none' }
                : code === 1
                  ? { timing: 'prompt' }
                  : { timing: 'quarter', month: x, nextYear: y },
            )
            break
          default:
            throw Error(line)
        }
      }
      break
    }
    case 'svcqual':
    case 'svcquit':
    case 'svcfee':
    case 'svcgoods':
    case 'visitkind':
    case 'cashsale':
    case 'coolnotice':
    case 'coolcost':
    case 'unordered': {
      const vectors = Object.entries(
        {
          svcqual: {
            service: 'esthetic medical language tutor cram computer match other',
            period: 'brief middle long unclear',
            contractPrice: '',
            usage: 'private business unclear',
          },
          svcquit: {
            subject: 'direct right unclear',
            window: 'elapsed open ended unclear',
            applicability: 'standard review',
          },
          svcfee: {
            service: 'esthetic medical language tutor cram computer match other',
            phase: 'before after unclear',
            servicePrice: '',
            supplied: '',
            monthFee: '',
            applicability: 'standard review',
          },
          svcgoods: {
            withdrawal: 'cool middle neither unclear',
            tie: 'required separate unclear',
            use: 'unused normal consumed directed unclear',
          },
          visitkind: {
            place: 'home public store unclear',
            undertaking: 'ordered agreed discussion unclear',
            invitation: 'none specific unclear',
          },
          cashsale: { saleKind: 'door phone other', exchange: 'both delayed partial unclear', salePrice: '' },
          coolnotice: {
            saleKind: 'door phone service',
            channel: 'paper online oral draft unclear',
            applicability: 'standard review',
          },
          coolcost: {
            saleKind: 'door phone service',
            object: 'goods work right linked unclear',
            applicability: 'standard review',
          },
          unordered: {
            request: 'none extra falseOrder contracted unclear',
            purpose: 'private trade unclear',
            dispatch: 'proposal wrong other unclear',
          },
        }[kind],
      )
      const fields = getRule(kind)!.fields
      assert.deepEqual(
        Object.keys(fields),
        vectors.map(([key]) => key),
        line,
      )
      equal(raw.length, vectors.length + 3)
      const inputs = Object.fromEntries(
        vectors.map(([key, label], i) => {
          const f = fields[key],
            v = Number(raw[i])
          if (!label) {
            assert.equal(f.type, 'integer')
            return [key, v]
          }
          const options = label.split(' ')
          assert.ok(f.type === 'choice')
          assert.deepEqual(Object.keys(f.choices), options, line)
          assert.ok(v < options.length, line)
          return [key, options[v]]
        }),
      )
      const code = Number(raw[vectors.length])
      const d = evaluate(kind, inputs)
      byRule[kind] = (byRule[kind] ?? 0) + 1
      const [cost, total] = raw.slice(vectors.length + 1).map(Number)
      const check = (result: Record<string, number>) => assert.deepEqual(d.values, result, line)
      if (code === 2 || code === 3) {
        equal(d.status, code === 2 ? 'review' : 'invalid')
        check({})
      } else if (kind === 'svcfee') {
        equal(d.status, 'calculated')
        check(
          inputs.phase === 'before' ? { ceiling: total / 10 } : { damage: cost / 10, ceiling: total / 10 },
        )
      } else if (kind === 'coolcost') {
        equal(d.status, 'calculated')
        check(code === 1 ? { penalty: 0, serviceCharge: 0 } : { penalty: 0, returnCost: 0 })
      } else {
        const key = {
          svcqual: 'covered',
          svcquit: 'later',
          svcgoods: 'linked',
          visitkind: 'visit',
          cashsale: 'exempt',
          coolnotice: 'sent',
          unordered: 'barred',
        }[kind]
        equal(d.status, code ? 'met' : 'unmet')
        check({ [key]: code })
      }
      break
    }
    case 'crashcase':
    case 'crashaid':
    case 'crashreport':
    case 'crashwait':
    case 'crashresume':
    case 'crashride':
    case 'crashcert':
    case 'crashyears':
    case 'crashnet': {
      const vectors = Object.entries(
        {
          crashcase: {
            traffic: 'vehicle walk unclear',
            loss: 'injury property both none unclear',
            cause: 'direct indirect disputed',
          },
          crashaid: {
            rider: 'driver crew passenger outside unclear',
            setting: 'standard special unclear',
            victim: 'injury property unclear',
          },
          crashreport: { operator: 'able unable unknown special', police: 'there absent uncertain' },
          crashwait: { order: 'remain direct none unclear', party: 'report crew passenger unclear' },
          crashresume: {
            duty: 'rescue patient bus rail other unclear',
            engaged: 'necessary waiting unclear',
            substitute: 'aid call no passenger unclear',
          },
          crashride: { onboard: 'passenger crew outside unclear', obstruct: 'aid call none unclear' },
          crashcert: {
            applicant: 'driver victim interest no unclear',
            delegate: 'own letter no unclear',
            filed: 'yes no unclear',
          },
          crashyears: {
            accidentType: 'injury property unclear',
            elapsed: 'under3 mid expired boundary unclear',
          },
          crashnet: {
            requester: 'party proxy other unclear',
            filed: 'yes no unclear',
            delivery: 'same changed unclear',
          },
        }[kind],
      )
      const fields = getRule(kind)!.fields
      assert.deepEqual(
        Object.keys(fields),
        vectors.map(([key]) => key),
        line,
      )
      equal(raw.length, vectors.length + 1)
      const inputs = Object.fromEntries(
        vectors.map(([key, label], i) => {
          const f = fields[key],
            v = Number(raw[i])
          if (!label) {
            assert.equal(f.type, 'integer')
            return [key, v]
          }
          const options = label.split(' ')
          assert.ok(f.type === 'choice')
          assert.deepEqual(Object.keys(f.choices), options, line)
          assert.ok(v < options.length, line)
          return [key, options[v]]
        }),
      )
      const code = Number(raw[vectors.length])
      const d = evaluate(kind, inputs)
      byRule[kind] = (byRule[kind] ?? 0) + 1
      const check = (result: Record<string, number>) => assert.deepEqual(d.values, result, line)
      if (code === 2) {
        equal(d.status, 'review')
        check({})
      } else if (kind === 'crashreport') {
        equal(d.status, 'calculated')
        check({ crew: +(code >= 3), scene: +(code === 0 || code === 3) })
      } else {
        equal(d.status, code === 1 ? 'met' : 'unmet')
        if (kind === 'crashyears') check({ within: code, years: Number(raw[0]) === 0 ? 5 : 3 })
        else
          check({
            [{
              crashcase: 'incident',
              crashaid: 'act',
              crashwait: 'authority',
              crashresume: 'handover',
              crashride: 'barred',
              crashcert: 'request',
              crashnet: 'web',
            }[kind]]: code,
          })
      }
      break
    }
    case 'renewterm':
    case 'renewsenior':
    case 'renewmind':
    case 'renewskill':
    case 'renewaway':
    case 'renewearly':
    case 'renewpair':
    case 'renewexpire': {
      const vectors = Object.entries(
        {
          renewterm: {
            category: 'excellent ordinary other unknown',
            renewal: 'usual special unclear',
            renewAge: 'through70 at71 over71 unclear',
          },
          renewsenior: { deadlineAge: 'young senior elder unclear', equivalent: 'no yes unclear' },
          renewmind: { deadlineAge: 'young senior elder unclear', exempt: 'none reviewed unclear' },
          renewskill: {
            deadlineAge: 'young senior elder unclear',
            vehicleClass: 'vehicle narrow unclear',
            trigger: 'yes no unclear',
          },
          renewaway: {
            notice: 'excellent ordinary other missing unclear',
            limit: 'none physical reinstated unclear',
            operation: 'plain address reissue alter unclear retainMy retainPaper addCard relink',
          },
          renewearly: {
            reason: 'abroad care detained obligation nature other unclear',
            difficult: 'yes no unclear',
          },
          renewpair: { requested: 'both card paper unclear', timing: 'same split unclear' },
          renewexpire: { held: 'paper my both unclear', completed: 'none paper my both unclear' },
        }[kind],
      )
      const fields = getRule(kind)!.fields
      assert.deepEqual(
        Object.keys(fields),
        vectors.map(([key]) => key),
        line,
      )
      equal(raw.length, vectors.length + 1)
      const inputs = Object.fromEntries(
        vectors.map(([key, label], i) => {
          const f = fields[key],
            v = Number(raw[i])
          if (!label) {
            assert.equal(f.type, 'integer')
            return [key, v]
          }
          const options = label.split(' ')
          assert.ok(f.type === 'choice')
          assert.deepEqual(Object.keys(f.choices), options, line)
          assert.ok(v < options.length, line)
          return [key, options[v]]
        }),
      )
      const code = Number(raw[vectors.length])
      const d = evaluate(kind, inputs)
      byRule[kind] = (byRule[kind] ?? 0) + 1
      const check = (result: Record<string, number>) => assert.deepEqual(d.values, result, line)
      if (code === 2) {
        equal(d.status, 'review')
        check({})
      } else if (kind === 'renewterm') {
        equal(d.status, 'calculated')
        check({ years: code })
      } else {
        equal(d.status, code === 1 ? 'met' : 'unmet')
        check({
          [{
            renewsenior: 'course',
            renewmind: 'cognitive',
            renewskill: 'practical',
            renewaway: 'outside',
            renewearly: 'early',
            renewpair: 'concurrent',
            renewexpire: 'lapsed',
          }[kind]]: code,
        })
      }
      break
    }
    case 'avgspan': {
      const out = decide(kind, {
        event: iso(x),
        history: 'full',
        ...(y === 0 ? { closing: 'end' } : { closing: 'fixed', cutDay: y }),
      })
      equal(out.status, 'calculated')
      equal(out.values.start, iso(z))
      equal(out.values.through, iso(u))
      equal(out.values.spanDays, v)
      break
    }
    case 'wageitem': {
      const item =
        'monthly commute quarter bonus temporary injury maternity employer care trial kind other'.split(' ')[
          x
        ]
      const out = decide(kind, { item })
      equal(out.status, y === 3 ? 'review' : 'calculated')
      if (y !== 3) {
        equal(out.values.include, Number(y === 0))
        equal(out.values.subtractDays, Number(y === 2))
      }
      break
    }
    case 'avgwage': {
      const out = decide(kind, {
        payKind: x ? (y ? 'mixed' : 'fixed') : 'variable',
        check: 'standard',
        spanDays: z,
        ...(x ? { fixedPay: x } : {}),
        ...(y ? { earnedPay: y, workDays: u } : {}),
      })
      equal(out.status, 'calculated')
      equal(out.values.ordinarySen, v)
      equal(out.values.minimumSen, y ? Number(raw[5]) : undefined)
      equal(out.values.averageSen, Number(raw[6]))
      break
    }
    case 'offamount':
    case 'fireamount': {
      const out = decide(kind, {
        ...(kind === 'offamount'
          ? { offScope: 'full', offDays: z }
          : { applicability: 'standard', notice: z }),
        payKind: 'fraction',
        dailyYen: x,
        dailySen: y,
      })
      equal(out.status, 'calculated')
      equal(out.values.payment, u)
      equal(out.values.days, kind === 'offamount' ? z : Math.max(0, 30 - z))
      break
    }
    case 'advancepay': {
      const out = decide(kind, {
        wages: ['earned', 'future', 'other'][x],
        purpose: 'birth illness disaster marriage death return living other'.split(' ')[y],
        person: 'self supported outside other'.split(' ')[z],
        returnDays: u,
      })
      equal(out.status, ['unmet', 'met', 'review'][v])
      equal(out.values.eligible, v === 2 ? undefined : v)
      break
    }
    case 'fundcase': {
      const a = decide(kind, {
        employment: ['worker', 'still', 'independent', 'other'][x],
        business: ['yes', 'no', 'short', 'other'][y],
        failure: ['court', 'recognized', 'pending', 'none', 'other'][z],
      })
      equal(a.status, ['unmet', 'met', 'review'][u])
      equal(a.values.covers, u === 2 ? undefined : u)
      break
    }
    case 'fundsize': {
      const a = decide(kind, {
        industry: ['general', 'wholesale', 'service', 'retail'][x],
        organization: ['corporation', 'owner', 'other'][y],
        staff: z,
        capital: u,
      })
      equal(a.status, ['unmet', 'met', 'review'][v])
      equal(a.values.covers, v === 2 ? undefined : v)
      break
    }
    case 'fundwhen': {
      const a = decide(kind, { filing: ['recognition', 'claim', 'recognized'][x], trigger: iso(y) })
      equal(a.status, 'calculated')
      equal(a.values.start, iso(y + 1))
      equal(a.values.through, iso(u))
      equal(a.values.months, z)
      break
    }
    case 'fundend':
    case 'funditem': {
      const a =
        kind === 'fundend'
          ? decide(kind, { origin: 'court', petition: iso(x), left: iso(y) })
          : decide(kind, { wageType: 'salary', left: iso(x), demand: iso(u), due: iso(y) })
      equal(a.status, ['unmet', 'met', 'review'][v])
      if (v !== 2) {
        equal(a.values.start, iso(z))
        equal(a.values.through, iso(kind === 'fundend' ? u : u - 1))
        equal(a.values[kind === 'fundend' ? 'covers' : 'includes'], v)
      }
      break
    }
    case 'fundsum': {
      const a = decide(kind, { ageAtExit: x, accounting: 'total', arrears: y, verified: 'standard' })
      equal(a.status, u === 0 ? 'unmet' : 'calculated')
      equal(a.values.cap, u === 0 ? undefined : z)
      equal(a.values.total, y)
      equal(a.values.paymentYen, u)
      break
    }
    case 'paylate': {
      const t = Date.UTC(2026, 0, 1) / 86400000
      const a = decide(kind, {
        kind: 'wage',
        exception: 'standard',
        left: iso(t + x),
        due: iso(t + y),
        paid: iso(t + z),
        principal: u,
      })
      equal(a.status, v === 0 ? 'unmet' : 'calculated')
      equal(a.values.days, v)
      equal(a.values.interestUnits, v === 0 ? undefined : Number(raw[5]))
      break
    }
    case 'fundtax': {
      const a = decide(kind, {
        payment: ['fund', 'retiring', 'notice'][x],
        declaration: 'absent',
        paymentYen: y,
      })
      equal(a.status, 'calculated')
      equal(a.values.withheld, z)
      equal(a.values.category, '退職所得')
      break
    }
    case 'resmatch': {
      const a = decide(kind, { applicability, billed: x, payrollTax: y, pensionTax: z, directTax: u })
      equal(a.values.sum, v)
      equal(a.values.gap, Number(raw[5]) - Number(raw[6]))
      equal(a.status, v === x ? 'met' : 'unmet')
      break
    }
    case 'resstart': {
      const a = decide(kind, { applicability, startAnnual: x })
      if (y < 2000) {
        equal(a.status, 'review')
        break
      }
      assert.deepEqual(
        a.values,
        {
          spring: y,
          autumn: z,
          june: u,
          august: v,
          october: Number(raw[5]),
          december: Number(raw[6]),
          february: Number(raw[6]),
        },
        line,
      )
      break
    }
    case 'resprior': {
      const a = decide(kind, { applicability, priorAnnual: x })
      if (y < 300) {
        equal(a.status, 'review')
        break
      }
      assert.deepEqual(a.values, { provisional: y, april: z, june: u, august: u }, line)
      break
    }
    case 'resqual': {
      const a = decide(kind, {
        ageApril: x,
        receiving: ['yes', 'none', 'other'][y],
        benefitYear: z,
        careTarget: ['yes', 'no', 'other'][u],
        conditions: ['yes', 'away', 'no', 'other'][v],
      })
      const q = Number(raw[5])
      equal(a.status, ['unmet', 'met', 'review'][q])
      equal(a.values.qualifies, q === 2 ? undefined : q)
      break
    }
    case 'resmove': {
      const a = decide(kind, { applicability, residenceApril: ['old', 'new', 'unknown'][x] })
      equal(a.status, y === 2 ? 'review' : 'calculated')
      equal(a.values.last, ['8月', '翌年2月'][y])
      equal(a.values.autumnRoute, ['普通徴収', '年金天引き'][y])
      break
    }
    case 'resadjust': {
      const a = decide(kind, {
        applicability,
        oldOct: z,
        oldDec: y,
        oldFeb: y,
        revisedOn: iso(ordinal('2026-04-01') + x),
        newAutumn: u,
      })
      assert.deepEqual(
        a.values,
        {
          october: z,
          december: v,
          february: Number(raw[5]),
          adjusted: Number(raw[6]),
          ordinary: Number(raw[7]),
          excess: Number(raw[8]),
        },
        line,
      )
      break
    }
    case 'careturn': {
      const a = decide(kind, { applicability, born: iso(x) })
      assert.deepEqual(a.values, { reached: iso(y), start: iso(z), end: iso(u), months: v }, line)
      break
    }
    case 'nhistart': {
      const a = decide(kind, { applicability, lostOn: iso(x) })
      assert.deepEqual(a.values, { start: iso(x), day14: iso(y) }, line)
      break
    }
    case 'nhiexit': {
      const a = decide(kind, { applicability, joinedOn: iso(x) })
      assert.deepEqual(a.values, { lastUse: iso(y), switchOn: iso(x), statutoryLoss: iso(z) }, line)
      break
    }
    case 'volend': {
      const a = decide(kind, {
        applicability: ['expires', 'request', 'employee'][x],
        [['volFrom', 'acceptedOn', 'joinedOn'][x]]: iso(y),
      })
      assert.deepEqual(a.values, { lastUse: iso(z), lostOn: iso(u) }, line)
      break
    }
    case 'childmore': {
      const a = decide(kind, { applicability, born: iso(x), applied: iso(y) })
      assert.deepEqual(a.values, { fifteenth: iso(z), exception: u, first: iso(v) }, line)
      break
    }
    case 'childrank': {
      const a = decide(kind, {
        applicability,
        born: iso(x),
        coveredDay: iso(y),
        dailyCare: z ? 'yes' : 'no',
        livingCosts: u ? 'yes' : 'no',
      })
      equal(a.status, v ? 'met' : 'unmet')
      assert.deepEqual(
        a.values,
        {
          last: iso(Number(raw[5])),
          siblingEnd: iso(Number(raw[6])),
          counted: Number(v > 0),
          paidChild: Number(v === 1),
          sibling: Number(v === 2),
        },
        line,
      )
      break
    }
    case 'childdrop':
      equal(decide(kind, { applicability, changedOn: iso(x) }).values.first, iso(y))
      break
    case 'phonefine': {
      equal(raw.length, 11)
      const mobileUse = ['plain', 'injury', 'drink', 'licence', 'minor', 'combined', 'other'][x]
      const mobileKind = ['holding', 'danger', 'compare', 'fixed', 'other'][y]
      const mobileCar = ['large', 'car', 'moto', 'special', 'moped', 'bike', 'other'][z]
      // This model predicts missing inputs and stale answers too. Check the exact
      // state before accepting any of the four outcomes, including empty values.
      const d = evaluate(kind, {
        mobileUse,
        ...(mobileKind ? { mobileKind } : {}),
        ...(mobileCar ? { mobileCar } : {}),
      })
      byRule[kind] = (byRule[kind] ?? 0) + 1
      equal(d.status, ['calculated', 'review', 'missing', 'invalid'][u])
      // Zero is an encoding for none only at the Lean pipe. The receipt omits the field.
      const fields = [
        'holdingYen',
        'holdingPoints',
        'dangerPoints',
        'holdingMonths',
        'holdingMax',
        'dangerMonths',
        'dangerMax',
      ]
      const expected = Object.fromEntries(
        fields.flatMap((k, i) => (Number(raw[4 + i]) ? [[k, Number(raw[4 + i])]] : [])),
      )
      assert.deepEqual({ ...d.values }, expected, line)
      break
    }
    case 'licfine': {
      equal(raw.length, 16)
      const licenceCase = ['plain', 'injury', 'drink', 'combined', 'minor', 'foreign', 'other'][x]
      const licenceIssue = ['forgot', 'condition', 'absent', 'compare', 'other'][y]
      const licenceCar = ['large', 'car', 'moto', 'special', 'moped', 'other'][z]
      const d = evaluate(kind, {
        licenceCase,
        ...(licenceIssue ? { licenceIssue } : {}),
        ...(licenceCar ? { licenceCar } : {}),
      })
      byRule[kind] = (byRule[kind] ?? 0) + 1
      equal(d.status, ['calculated', 'review', 'missing', 'invalid'][u])
      // The Lean stream uses 0 only as a sentinel for an absent amount, term or point entry.
      const fields = ['forgot', 'condition', 'absent'].flatMap((label) =>
        ['Yen', 'Points', 'Max', 'Months'].map((key) => label + key),
      )
      const expected = Object.fromEntries(
        fields.flatMap((k, i) => (Number(raw[4 + i]) ? [[k, Number(raw[4 + i])]] : [])),
      )
      assert.deepEqual({ ...d.values }, expected, line)
      break
    }
    case 'termnotice':
    case 'termletter':
    case 'termcap':
    case 'termlong':
    case 'termrenew': {
      const numeric = raw.map(Number)
      const state = ['unmet', 'met', 'review']
      const termCount = ['zero', 'one', 'two', 'many', 'unsure'][y]
      const termService = ['under', 'year', 'over', 'unsure'][z]
      const base = {
        termPrior: ['no', 'yes', 'unsure'][x],
        ...(x === 1 ? {} : { termCount, ...(y === 3 ? {} : { termService }) }),
      }
      if (kind === 'termnotice') {
        equal(raw.length, 7)
        const d = decide(kind, {
          termScene: 'end',
          ...base,
          ...(v === 1 ? { termMode: 'days', termLead: u } : {}),
        })
        equal(d.status, state[numeric[5]])
        if (v !== 1) equal(numeric[6], 4000)
        assert.deepEqual(
          d.values,
          v === 1
            ? { noticeRequired: 1, noticeDays: 30, actualLead: u, daysShort: numeric[6] }
            : v === 0
              ? { noticeRequired: 0 }
              : {},
          line,
        )
      } else if (kind === 'termletter') {
        equal(raw.length, 7)
        const gate = numeric[5]
        const d = decide(kind, {
          letterStage: ['told', 'ended'][u],
          ...base,
          ...(gate === 1 ? { letterAsked: ['no', 'yes'][v] } : {}),
        })
        equal(d.status, state[gate])
        if (gate !== 1) equal(numeric[6], 0)
        assert.deepEqual(
          d.values,
          gate === 1
            ? { letterScope: 1, articlePart: numeric[6], requested: v }
            : gate === 0
              ? { letterScope: 0 }
              : {},
          line,
        )
      } else if (kind === 'termcap') {
        equal(raw.length, 3)
        const d = decide(kind, {
          capKind: ['count', 'span'][x],
          capChange: ['set', 'lower', 'same', 'initial', 'other'][y],
        })
        equal(d.status, state[z])
        assert.deepEqual(d.values, z === 2 ? {} : { capReason: z }, line)
      } else if (kind === 'termlong') {
        equal(raw.length, 4)
        const d = decide(kind, {
          extendPlan: ['yes', 'no', 'other'][x],
          ...(x === 0 ? { termCount, ...(y === 0 ? {} : { termService }) } : {}),
        })
        equal(d.status, state[u])
        assert.deepEqual(d.values, u === 2 ? {} : { longer: u }, line)
      } else {
        equal(raw.length, 4)
        const d = decide(kind, {
          renewFocus: 'apply',
          renewOffer: ['by', 'after', 'planned', 'unknown'][x],
          ...(x < 2
            ? {
                renewGround: ['equal', 'expect', 'both', 'neither', 'unknown'][y],
                ...(y < 3 ? { renewRefusal: ['unjustified', 'outside', 'unknown'][z] } : {}),
              }
            : {}),
        })
        equal(d.status, state[u])
        assert.deepEqual(d.values, u === 2 ? {} : { renewDeemed: u }, line)
      }
      break
    }
    case 'carlamp': {
      equal(raw.length, 5)
      const f: Facts = { lightTime: ['night', 'dark', 'clear', 'other', 'night'][x] }
      if (x === 0 || x === 4) f.lampTunnel = x === 0 ? 'road' : 'lit'
      const threshold = [50, 200][y]
      if (x === 1 || x === 4) {
        f.lightRoad = ['street', 'fast', 'other'][y]
        if (y < 2) f[x === 1 ? 'darkRange' : 'lampAhead'] = z
      }
      if (x === 0 || (y < 2 && ((x === 1 && z <= threshold) || (x === 4 && z < threshold))))
        f.lampVehicle = ['car', 'pull', 'drawn', 'moped', 'other'][u]
      const d = decide(kind, f)
      equal(d.status, v === 0 ? 'review' : 'calculated')
      assert.deepEqual(
        d.values,
        [
          {},
          { lampDuty: 0 },
          { lampDuty: 1, head: 1, side: 1, tail: 1, plate: 1 },
          { lampDuty: 1, head: 1, side: 1, tail: 0, plate: 0 },
          { lampDuty: 1, head: 0, side: 1, tail: 1, plate: 1 },
          { lampDuty: 1, head: 1, side: 0, tail: 1, plate: 0 },
        ][v],
        line,
      )
      break
    }
    case 'parklamp': {
      equal(raw.length, 5)
      const f: Facts = { lightTime: 'night', parkType: 'car', parkWidth: x }
      if (x >= 550) {
        f.lightRoad = ['street', 'fast', 'other'][y]
        if (y < 2) f.parkEquip = ['none', 'hazard', 'parking', 'other'][z]
        if (y === 0 && z === 0) f.parkPlace = ['none', 'lit', 'sign', 'other'][u]
      }
      const d = decide(kind, f)
      equal(d.status, v === 0 ? 'review' : 'calculated')
      assert.deepEqual(
        d.values,
        [{}, { parkLamp: 0 }, { parkLamp: 1, lit: 0 }, y === 1 ? { parkLamp: 1, lit: 1 } : { lit: 1 }][v],
        line,
      )
      break
    }
    case 'lowbeam': {
      equal(raw.length, 4)
      const f: Facts = { lightTime: 'night', beamTraffic: ['meet', 'behind', 'none', 'safe', 'other'][x] }
      if (x < 2) {
        f.beamKit = ['high', 'basic', 'moped', 'trolley', 'other'][y]
        if (y < 3) f.beamCd = z
      }
      const d = decide(kind, f)
      equal(d.status, u === 0 ? 'review' : 'calculated')
      assert.deepEqual(
        d.values,
        [
          {},
          { dimSituation: 0 },
          { dimSituation: 1, dimMethod: 'below' },
          { dimSituation: 1, dimMethod: 'switch' },
          { dimSituation: 1, dimMethod: 'dip' },
        ][u],
        line,
      )
      break
    }
    case 'mudsplash': {
      equal(raw.length, 3)
      const f: Facts = { spraySurface: ['puddle', 'mud', 'dry', 'other'][x] }
      if (x < 2) f.sprayWhen = ['before', 'slowed', 'happened', 'other'][y]
      const d = decide(kind, f)
      equal(d.status, z === 0 ? 'review' : 'calculated')
      assert.deepEqual(d.values, [{}, { sprayDuty: 0 }, { sprayDuty: 1 }][z], line)
      break
    }
    case 'buslane': {
      equal(raw.length, 5)
      const facts = {
        busSign: ['priority', 'only', 'off', 'other'][x],
        ...(x < 2
          ? {
              busKind: ['regular', 'small', 'light', 'eligible', 'other'][y],
              ...(y === 0 || (y === 1 && x === 0)
                ? {
                    busReason: ['plain', 'required', 'forced', 'other'][z],
                    ...(x === 0 && z === 0 ? { busFlow: ['clear', 'blocked', 'coming', 'other'][u] } : {}),
                  }
                : {}),
            }
          : {}),
      }
      const d = decide(kind, facts)
      equal(d.status, v === 0 ? 'review' : 'calculated')
      assert.deepEqual(
        d.values,
        [
          {},
          { busApplies: 0 },
          { busApplies: 1, busException: 1 },
          { busApplies: 1, busAvoid: 1 },
          { busApplies: 1, busExit: 1 },
          { busApplies: 1, busAvoid: 0 },
        ][v],
        line,
      )
      break
    }
    case 'arrowlane': {
      equal(raw.length, 6)
      const facts = {
        arrowSign: ['yes', 'no', 'other'][x],
        ...(x === 0
          ? {
              arrowVehicle: ['motor', 'straight', 'turn', 'cycle', 'other'][y],
              ...(y === 2 ? { arrowTwo: ['no', 'yes', 'other'][z] } : {}),
              ...(y <= 1 || (y === 2 && z === 0)
                ? {
                    arrowWhy: ['none', 'emergency', 'works', 'other'][u],
                    ...(u === 0 ? { arrowMatch: ['aligned', 'different', 'rule', 'other'][v] } : {}),
                  }
                : {}),
            }
          : {}),
      }
      const d = decide(kind, facts)
      const code = Number(raw[5])
      equal(d.status, ['review', 'calculated', 'calculated', 'met', 'unmet', 'calculated'][code])
      assert.deepEqual(
        d.values,
        [
          {},
          { arrowApplies: 0 },
          { arrowApplies: 1, arrowException: 1 },
          { arrowApplies: 1, arrowFollows: 1 },
          { arrowApplies: 1, arrowFollows: 0 },
          { arrowApplies: 1 },
        ][code],
        line,
      )
      break
    }
    case 'towlane': {
      equal(raw.length, 5)
      const facts = {
        towUnit: ['equipped', 'different', 'other'][x],
        ...(x === 0
          ? {
              trailerGross: y,
              ...(y > 750
                ? {
                    towRoad: ['express', 'marked', 'dedicated', 'outside', 'other'][z],
                    ...(z < 3 ? { towCase: ['plain', 'slow', 'keep', 'yield', 'forced', 'other'][u] } : {}),
                  }
                : {}),
            }
          : {}),
      }
      const d = decide(kind, facts)
      equal(d.status, v === 0 ? 'review' : 'calculated')
      const a = { towHeavy: 1, towSpecial: 1 }
      assert.deepEqual(
        d.values,
        [
          {},
          { towHeavy: 0 },
          { towHeavy: 1, towSpecial: 0 },
          { ...a, towRight: 1 },
          { ...a, towException: 1 },
          { ...a, towDesignated: 1 },
          { ...a, towFirst: 1 },
        ][v],
        line,
      )
      break
    }
    case 'pointcarry': {
      equal(raw.length, 6)
      const creditAfter = y < 3 ? 'early' : y < 12 ? 'middle' : 'year'
      const f = {
        creditScope: 'simple',
        creditGoal: u ? 'pair' : 'prior',
        creditAfter,
        ...(u || creditAfter === 'middle' ? { creditOld: z } : {}),
        ...(creditAfter === 'middle' && z < 4 ? { creditBefore: x < 24 ? 'short' : 'clear' } : {}),
        ...(u ? { creditNew: u } : {}),
      }
      const d = decide(kind, f)
      equal(d.status, u ? 'calculated' : v ? 'unmet' : 'met')
      const carryReason = ['add', 'year', 'quarter'][v]
      const creditTotal = Number(raw[5])
      if (!u) equal(creditTotal, v ? 0 : z)
      assert.deepEqual(
        { ...d.values },
        { carryReason, ...(u ? { creditedOld: creditTotal - u, creditTotal } : {}) },
        line,
      )
      break
    }
    case 'pointnotice': {
      equal(raw.length, 3)
      const d = decide(kind, {
        creditNotice: 'case',
        creditHistory: x === 0 ? 'none' : x === 1 ? 'once' : 'more',
        ...(x < 2 ? { noticeTotal: y } : {}),
      })
      equal(d.status, z ? 'met' : 'unmet')
      equal(d.values.noticeBasis, ['none', 'once', 'outside', 'outside'][x])
      break
    }
    case 'pointdoc': {
      equal(raw.length, 2)
      const d = decide(kind, {
        creditRecord: ['current', 'history', 'both', 'clear', 'returned', 'other'][x],
      })
      equal(d.status, y ? 'calculated' : 'review')
      equal(d.values.pointCertificate, [undefined, 'current', 'history', 'both', 'clear'][y])
      if (y)
        equal(
          d.headline,
          [
            '',
            '累積点数等証明書',
            '運転記録証明書',
            '累積点数等証明書 と 運転記録証明書',
            '無事故・無違反証明書',
          ][y],
        )
      break
    }
    case 'sigrate':
    case 'stoprate':
    case 'gaprate':
    case 'winkrate':
    case 'walkrate':
    case 'passrate':
    case 'cutrate':
    case 'busrate':
    case 'tramrate':
    case 'giverate':
    case 'lanerate':
    case 'saferate':
    case 'sectionrate':
    case 'arrowrate':
    case 'priorityrate':
    case 'towrate':
    case 'bandrate': {
      const branches = {
        sigrate: ['red', 'flash'],
        stoprate: ['sign', 'rail', 'gate'],
        gaprate: ['street', 'express'],
        winkrate: ['omitted', 'misused'],
        walkrate: ['ped'],
        passrate: ['pass'],
        cutrate: ['cut'],
        busrate: ['bus'],
        tramrate: ['tram'],
        giverate: ['give'],
        lanerate: ['change'],
        saferate: ['safety'],
        sectionrate: ['section'],
        bandrate: ['lane'],
        arrowrate: ['arrow'],
        priorityrate: ['priority'],
        towrate: ['tow'],
      }[kind]
      const compare = branches.length > 1 && z === branches.length
      const keys = compare ? branches : ['rate']
      const rateUse = ['plain', 'injury', 'drink', 'licence', 'minor', 'combined', 'other'][x]
      const rateCar = ['car', 'large', 'moto', 'special', 'moped', 'bike', 'other'][y]
      const rateScene = compare ? 'compare' : branches[z]
      const d = decide(
        kind,
        x !== 0
          ? { rateUse }
          : branches.length === 1
            ? { rateUse, rateCar }
            : { rateUse, rateCar, rateScene },
      )
      equal(raw.length, 4 + keys.length * 2)
      equal(d.status, u ? 'calculated' : 'review')
      const values: Record<string, number> = {}
      keys.forEach((k, i) => {
        const money = Number(raw[4 + i * 2]),
          points = Number(raw[5 + i * 2])
        if (money) values[k + 'Yen'] = money
        if (points) values[k + 'Points'] = points
      })
      assert.deepEqual({ ...d.values }, values, line)
      break
    }
    case 'speedfine': {
      const [mode, a, b, delta, ...outputs] = raw.map(Number)
      if (mode === 0) {
        equal(raw.length, 7)
        const [gate, money, score] = outputs
        const paceRoad = a === 0 ? 'street' : 'express'
        const paceCar = ['car', 'large', 'moto', 'special', 'moped', 'bike'][b]
        const d = decide(kind, { paceUse: 'plain', paceMode: 'over', paceOver: delta, paceRoad, paceCar })
        equal(d.status, gate ? 'calculated' : 'review')
        equal(d.values.excess, gate ? delta : undefined)
        equal(d.values[paceRoad + 'Yen'], money || undefined)
        equal(d.values[paceRoad + 'Points'], score || undefined)
      } else {
        equal(mode, 1)
        equal(raw.length, 8)
        const [streetYen, streetPoints, expressYen, expressPoints] = outputs
        const f: Facts = { paceUse: 'plain', paceMode: 'pair', paceLimit: a, paceActual: b }
        if (delta > 0) Object.assign(f, { paceRoad: 'compare', paceCar: 'car' })
        const d = decide(kind, f)
        equal(d.status, delta ? 'calculated' : 'unmet')
        equal(d.values.excess, delta)
        equal(d.values.streetYen, streetYen || undefined)
        equal(d.values.streetPoints, streetPoints || undefined)
        equal(d.values.expressYen, expressYen || undefined)
        equal(d.values.expressPoints, expressPoints || undefined)
      }
      break
    }
    case 'followgap': {
      equal(raw.length, 2)
      const d = decide(kind, { gapPath: ['direct', 'another', 'other'][x] })
      equal(d.status, y ? 'calculated' : 'review')
      equal(d.values.applies, [undefined, 1, 0][y])
      break
    }
    case 'highgap': {
      equal(raw.length, 4)
      const f: Facts = { gapSpeed: x }
      if (x === 80 || x === 100) {
        f.gapSurface = ['dry', 'rain', 'other'][y]
        if (y !== 2) f.gapTyres = ['new', 'worn', 'other'][z]
      }
      const d = decide(kind, f)
      equal(d.status, u ? 'calculated' : 'review')
      equal(d.values.approx, u || undefined)
      equal(d.values.basis, u ? x : undefined)
      break
    }
    case 'tramstop': {
      equal(raw.length, 5)
      const f: Facts = { tramStop: ['passengers', 'signal', 'other'][x] }
      const opt = ['yes', 'no', 'other']
      if (x === 0) f.tramZone = opt[y]
      if (y === 1) f.tramPeople = opt[z]
      if (z === 1) f.tramGap = u
      const d = decide(kind, f)
      equal(d.status, v ? 'calculated' : 'review')
      equal(d.values.action, [undefined, 'stop', 'slow'][v])
      break
    }
    case 'busstart': {
      equal(raw.length, 4)
      const f: Facts = { busPosition: ['behind', 'another', 'other'][x] }
      if (!x) {
        f.busSignal = ['light', 'hand', 'none', 'other'][y]
        if (y < 2) f.busAbrupt = ['normal', 'brake', 'steer', 'other'][z]
      }
      const d = decide(kind, f)
      equal(d.status, u ? 'calculated' : 'review')
      equal(d.values.departure, [undefined, 'yield', 'abrupt', 'signal'][u])
      break
    }
    case 'passcut': {
      equal(raw.length, 4)
      const f: Facts = { queueCause: ['law', 'police', 'danger', 'other'][x] }
      if (x < 3) {
        f.queueState = ['front', 'line', 'other'][y]
        if (y < 2) f.queueMove = ['insert', 'across', 'side', 'other'][z]
      }
      const d = decide(kind, f)
      equal(d.status, !u ? 'review' : u === 3 ? 'calculated' : 'unmet')
      equal(d.values.cut, [undefined, 'insert', 'across', 'side'][u])
      break
    }
    case 'passgain': {
      equal(raw.length, 3)
      const f: Facts = { rearMaximum: ['higher', 'same', 'other'][x] }
      if (x) f.rearSlower = ['yes', 'no', 'other'][y]
      const d = decide(kind, f)
      equal(d.status, !z ? 'review' : z === 1 ? 'unmet' : 'calculated')
      equal(d.values.banAccel, [undefined, 1, 0][z])
      break
    }
    case 'yieldpass': {
      equal(raw.length, 5)
      const f: Facts = { yieldBands: ['present', 'absent', 'other'][x] }
      if (x === 1) f.yieldRoom = ['room', 'tight', 'other'][y]
      if (y === 1) f.rearMaximum = ['higher', 'same', 'other'][z]
      if (z) f.rearSlower = ['yes', 'no', 'other'][u]
      const d = decide(kind, f)
      equal(d.status, v ? 'calculated' : 'review')
      equal(d.values.yield, [undefined, 'left', 'bands', 'room', 'speed'][v])
      break
    }
    case 'passkind': {
      equal(raw.length, 2)
      const d = decide(kind, { passAction: ['move', 'along', 'beside', 'other'][x] })
      equal(d.status, y ? 'calculated' : 'review')
      equal(d.values.kind, [undefined, 'pass', 'along', 'beside'][y])
      break
    }
    case 'passzone': {
      equal(raw.length, 5)
      const sites = ['junction', 'rail', 'cross', 'tunnel', 'sign', 'corner', 'crest', 'down', 'other']
      const f: Facts = { passPlace: sites[x] }
      if (x !== 8) f.passTarget = ['motor', 'small', 'other'][y]
      if (!y && x <= 2) {
        f.passDistance = z
        if (!x && z <= 3000) f.passPriority = ['designated', 'through', 'ordinary', 'other'][u]
      }
      if (!y && x === 3) f.tunnelBands = ['present', 'absent', 'other'][u]
      const d = decide(kind, f)
      equal(d.status, v === 0 ? 'review' : v <= 8 ? 'unmet' : 'calculated')
      equal(d.values.zone, [undefined, ...sites.slice(0, 8), 'small', 'far', 'priority', 'bands'][v])
      break
    }
    case 'passcentre': {
      equal(raw.length, 5)
      const f: Facts = { centreMark: ['forbid', 'free', 'other'][x] }
      if (x === 1) {
        f.leftWidth = y
        if (y < 600) {
          f.passView = ['visible', 'hidden', 'other'][z]
          if (!z) f.passConflict = ['clear', 'risk', 'other'][u]
        }
      }
      const d = decide(kind, f)
      equal(d.status, v === 0 ? 'review' : v === 5 ? 'calculated' : 'unmet')
      equal(d.values.centre, [undefined, 'mark', 'width', 'view', 'risk', 'narrow'][v])
      break
    }
    case 'passside': {
      equal(raw.length, 2)
      const d = decide(kind, {
        frontPosition: ['ordinary', 'positioned', 'moving', 'tram', 'edge', 'other'][x],
      })
      equal(d.status, y ? 'calculated' : 'review')
      equal(d.values.side, [undefined, 'right', 'left', 'exception'][y])
      break
    }
    case 'passdouble': {
      equal(raw.length, 2)
      const d = decide(kind, { doubleTarget: ['car', 'trolley', 'cycle', 'moped', 'none', 'other'][x] })
      equal(d.status, !y ? 'review' : y === 1 ? 'unmet' : 'calculated')
      equal(d.values.double, [undefined, 'blocked', 'type', 'none'][y])
      break
    }
    case 'passkeep': {
      equal(raw.length, 4)
      const f: Facts = { passBands: ['two', 'many', 'special', 'other'][x] }
      if (x < 2) f.bandAction = ['start', 'finish', 'cruise', 'other'][y]
      if (x === 1 && (y === 1 || y === 2)) f.slowBlock = ['yes', 'no', 'other'][z]
      const d = decide(kind, f)
      equal(d.status, u ? 'calculated' : 'review')
      equal(d.values.band, [undefined, 'next', 'left', 'slow', 'except'][u])
      break
    }
    case 'sigturn': {
      equal(raw.length, 4)
      const d = decide(kind, { indicatorTurn: ['left', 'right', 'outLeft', 'outRight', 'uturn', 'other'][x] })
      equal(d.status, y ? 'calculated' : 'review')
      equal(d.values.side, [undefined, 'left', 'right'][y])
      equal(d.values.origin, [undefined, 'edge', 'place', 'return'][z])
      equal(d.values.metres, u || undefined)
      break
    }
    case 'siglane': {
      equal(raw.length, 3)
      const d = decide(kind, { signalLane: ['left', 'right', 'either', 'other'][x] })
      equal(d.status, y ? 'calculated' : 'review')
      equal(d.values.side, [undefined, 'left', 'right', 'either'][y])
      equal(d.values.seconds, z || undefined)
      break
    }
    case 'siground': {
      equal(raw.length, 3)
      const d = decide(kind, { ringExit: ['first', 'later', 'both', 'other'][x] })
      equal(d.status, y ? 'calculated' : 'review')
      equal(d.values.side, [undefined, 'left'][y])
      equal(d.values.moment, [undefined, 'first', 'later', 'both'][z])
      break
    }
    case 'siglamp': {
      equal(raw.length, 3)
      const d = decide(kind, { signalTask: ['left', 'right', 'exit', 'slow', 'stop', 'back', 'other'][x] })
      equal(d.status, y ? 'calculated' : 'review')
      equal(d.values.lamp, [undefined, 'left', 'right', 'brake', 'reverse'][y])
      equal(d.values.moment, [undefined, 'turnOrLane', 'exit', 'action'][z])
      break
    }
    case 'sigscale': {
      equal(raw.length, 4)
      const d = decide(kind, { signalSpeed: x })
      equal(d.status, 'calculated')
      equal(d.values.distanceTenths, y)
      equal(d.values.timeTenths, z)
      equal(d.values.relation, [undefined, 'shorter', 'equal', 'longer'][u])
      break
    }
    case 'lanechange': {
      equal(raw.length, 5)
      const f: Facts = { lanePurpose: ['reason', 'idle', 'other'][x] }
      if (x === 0) f.laneDanger = ['clear', 'danger', 'other'][y]
      if (x === 0 && y === 0) {
        f.laneLine = ['yellow', 'parallel', 'none', 'ahead', 'center', 'other'][z]
        if (z < 2) f.laneException = ['normal', 'blocked', 'yield', 'return', 'other'][u]
      }
      const d = decide(kind, f)
      equal(d.status, v === 0 ? 'review' : v < 4 ? 'unmet' : 'calculated')
      equal(d.values.reason, [undefined, 'idle', 'danger', 'line', 'clear', 'blocked', 'yield', 'return'][v])
      break
    }
    case 'turnpath': {
      equal(raw.length, 5)
      const f: Facts = { turnPlace: ['left', 'right', 'outLeft', 'outRight', 'circle', 'other'][x] }
      if (x < 2) f.turnArrows = ['plain', 'arrows', 'other'][y]
      if (x === 3 || (x === 1 && y === 0)) f.turnStreet = ['two', 'one', 'other'][z]
      const d = decide(kind, f)
      equal(d.status, u ? 'calculated' : 'review')
      equal(d.values.approach, [undefined, 'left', 'middle', 'right', 'marked'][u])
      equal(d.values.path, [undefined, 'edge', 'near', 'inside', 'exit', 'circle', 'marked'][v])
      break
    }
    case 'laneassist': {
      equal(raw.length, 4)
      const f: Facts = { followMove: ['cross', 'exit', 'arrow', 'ordinary', 'other'][x] }
      if (x < 3) {
        f.followSign = ['seen', 'none', 'other'][y]
        if (y === 0) f.followAbrupt = ['no', 'yes', 'other'][z]
      }
      const d = decide(kind, f)
      equal(d.status, u ? 'calculated' : 'review')
      equal(d.values.duty, [undefined, 'protect', 'abrupt', 'none', 'ordinary'][u])
      break
    }
    case 'penrelief': {
      equal(raw.length, 7)
      const f: Facts = { reliefClass: ['first', 'study', 'paid', 'voluntary', 'employee', 'other'][x] }
      if (x === 0) {
        f.reliefAge = ['young', 'middle', 'senior', 'other'][y]
        if (y < 3) f.reliefFamily = ['solo', 'head', 'pair', 'three', 'other'][z]
      }
      if (x === 1 || (x === 0 && y < 3 && z < 4)) f.reliefJob = ['job', 'pending', 'usual', 'other'][u]
      const d = decide(kind, f)
      equal(d.status, v === 0 ? 'review' : v < 4 ? 'calculated' : 'unmet')
      equal(d.values.path, [undefined, 'both', 'exempt', 'study', 'paid', 'voluntary', 'employee'][v])
      equal(d.values.familyKey, [undefined, 'solo', 'head', 'pair', 'three'][Number(raw[5])])
      equal(
        d.values.waitKey,
        [v === 2 || v === 3 ? 'off' : undefined, 'solo', undefined, 'pair'][Number(raw[6])],
      )
      equal(d.values.evidence, v > 0 && v < 4 ? f.reliefJob : undefined)
      break
    }
    case 'penwindow': {
      equal(raw.length, 7)
      const d = decide(kind, { reliefScheme: x ? 'study' : 'regular', reliefLeft: iso(y) })
      equal(d.status, 'calculated')
      equal(d.values.lost, iso(z))
      equal(d.values.from, iso(u))
      equal(d.values.until, iso(v))
      equal(d.values.months, Number(raw[5]))
      equal(d.values.years, Number(raw[6]))
      break
    }
    case 'penyear': {
      equal(raw.length, 5)
      const d = decide(kind, { reliefScheme: x ? 'study' : 'regular', coveredDay: iso(y) })
      equal(d.status, 'calculated')
      equal(d.values.from, iso(z))
      equal(d.values.until, iso(u))
      equal(d.values.incomeYear, v)
      break
    }
    case 'penlimit': {
      equal(raw.length, 4)
      const d = decide(kind, { coveredDay: iso(x) })
      equal(d.status, 'calculated')
      equal(d.values.due, iso(y))
      equal(d.values.anniversary, iso(z))
      equal(d.values.receipt, iso(u))
      break
    }
    case 'nhiloss': {
      equal(raw.length, 5)
      const d = decide(kind, {
        lossPaper: ['regular', 'waiting', 'excluded', 'none'][x],
        lossAge: y,
        lossCode: z,
        lossCover: ['member', 'work', 'back', 'other'][u],
      })
      equal(d.status, v === 0 ? 'review' : v <= 2 ? 'met' : 'unmet')
      equal(
        d.values.group,
        [
          undefined,
          'specific',
          'justified',
          'lossOutside',
          'lossOld',
          'lossExcluded',
          'lossNone',
          'lossWork',
        ][v],
      )
      break
    }
    case 'nhispan': {
      equal(raw.length, 6)
      const d = decide(kind, { lossDay: new Date(Date.UTC(x, y - 1, z)).toISOString().slice(0, 10) })
      equal(d.status, 'calculated')
      equal(d.values.from, new Date(Date.UTC(Math.floor(u / 12), u % 12, 1)).toISOString().slice(0, 10))
      const t = Number(raw[5])
      equal(d.values.until, new Date(Date.UTC(Math.floor(t / 12), t % 12, 0)).toISOString().slice(0, 10))
      equal(d.values.months, v)
      break
    }
    case 'nhiincome': {
      equal(raw.length, 5)
      const d = decide(
        kind,
        x === 0 ? { lossBasis: 'net', lossSalary: y } : { lossBasis: 'gross', lossWage: y },
      )
      equal(d.status, z ? 'review' : 'calculated')
      equal(d.values.salary, z ? undefined : u)
      equal(d.values.adjustedSen, z ? undefined : v)
      break
    }
    case 'taitofee': {
      equal(raw.length, 24)
      const [
        mode,
        a,
        b,
        pair,
        kids,
        small,
        careA,
        careB,
        extra,
        hold,
        one,
        two,
        p,
        q,
        base,
        careBase,
        level,
        medical,
        senior,
        care,
        child,
        annual,
        first,
        later,
      ] = raw.map(Number)
      const d = decide(kind, {
        feePeriod: 'whole',
        feeUnit: pair ? (kids ? 'twoKids' : 'two') : kids ? 'oneKids' : 'solo',
        feeBasis: mode ? 'net' : 'salary',
        feeHeadBand: careA ? 'care' : 'younger',
        ...(mode ? { feeHeadNet: a } : { feeHeadPay: a }),
        ...(pair
          ? {
              feeMateBand: careB ? 'care' : 'younger',
              ...(mode ? { feeMateNet: b, feeEarners: extra ? 'both' : 'few' } : { feeMatePay: b }),
            }
          : {}),
        ...(kids ? { feeKids: kids, feeSmall: small } : {}),
      })
      equal(d.status, hold ? 'review' : 'calculated')
      if (hold) {
        equal(Object.keys(d.values).length, 0)
        break
      }
      const values = {
        headIncome: one,
        headBase: p,
        mateIncome: pair ? two : undefined,
        mateBase: pair ? q : undefined,
        extra,
        base,
        careBase,
        careCount: careA + careB,
        level,
        medical,
        senior,
        care,
        child,
        annual,
        first,
        later,
      }
      for (const [key, value] of Object.entries(values)) equal(d.values[key], value)
      break
    }
    case 'taitopay': {
      equal(raw.length, 7)
      const d = decide(kind, { payScope: 'ten', payMedical: x, paySenior: y, payCare: z, payChild: u })
      equal(d.status, 'calculated')
      equal(d.values.annual, v)
      equal(d.values.first, Number(raw[5]))
      equal(d.values.later, Number(raw[6]))
      break
    }
    case 'nhimonths': {
      equal(raw.length, 8)
      const months = 'apr may jun jul aug sep oct nov dec jan feb mar'.split(' ')
      // Exercise all fiscal month pairs, including a switch earlier in the
      // same fiscal year. The expected status below includes invalid.
      byRule[kind] = (byRule[kind] ?? 0) + 1
      const d = evaluate(kind, {
        chargeTown: ['koto', 'seta', 'taito', 'nara', 'other'][x],
        chargeReason: ['employed', 'senior', 'full', 'other'][y],
        chargeStart: months[z],
        chargeStop: months[u],
      })
      const [count, first, last] = raw.slice(5).map(Number)
      equal(d.status, ['calculated', 'invalid', 'review'][v])
      equal(d.values.chargedMonths, v === 0 ? count : undefined)
      equal(d.values.firstMonth, v === 0 && count ? first : undefined)
      equal(d.values.lastMonth, v === 0 && count ? last : undefined)
      break
    }
    case 'nhibill': {
      equal(raw.length, 5)
      const d = decide(kind, {
        noticeFor: ['job', 'nara', 'senior', 'other'][x],
        filedExit: ['done', 'pending', 'unknown'][y],
        familyNhi: ['none', 'remain', 'unknown'][z],
      })
      equal(d.status, u === 0 ? 'review' : 'calculated')
      equal(d.values.action, [undefined, 'fileExit', 'naraOctober', 'household', 'reconcile'][u])
      equal(d.values.filingNeeded, u === 1 || u === 2 ? v : undefined)
      equal(d.values.lastMonth, u === 2 ? 9 : undefined)
      equal(d.values.transition, u >= 3 ? (x === 2 ? 'senior' : 'job') : undefined)
      break
    }
    case 'nhibalance': {
      equal(raw.length, 8)
      const d = decide(kind, { balanceScope: 'koto', adjustedFee: x, receivedFee: y, oldDebt: z })
      equal(d.status, 'calculated')
      equal(d.values.owing, u)
      equal(d.values.excess, v)
      const [applied, refund, remaining] = raw.slice(5).map(Number)
      equal(d.values.applied, v ? applied : undefined)
      equal(d.values.refund, v ? refund : undefined)
      equal(d.values.remaining, v ? remaining : undefined)
      break
    }
    case 'swapstay': {
      equal(raw.length, 5)
      const d = decide(kind, {
        swapPermit: ['domestic', 'provisional', 'nine', 'learner', 'ten', 'expired', 'unknown'][x],
        swapClass: ['first', 'different', 'second', 'unknown'][y],
        stayBasis: 'count',
        stayDays: z,
      })
      equal(d.status, ['unmet', 'met', 'review'][u])
      equal(d.values.covers, u === 2 ? undefined : u)
      const dayCheck = x < 3 && y === 0
      equal(d.values.confirmedDays, dayCheck ? z : undefined)
      equal(d.values.stayGap, dayCheck ? v : undefined)
      equal(
        d.values.blockedAt,
        u !== 0 ? undefined : x >= 3 ? 'foreignPermit' : y !== 0 ? 'correspondingClass' : 'provenResidence',
      )
      break
    }
    case 'swapcheck': {
      equal(raw.length, 3)
      const issuers =
        'is ie gb it au at nl ca kr gr ch se es si cz dk de nz no hu fi fr be pl pt mc lu tw oh or co va hi md wa in other unknown'.split(
          ' ',
        )
      const d = decide(kind, {
        swapIssuer: issuers[x],
        swapSpecial: ['general', 'previous', 'retry', 'special', 'unknown'][y],
      })
      equal(d.status, z === 3 ? 'review' : 'calculated')
      equal(d.values.knowledgeNeeded, z === 3 ? undefined : Number(z !== 0))
      equal(d.values.skillNeeded, z === 3 ? undefined : Number(z === 2))
      break
    }
    case 'swapmarks': {
      equal(raw.length, 6)
      const ok = Number(raw[5])
      const d = decide(kind, { swapPart: ['both', 'knowledge', 'skill'][x], swapCorrect: y, swapScore: z })
      equal(d.status, ok ? 'met' : 'unmet')
      equal(d.values.covers, ok)
      equal(d.values.correctGap, x === 2 ? undefined : u)
      equal(d.values.skillGap, x === 1 || u > 0 ? undefined : v)
      break
    }
    case 'visitdocs': {
      equal(raw.length, 3)
      const facts =
        x === 7
          ? { visitorPaper: 'international', visitorForm: ['nonparty', 'nonparty', 'vienna', 'geneva'][y] }
          : {
              visitorPaper: 'foreign',
              visitorState: ['swiss', 'german', 'french', 'belgian', 'monaco', 'taiwan', 'other'][x],
              translator: [
                'authority',
                'consulate',
                'jaf',
                'zip',
                'support',
                'taa',
                'adac',
                'unlisted',
                'missing',
                'unknown',
              ][y],
            }
      const d = decide(kind, facts)
      equal(d.status, ['unmet', 'met', 'review'][z])
      equal(d.values.covers, z === 0 ? 0 : undefined)
      equal(d.values.termPaper, z === 1 ? (x === 7 ? 'idp' : 'local') : undefined)
      break
    }
    case 'visitperiod': {
      if (x === 5 || x === 6) {
        equal(raw.length, 4)
        const d = decide(kind, {
          landingKind: 'first',
          arrived: iso(y),
          ...(x === 5
            ? { termPaper: 'annex9', printedEnd: iso(z) }
            : { termPaper: 'idp', issuedAbroad: iso(z) }),
        })
        equal(d.status, u ? 'calculated' : 'unmet')
        if (x === 5) equal(d.values.through, iso(u))
        if (!u) equal(d.values.covers, 0)
        break
      }
      if (x === 4) {
        equal(raw.length, 4)
        const d = decide(kind, {
          landingKind: 'listed',
          continuousAway: y < 3 ? 'short' : 'long',
          priorLanding: 'none',
          arrived: iso(z),
          termPaper: 'local',
          printedEnd: iso(z + 100),
        })
        equal(d.status, u ? 'calculated' : 'unmet')
        equal(d.values.first, u ? iso(u) : undefined)
        equal(d.values.covers, u ? undefined : 0)
        break
      }
      equal(raw.length, 8)
      const [, , , , , landEnd, paperEnd, through] = raw.map(Number)
      const d = decide(kind, {
        landingKind: x === 0 ? 'unlisted' : 'listed',
        continuousAway: x === 1 ? 'long' : 'short',
        priorLanding: 'known',
        lastEffective: iso(z),
        arrived: iso(y),
        ...(x === 3
          ? { termPaper: 'local', printedEnd: iso(y + 120) }
          : { termPaper: 'idp', issuedAbroad: iso(u) }),
      })
      equal(d.status, 'calculated')
      equal(d.values.first, iso(v))
      equal(d.values.landEnd, iso(landEnd))
      equal(d.values.paperEnd, iso(paperEnd))
      equal(d.values.through, iso(through))
      break
    }
    case 'visituse': {
      equal(raw.length, 5)
      const d = decide(kind, {
        drivePurpose: ['private', 'passenger', 'tow', 'agent', 'unknown'][x],
        markScope: ['yes', 'no', 'unknown'][y],
        accessBan: ['clear', 'banned', 'other'][z],
        visitCarry: ['original', 'copy', 'missing', 'unknown'][u],
      })
      equal(d.status, ['unmet', 'met', 'review'][v])
      equal(d.values.covers, v === 2 ? undefined : v)
      break
    }
    case 'idpissue': {
      equal(raw.length, 5)
      const domesticClass = ['car', 'medium', 'eight', 'five', 'bike', 'excluded', 'special'][x]
      const domesticState = ['valid', 'soon', 'stopped', 'lost'][y]
      const alsoDrive = ['none', 'bike', 'tow', 'both'][z + 2 * u]
      const d = decide(kind, { domesticClass, domesticState, alsoDrive })
      const marks = [...'ABCDE'].filter((_, i) => (v & (1 << i)) !== 0).join('')
      equal(d.status, marks ? 'met' : 'unmet')
      equal(d.values.category, marks || undefined)
      equal(d.values.covers, marks ? undefined : 0)
      break
    }
    case 'idpreturn': {
      equal(raw.length, 5)
      const permitEvent = ['expiry', 'lapse', 'stop', 'claim'][x]
      const atEvent = y ? 'abroad' : 'japan'
      const backDuring = z ? 'yes' : 'no'
      const d = decide(kind, { permitEvent, atEvent, backDuring })
      equal(d.status, u ? 'calculated' : 'review')
      equal(d.values.action, [undefined, 'return', 'submit', 'claim'][u])
      equal(d.values.start, [undefined, '満了時', '失効時', '帰国時', '停止時', '停止中の帰国時'][v])
      break
    }
    case 'idpphoto': {
      equal(raw.length, 6)
      const d = decide(kind, {
        photoHeight: x,
        photoWidth: y,
        photoPeriod: ['', 'recent', 'old', 'unknown'][z],
        photoFace: ['', 'ok', 'no', 'check'][u],
        photoBack: ['', 'written', 'empty', 'unknown'][v],
      })
      const status = ['', 'met', 'unmet', 'review'][Number(raw[5])]
      equal(d.status, status)
      equal(d.values.photos, status === 'met' ? 1 : undefined)
      equal(d.values.covers, status === 'unmet' ? 0 : undefined)
      break
    }
    case 'jobdaily': {
      const [mode, basicAge, a, b, c, d, e, t] = raw.map(Number)
      const key = basicAge >= 65 ? 'seniorDaily' : 'jobDaily'
      if (mode === 0) {
        equal(raw.length, 7)
        const r = decide(kind, { basis: 'daily', basicAge, statedWage: a })
        equal(r.values.wageLimit, b)
        equal(r.values.usedWage, c)
        equal(r.values[key], d)
        const basis = r.steps.find((s) => s.label === '低い方を適用')?.detail
        if (e > 0) equal(basis?.includes(['', '①を採り', '②を採り', '同額のため'][e]), true)
        else equal(basis, undefined)
      } else if (mode === 1) {
        equal(raw.length, 6)
        const v = decide(kind, { basis: 'month', basicAge, monthlyWage: a }).values
        equal(v.rawWage, b)
        equal(v.usedWage, c)
        equal(v[key], d)
      } else {
        equal(mode, 2)
        equal(raw.length, 8)
        const v = decide(kind, {
          basicAge,
          sixWages: a + b,
          basisDays: c,
          ...(a ? { basis: 'mixed', fixedWages: a } : { basis: 'time' }),
        }).values
        equal(v.guaranteedWage, d)
        equal(v.rawWage, e)
        equal(v[key], t)
      }
      break
    }
    case 'rejob': {
      equal(raw.length, 7)
      const [benefitDays, daysLeft, lossAge, jobDaily, rate, used, amount] = raw.map(Number)
      const out = decide(kind, {
        applicability,
        benefitDays,
        daysLeft,
        jobDaily,
        ...(lossAge ? { lossAge } : {}),
      })
      equal(out.status, rate ? 'calculated' : 'unmet')
      if (rate) {
        equal(out.values.rejobRate, rate)
        equal(out.values.usedDaily, used)
        equal(out.values.rejobYen, amount)
      } else {
        // Zero denotes no eligible rate in Lean. The UI must suppress amounts.
        equal(amount, 0)
        for (const k of ['rejobRate', 'usedDaily', 'rejobYen']) equal(Object.hasOwn(out.values, k), false)
      }
      break
    }
    case 'weekextra': {
      equal(raw.length, 10)
      const [mon, x, sat, sun, all, counted, dayExtra, weekExtra, legalExtra, normal] = raw.map(Number)
      const d = decide(kind, {
        applicability,
        holiday: sun ? 'sun' : 'none',
        mon,
        tue: x,
        wed: x,
        thu: x,
        fri: x,
        sat,
        sun,
      })
      equal(d.status, 'calculated')
      for (const [key, n] of Object.entries({
        all,
        counted,
        holidayWork: sun,
        dayExtra,
        weekExtra,
        legalExtra,
        normal,
      }))
        equal(d.values[key], n)
      break
    }
    case 'paymonth': {
      equal(raw.length, 15)
      const [year, b, m, k, t, h, n, first, over, duration, hour, premium, gross, addition, den] =
        raw.map(Number)
      const d = decide(kind, {
        basis: year ? 'year' : 'month',
        basePay: b,
        [year ? 'yearMinutes' : 'monthMinutes']: m,
        work: ['extra', 'holiday', 'mixed', 'night'][k],
        ...(k === 0 || k === 2 ? { overtimeMinutes: t } : {}),
        ...(k === 1 || k === 2 ? { holidayMinutes: h } : {}),
        nightMinutes: n,
      })
      equal(d.status, 'calculated')
      const values: Record<string, string | number> = { first, over, duration }
      for (const [key, num, divisor] of [
        ['addition', addition, den],
        ['premiumPay', premium, den],
        ['grossPay', gross, den],
        ['hourly', hour, m],
      ] as const) {
        const q = BigInt(num) / BigInt(divisor)
        if (q * BigInt(divisor) === BigInt(num)) values[key] = Number(q)
        else values[key + 'Ratio'] = num + '/' + divisor
      }
      assert.deepEqual(d.values, values, line)
      break
    }
    case 'medcost': {
      const d = decide(kind, { applicability, netMedical: x, incomeTotal: y })
      equal(d.status, z ? 'calculated' : 'review')
      assert.deepEqual(d.values, z ? { deduction: u } : {}, line)
      break
    }
    case 'mednet':
    case 'mednotice': {
      const net = kind === 'mednet'
      const d = decide(
        kind,
        net
          ? { applicability, coveredCost: x, benefit: y, unrelated: z }
          : { applicability, listed: x, actual: y, outsideNotice: z },
      )
      equal(d.status, 'calculated')
      assert.deepEqual(d.values, net ? { netMedical: u, left: u - z, offset: v } : { paid: u }, line)
      break
    }
    case 'medotc': {
      const d = decide(kind, {
        applicability: y ? applicability : 'review',
        action: ['done', 'none', 'family', 'check'][x],
        otcPaid: z,
      })
      equal(d.status, ['unmet', 'calculated', 'review'][u])
      assert.deepEqual(d.values, u === 1 ? { deduction: v } : u === 0 ? { covers: 0 } : {}, line)
      break
    }
    case 'medfile': {
      const d = decide(kind, { filing: ['manual', 'full', 'part', 'missing', 'check'][x] })
      equal(d.status, y ? 'calculated' : 'review')
      assert.deepEqual(d.values, y ? { attachNotice: z, keepYears: u } : {}, line)
      break
    }
    case 'medvisit':
    case 'meditem': {
      const travel = kind === 'medvisit'
      const code = travel ? u : z
      const d = decide(
        kind,
        travel
          ? {
              mode: ['public', 'taxi', 'car', 'check'][x],
              necessity: ['patient', 'child', 'personal', 'check'][y],
              alternative: ['unable', 'available', 'check'][z],
            }
          : { item: ['drug', 'dental', 'bed', 'meal', 'care'][x], basis: ['other', 'required', 'check'][y] },
      )
      equal(d.status, ['unmet', 'met', 'review'][code])
      assert.deepEqual(d.values, code === 2 ? {} : { covers: code }, line)
      break
    }
    case 'wardencard':
    case 'wardencourse':
    case 'wardenwork':
    case 'wardencorp': {
      const [k, a, cycle] = raw.slice(5).map(Number)
      const yes = ['no', 'yes', 'check'],
        period = ['recent', 'clear', 'check'],
        negative = ['hit', 'clear', 'check']
      const code = kind === 'wardencard' ? v : kind === 'wardenwork' ? k : kind === 'wardencourse' ? z : a
      const d = decide(
        kind,
        kind === 'wardencard'
          ? {
              age: x,
              training: ['neither', 'finished', 'check', 'certified'][y],
              bar: negative[z],
              prior: period[u],
            }
          : kind === 'wardenwork'
            ? {
                qualified: yes[x],
                appointed: yes[y],
                display: ['no', 'uniform', 'check', 'other'][z],
                badge: yes[u],
                carry: yes[v],
              }
            : kind === 'wardencorp'
              ? {
                  entity: yes[x],
                  previous: period[y],
                  executives: negative[z],
                  equipment: yes[u],
                  team: yes[v],
                  office: yes[k],
                }
              : { info: yes[x], image: ['no', 'valid', 'check'][y] },
      )
      equal(d.status, ['unmet', 'met', 'review'][code])
      assert.deepEqual(d.values, code === 2 ? {} : { covers: code, ...(cycle ? { cycle } : {}) }, line)
      break
    }
    case 'wardencareer': {
      const d = decide(kind, { route: ['control', 'supervise', 'similar'][x], fullYears: y })
      equal(d.status, ['unmet', 'met', 'review'][z])
      assert.deepEqual(d.values, u ? { threshold: u } : {}, line)
      break
    }
    case 'wardendoc': {
      const d = decide(kind, {
        paper: ['card', 'completion', 'recognition', 'check'][x],
        event: ['loss', 'change', 'same', 'check'][y],
      })
      equal(d.status, ['review', 'met', 'met', 'unmet', 'met'][z])
      assert.deepEqual(
        d.values,
        z === 0 ? {} : { reissue: +(z === 1 || z === 4), rewrite: +(z === 2), ...(u ? { photos: u } : {}) },
        line,
      )
      break
    }
    case 'ticketdays': {
      if (x === 3) {
        const d = decide(kind, {
          paper: 'blue',
          correction: ['no', 'yes', 'unsure'][y],
          toldOn: '2026-12-28',
        })
        equal(d.status, ['unmet', 'calculated', 'review'][z])
        break
      }
      const d = decide(
        kind,
        x === 0
          ? { paper: 'blue', toldOn: iso(y), correction: 'no' }
          : {
              paper: x === 1 ? 'direct' : 'mail',
              received: iso(z),
              hardship: u ? 'accepted' : 'regular',
              ...(x === 2 ? { stated: iso(y) } : {}),
              ...(u ? { ended: iso(u) } : {}),
            },
      )
      equal(d.status, 'calculated')
      const [base, start, last] = raw.slice(5).map(Number)
      assert.deepEqual(
        d.values,
        { effective: iso(v), base: iso(base), start: iso(start), span: last - start + 1, last: iso(last) },
        line,
      )
      break
    }
    case 'ticketslip': {
      const d = decide(kind, {
        stage: ['pre', 'full', 'unknown'][x],
        loss: ['lost', 'broken', 'later', 'relief', 'other'][y],
        timing: ['in', 'over'][z],
      })
      equal(d.status, ['review', 'met', 'calculated'][u])
      assert.deepEqual(d.values, u ? { newForm: Number(u === 2), reissue: Number(u === 1) } : {}, line)
      break
    }
    case 'ticketpay': {
      const d = decide(kind, { kind: ['pre', 'full', 'both', 'other'][x], plan: ['all', 'parts', 'part'][y] })
      equal(d.status, ['unmet', 'met', 'review'][z])
      assert.deepEqual(d.values, z === 2 ? {} : { split: 0 }, line)
      break
    }
    case 'ticketcase': {
      const d = decide(kind, {
        basis: ['valid', 'dispute'][x],
        progress: ['paid', 'credited', 'before', 'open', 'past', 'unsure'][y],
        failure: ['none', 'exempt', 'refusal', 'address', 'unknown'][z],
      })
      equal(d.status, ['unmet', 'met', 'met', 'review'][u])
      assert.deepEqual(d.values, u === 3 ? {} : { bar: Number(u > 0), temporary: Number(u === 2) }, line)
      break
    }
    case 'ticketperson': {
      const category = ['cycle', 'small', 'light', 'other'][y] ?? 'car'
      const qualification = ['valid', 'international', 'restricted', 'none', 'suspended', 'unsure'][y - 4]
      const expected = Number(raw[5])
      const d = decide(kind, {
        age: x,
        vehicle: category,
        ...(qualification ? { permit: qualification } : {}),
        condition: ['clear', 'alcohol', 'drunk', 'drugs', 'unsure'][z],
        cause: ['none', 'separate', 'caused', 'unsure'][u],
        basis: ['listed', 'outside', 'unsure'][v],
      })
      equal(d.status, ['unmet', 'met', 'review'][expected])
      assert.deepEqual(d.values, expected === 2 ? {} : { covers: expected }, line)
      break
    }
    case 'ticketnotice': {
      const d = decide(kind, {
        identity: ['both', 'place', 'name', 'neither', 'unsure'][x],
        risk: ['absent', 'present', 'unsure'][y],
      })
      equal(d.status, ['unmet', 'met', 'review'][z])
      assert.deepEqual(d.values, z === 2 ? {} : { covers: z }, line)
      break
    }
    case 'ticketsend': {
      const d = decide(kind, {
        origin: ['same', 'other', 'none', 'unsure'][x],
        appearance: ['attended', 'prepaid', 'neither', 'unsure'][y],
      })
      equal(d.status, ['unmet', 'met', 'review'][z])
      assert.deepEqual(d.values, z === 2 ? {} : { charge: z }, line)
      break
    }
    case 'ticketcredit': {
      const d = decide(kind, { after: ['same', 'other', 'none', 'waiting', 'unsure', 'disputed'][x] })
      equal(d.status, y ? 'calculated' : 'review')
      assert.deepEqual(d.values, y ? { counts: z, refund: u, separate: v } : {}, line)
      break
    }
    case 'parkamount': {
      const r = decide(kind, {
        violation: ['specialStop', 'standing', 'specialPark', 'parking', 'timed'][x],
        vehicle: ['bike', 'car', 'large'][y],
      })
      equal(r.status, 'calculated')
      assert.deepEqual(r.values, { yen: z }, line)
      break
    }
    case 'parkday': {
      const r = decide(kind, { applicability, markedOn: iso(x) })
      equal(r.status, 'calculated')
      assert.deepEqual(r.values, { first: iso(y), day30: iso(z) }, line)
      break
    }
    case 'parkuse': {
      const r = decide(kind, {
        applicability,
        history: ['none', 'once', 'repeated'][Math.min(x, 2)],
        orders: y,
        vehicle: ['bike', 'car', 'large'][z],
      })
      equal(r.status, v ? 'met' : 'unmet')
      assert.deepEqual(r.values, v ? { threshold: u, maxMonths: v } : { threshold: u }, line)
      break
    }
    case 'parkcredit': {
      const r = decide(kind, {
        stage: ['wait', 'declined', 'unpaid', 'paid'][x],
        driverEvent: ['unverified', 'fine', 'charged', 'family'][y],
      })
      equal(r.status, z ? 'met' : 'review')
      assert.deepEqual(r.values, z ? { cancel: Math.floor(z / 2), repay: z % 2 } : {}, line)
      break
    }
    case 'garagefit': {
      const yes = (n: number) => (y & n ? 'yes' : 'no')
      const r = decide(kind, {
        applicability,
        metres: x,
        offroad: yes(1),
        access: yes(2),
        whole: yes(4),
        right: yes(8),
      })
      equal(r.status, u ? 'met' : 'unmet')
      assert.deepEqual(r.values, { limit: 2000, distanceOk: z, fits: u }, line)
      break
    }
    case 'garageproof':
    case 'garagekei': {
      const event = (
        kind === 'garageproof'
          ? ['new', 'base', 'transfer', 'parking', 'same']
          : ['start', 'changed', 'inward']
      )[y]
      const r = decide(kind, { applicability, event, zone: x ? 'inside' : 'outside' })
      equal(r.status, z ? 'met' : 'unmet')
      assert.deepEqual(
        r.values,
        { certificate: Number(z === 1), notice: Number(z >= 2), ...(u ? { days: u } : {}) },
        line,
      )
      break
    }
    case 'loadlength':
    case 'loadwidth': {
      const [k, base, first, second, sizeLimit, protrusionLimit, ok] = raw.map(Number)
      const extent = base + first + second
      const r = decide(kind, {
        vehicle: ['car', 'bike', 'moped'][k],
        mode: 'check',
        base,
        extent,
        first,
        second,
      })
      equal(r.status, ok ? 'met' : 'unmet')
      assert.deepEqual(
        r.values,
        {
          sizeLimit,
          protrusionLimit,
          withinSize: Number(extent <= sizeLimit),
          withinFirst: Number(first <= protrusionLimit),
          withinSecond: Number(second <= protrusionLimit),
        },
        line,
      )
      break
    }
    case 'loadheight': {
      const [k, designated, bed, height, totalLimit, loadLimit, ok] = raw.map(Number)
      const r = decide(kind, {
        vehicle: ['car', 'mini', 'bike', 'moped', 'designated'][k],
        mode: 'check',
        bed,
        height,
        ...(k === 4 ? { designated } : {}),
      })
      equal(r.status, ok ? 'met' : 'unmet')
      assert.deepEqual(r.values, { totalLimit, loadLimit, overall: bed + height }, line)
      break
    }
    case 'examtime': {
      const out = decide(kind, { exam: ['regular', 'night', 'dental'][x] })
      equal(out.status, 'calculated')
      assert.deepEqual(out.values, { interval: y, placement: z, ...(u ? { chest: u } : {}) }, line)
      break
    }
    case 'examentry': {
      const out = decide(kind, { prior: ['none', 'old', 'missing', 'some', 'all'][x] })
      equal(out.status, 'calculated')
      assert.deepEqual(out.values, { omitSome: y, repeat: z }, line)
      break
    }
    case 'exampart': {
      const [isNight, termMonths, usual, weekly, minMonths, threshold, required] = raw.map(Number)
      const term = termMonths === 0 ? 'open' : termMonths === 5 ? 'short' : termMonths === 6 ? 'half' : 'year'
      const out = decide(kind, {
        job: isNight ? 'night' : 'ordinary',
        term,
        ...(usual ? { usual, weekly } : {}),
      })
      equal(out.status, required ? 'met' : 'unmet')
      assert.deepEqual(out.values, { minMonths, required, ...(usual ? { threshold } : {}) }, line)
      break
    }
    case 'examreport': {
      const out = decide(kind, { kind: ['period', 'dental', 'entry'][x], ...(x === 0 ? { workers: y } : {}) })
      equal(out.status, 'calculated')
      assert.deepEqual(out.values, { fileReport: z }, line)
      break
    }
    case 'examrecord': {
      const out = decide(kind, { route: ['company', 'substitute', 'self'][x] })
      equal(out.status, 'calculated')
      assert.deepEqual(out.values, { years: y, opinionMonths: z }, line)
      break
    }
    case 'restspace': {
      const out = decide(kind, { place: ['office', 'ordinary', 'harmful'][x] })
      equal(out.status, 'calculated')
      assert.deepEqual(out.values, { outside: y }, line)
      break
    }
    case 'liespace': {
      const place = x ? 'office' : 'floor'
      const out = decide(kind, { place, workers: y, ...(u ? { women: z } : {}) })
      equal(out.status, 'calculated')
      assert.deepEqual(out.values, { lying: v }, line)
      if (u) equal(evaluate(kind, { place, workers: y }).status, 'missing')
      break
    }
    case 'napspace': {
      const out = decide(kind, {
        place: x ? 'office' : 'floor',
        chance: ['neither', 'night', 'nap', 'both'][y],
      })
      equal(out.status, 'calculated')
      assert.deepEqual(out.values, { sleep: z }, line)
      break
    }
    case 'standseat': {
      const out = decide(kind, { place: x ? 'office' : 'floor', standing: ['mixed', 'none', 'often'][y] })
      equal(out.status, 'calculated')
      assert.deepEqual(out.values, { chair: z }, line)
      break
    }
    case 'jobletter': {
      const request = ['want', 'silent', 'decline', 'after', 'filed', 'review'][x]
      const out = decide(kind, x === 2 ? { request, age: y } : { request })
      equal(out.status, x === 5 ? 'review' : 'calculated')
      assert.deepEqual(out.values, x === 5 ? {} : x < 3 ? { attach: z } : { provide: z }, line)
      break
    }
    case 'jobenter':
    case 'jobshift': {
      if (kind === 'jobshift' && x === 0) {
        const same = decide(kind, { basis: 'same' })
        equal(same.status, 'unmet')
        assert.deepEqual(same.values, { transfer: 0 }, line)
        break
      }
      const out = decide(kind, { basis: kind === 'jobenter' ? 'normal' : 'other', eventDay: iso(x) })
      equal(out.status, z ? 'calculated' : 'review')
      const first = kind === 'jobenter' ? { acquired: iso(x) } : { firstDay: iso(x + 1) }
      assert.deepEqual(out.values, z ? { ...first, nominal: iso(y), deadline: iso(z) } : {}, line)
      break
    }
    case 'jobexit': {
      const out = decide(kind, { basis: y ? 'leaving' : 'lost', eventDay: iso(x) })
      equal(out.status, v ? 'calculated' : 'review')
      assert.deepEqual(
        out.values,
        v ? { lost: iso(z), firstDay: iso(z + 1), nominal: iso(u), deadline: iso(v) } : {},
        line,
      )
      break
    }
    case 'hirein':
    case 'hireout': {
      const out = decide(kind, {
        basis: kind === 'hirein' ? 'normal' : y ? 'leaving' : 'lost',
        eventDay: iso(x),
      })
      equal(out.status, 'calculated')
      assert.deepEqual(out.values, { event: iso(z), included: iso(u), excluded: iso(v) }, line)
      break
    }
    case 'copyrequest': {
      const [record, caller, purpose, needed, route] = raw.map(Number)
      const check = route === 5 ? evaluate : decide
      const r = check(kind, {
        record: ['current', 'former', 'dead', 'review'][record],
        caller: ['self', 'house', 'agent', 'other', 'review'][caller],
        ...(needed ? { purpose: ['right', 'public', 'reason', 'search', 'review'][purpose] } : {}),
      })
      equal(r.status, ['unmet', 'calculated', 'calculated', 'calculated', 'review', 'invalid'][route])
      assert.deepEqual(
        r.values,
        route > 3 ? {} : { ownRequest: +(route === 1), byAgent: +(route === 2), byPetition: +(route === 3) },
        line,
      )
      break
    }
    case 'copyentry': {
      const r = decide(kind, {
        channel: ['ordinary', 'wide', 'former', 'other', 'past', 'review'][x],
        mark: ['relation', 'domicile', 'number', 'code'][y],
      })
      equal(r.status, ['unmet', 'met', 'calculated', 'review'][z])
      assert.deepEqual(r.values, z === 3 ? {} : { specify: +(z === 1), additionalReview: +(z === 2) }, line)
      break
    }
    case 'copywide':
    case 'familywide': {
      const [a, b, c, recordOK, personOK, outcome] = raw.map(Number)
      const forFamily = kind === 'familywide'
      const paper = (
        forFamily
          ? ['full', 'archive', 'original', 'extract', 'history', 'unsupported', 'review']
          : ['current', 'domicile', 'removed', 'extract', 'review']
      )[a]
      const who = (
        forFamily
          ? ['self', 'spouse', 'line', 'other', 'agent', 'mail', 'review']
          : ['self', 'house', 'agent', 'other', 'review']
      )[b]
      const r = decide(kind, {
        paper,
        ...(recordOK ? { who } : {}),
        ...(personOK ? { photo: ['valid', 'none', 'review'][c] } : {}),
      })
      equal(r.status, ['unmet', 'met', 'review'][outcome])
      assert.deepEqual(r.values, outcome === 2 ? {} : { widePossible: outcome }, line)
      break
    }
    case 'loadmass': {
      const r = decide(kind, {
        vehicle: ['car', 'bike', 'moped', 'trailer', 'micro', 'small'][x],
        ...(x === 0 ? { capacity: y } : {}),
        mode: 'check',
        weight: z,
      })
      equal(r.status, v === 0 ? 'met' : 'unmet')
      assert.deepEqual(r.values, { weightLimit: u, excessWeight: v }, line)
      break
    }
    case 'garagearea': {
      const district = ['ward', 'town', '茨城県那珂郡東海村', 'otherCity', 'otherVillage', '新潟県新潟市'][x]
      const r = decide(kind, { district })
      equal(r.status, 'calculated')
      assert.deepEqual(r.values, { registeredZone: y, lightZone: z, roadZone: u }, line)
      break
    }
    case 'roadtime': {
      const r = decide(kind, {
        applicability,
        zone: 'inside',
        exception: 'none',
        substitute: z ? 'yes' : 'no',
        minutes: x,
        night: y,
      })
      equal(r.status, u ? 'met' : 'unmet')
      if (z) assert.deepEqual(r.values, { applies: 1, storage: 1 }, line)
      else {
        equal(r.values.prohibited, u)
        equal(r.values.storage, 0)
        equal(r.values.applies, 1)
      }
      break
    }
    case 'lessonready':
    case 'lessontime':
    case 'lessonafter':
    case 'lessonskip':
    case 'lessonfee': {
      const vectors = Object.entries(
        {
          lessonready: {
            group: 'good regular first violation senior unclear',
            timing: 'open early applied stop expired unclear',
            record: 'linked unlinked paper unclear',
            login: 'valid signing expired unclear',
          },
          lessontime: {
            group: 'good regular first violation senior unclear',
          },
          lessonafter: {
            progress: 'complete paused unconfirmed other unclear',
            moved: 'yes no unclear',
          },
          lessonskip: {
            prior: 'senior voluntary approved none unclear',
            seniorTerm: 'within outside unclear',
            applicantTerm: 'within outside unclear',
          },
          lessonfee: {
            place: 'tokyo other unclear',
            group: 'good regular first violation senior unclear',
            method: 'venue online compare unclear',
            holding: 'paper my both only unclear',
          },
        }[kind],
      )
      const fields = getRule(kind)!.fields
      assert.deepEqual(
        Object.keys(fields),
        vectors.map(([key]) => key),
        line,
      )
      const inputs = Object.fromEntries(
        vectors.map(([key, labels], i) => {
          const f = fields[key],
            n = Number(raw[i])
          assert.ok(f.type === 'choice', line)
          const options = labels.split(' ')
          assert.deepEqual(Object.keys(f.choices), options, line)
          assert.ok(Number.isInteger(n) && n >= 0 && n < options.length, line)
          return [key, options[n]]
        }),
      )
      const d = decide(kind, inputs)
      const values = raw.slice(vectors.length).map(Number)
      const [code] = values
      if (kind === 'lessonfee') {
        equal(values.length, 6)
        const keys = ['lectureFee', 'renewalFee', 'total', 'onlineFee', 'onlineTotal', 'saving']
        equal(d.status, code === 0 ? 'review' : 'calculated')
        assert.deepEqual(
          d.values,
          Object.fromEntries(keys.flatMap((k, i) => (values[i] ? [[k, values[i]]] : []))),
          line,
        )
      } else {
        equal(values.length, 1)
        if (kind === 'lessontime') {
          equal(d.status, code === 0 ? 'review' : 'calculated')
          assert.deepEqual(d.values, code === 0 ? {} : { minutes: code }, line)
        } else {
          equal(d.status, code === 2 ? 'review' : code === 1 ? 'met' : 'unmet')
          const key = { lessonready: 'ready', lessonafter: 'completed', lessonskip: 'exempt' }[kind]
          assert.deepEqual(d.values, code === 2 ? {} : { [key]: code }, line)
        }
      }
      break
    }
    case 'liccarry':
    case 'licshow':
    case 'licreissue':
    case 'licfound':
    case 'licaddress':
    case 'licquit':
    case 'licpartial':
    case 'licproof':
    case 'licagain':
    case 'lictemp':
    case 'licerasure': {
      const vectors = Object.entries(
        {
          liccarry: {
            vehicle: 'auto bicycle small unclear',
            carried: 'paper my both image blank none unclear',
          },
          licshow: {
            vehicle: 'auto bicycle small unclear',
            demand: 'article incident private none unclear',
            need: 'yes no unclear',
          },
          licreissue: {
            form: 'paper both my inactive unclear',
            reason: 'lost damage ic update photo condition other unclear',
          },
          licfound: { situation: 'replaced before lapsed revoked spent unclear' },
          licaddress: {
            change: 'address name domicile other',
            form: 'paper both my unclear',
            link: 'identity registry none unsure',
          },
          licquit: {
            state: 'active suspension annul expired unclear',
            bar: 'none limit novice young unknown',
          },
          licpartial: {
            former:
              'large mid semi ordinary heavy bigbike bike bigbus bus taxi heavysecond towsecond other unclear',
            ask: 'large mid semi ordinary heavy small moped bike bus taxi tow other unclear',
          },
          licproof: {
            endType: 'returned expired partial sanction unclear',
            span: 'inside beyond unclear',
            current: 'none active unclear',
            bar: 'none excluded unclear',
          },
          licagain: {
            gap: 'short middle long old unclear',
            cause: 'timely ended absent old unclear',
            bar: 'clear excluded unclear',
            training: 'ready pending unclear',
          },
          lictemp: {
            gap: 'short middle later unclear',
            class: 'regular semi mid large narrow unclear',
            bar: 'clear excluded unclear',
          },
          licerasure: {
            event: 'revoked expired suspended ended other unclear',
            kept: 'yes surrendered unclear',
          },
        }[kind],
      )
      const fields = getRule(kind)!.fields
      assert.deepEqual(
        Object.keys(fields),
        vectors.map(([key]) => key),
        line,
      )
      equal(raw.length, vectors.length + 1)
      const inputs = Object.fromEntries(
        vectors.map(([key, label], i) => {
          const f = fields[key],
            v = Number(raw[i])
          if (!label) {
            assert.equal(f.type, 'integer')
            return [key, v]
          }
          const options = label.split(' ')
          assert.ok(f.type === 'choice')
          assert.deepEqual(Object.keys(f.choices), options, line)
          assert.ok(v < options.length, line)
          return [key, options[v]]
        }),
      )
      const code = Number(raw[vectors.length])
      const d = evaluate(kind, inputs)
      byRule[kind] = (byRule[kind] ?? 0) + 1
      const check = (result: Record<string, number>) => assert.deepEqual(d.values, result, line)
      if (code === 2) {
        equal(d.status, 'review')
        check({})
      } else if (kind === 'liccarry') {
        equal(d.status, 'calculated')
        if (code === 3) check({ required: 0 })
        else check({ required: 1, carried: code })
      } else {
        equal(d.status, code === 1 ? 'met' : 'unmet')
        check({
          [{
            licshow: 'presentation',
            licreissue: 'request',
            licfound: 'surrender',
            licaddress: 'notify',
            licquit: 'voluntary',
            licpartial: 'listed',
            licproof: 'proof',
            licagain: 'waiver',
            lictemp: 'provisional',
            licerasure: 'erase',
          }[kind]]: code,
        })
      }
      break
    }
    case 'wagecut':
    case 'workpenalty':
    case 'paydeduct':
    case 'paycycle':
    case 'exitproof':
    case 'dismissproof': {
      const keys = {
        wagecut: {
          cutScope: 'discipline other review',
          avgDaily: '',
          grossPeriod: '',
          largestCut: '',
          allCuts: '',
        },
        workpenalty: { breach: 'labor separate review', damageTerm: 'fine set actual review' },
        paydeduct: {
          deductKind: 'part other review',
          deductBasis: 'law union representative outside none review',
        },
        paycycle: {
          payNature: 'ordinary bonus award review',
          payPattern: 'fixed skip window weekday neither review',
        },
        exitproof: {
          exitField: 'length duties position wages cause other review',
          itemRequest: 'yes no review',
        },
        dismissproof: {
          proofTiming: 'notice after other review',
          proofExit: 'pending dismissed different review',
        },
      }[kind]
      const fields = getRule(kind)!.fields
      assert.deepEqual(Object.keys(fields), Object.keys(keys))
      equal(raw.length, kind === 'wagecut' ? 10 : 3)
      const inputs = Object.fromEntries(
        Object.entries(keys).map(([key, labels], i) => {
          const f = fields[key]
          if (!labels) {
            assert.equal(f.type, 'integer')
            return [key, Number(raw[i])]
          }
          const vs = labels.split(' ')
          assert.ok(f.type === 'choice')
          assert.deepEqual(Object.keys(f.choices), vs)
          assert.ok(Number(raw[i]) < vs.length)
          return [key, vs[Number(raw[i])]]
        }),
      )
      const code = Number(raw[Object.keys(keys).length])
      // These vectors also check deliberately contradictory combinations.
      const d = evaluate(kind, inputs)
      byRule[kind] = (byRule[kind] ?? 0) + 1
      if (!code || (kind !== 'paycycle' && code === 3)) {
        equal(d.status, code === 0 ? 'review' : 'invalid')
        assert.deepEqual(d.values, {}, line)
      } else if (kind === 'wagecut') {
        assert.ok(code === 1 || code === 2)
        equal(d.status, code === 2 ? 'met' : 'unmet')
        const [singleLimit, totalLimit, singleOver, totalOver] = raw.slice(6).map(Number)
        assert.deepEqual(d.values, { singleLimit, totalLimit, singleOver, totalOver }, line)
      } else if (kind === 'paycycle') {
        assert.ok(code >= 3 && code <= 7)
        equal(d.status, code === 3 ? 'calculated' : code === 7 ? 'met' : 'unmet')
        assert.deepEqual(
          d.values,
          code === 3 ? { applies: 0 } : { applies: 1, monthly: Number(code >= 6), fixed: code % 2 },
          line,
        )
      } else {
        assert.ok(code === 1 || code === 2)
        equal(d.status, 'calculated')
        const metric = {
          workpenalty: 'prohibited',
          paydeduct: 'covered',
          exitproof: 'include',
          dismissproof: 'required',
        }[kind]
        assert.deepEqual(d.values, { [metric]: code - 1 }, line)
      }
      break
    }
    case 'assistlimit':
    case 'assistcheck': {
      const reading = kind === 'assistcheck'
      equal(raw.length, reading ? 5 : 3)
      const f = getRule(kind)!.fields.assistKind
      assert.ok(f.type === 'choice')
      const kinds = ['ordinary', 'trailer', 'review']
      assert.deepEqual(Object.keys(f.choices), kinds)
      const d = decide(kind, {
        assistSpeed: x,
        assistKind: kinds[y],
        ...(reading ? { assistPercent: z } : {}),
      })
      const limitCode = reading ? u : z
      equal(d.status, limitCode === 0 ? 'review' : 'calculated')
      if (!limitCode) {
        if (reading) equal(v, 0)
        assert.deepEqual(d.values, {})
      } else {
        const fraction = /^(\d+)(?:\/(\d+))?倍$/.exec(String(d.values.limit))
        assert.ok(fraction, line)
        const a = Number(fraction[1]),
          b = Number(fraction[2] ?? 1)
        assert.ok(b > 0)
        equal(a * 14, (limitCode - 1) * b)
        if (reading) equal(d.values.within, v - 1)
      }
      break
    }
    case 'smallmotor':
    case 'smallage':
    case 'smallwalk':
    case 'pedaluse': {
      const sets = {
        smallmotor: {
          motorLength: '',
          motorWidth: '',
          motorWatts: '',
          motorTop: '',
          motorGear: 'ready change manual absent review',
        },
        smallage: { smallClass: 'small other review', riderAge: '' },
        smallwalk: {
          slowMode: 'limited faster dark review',
          safeBody: 'ready tow remote hard review',
          walkPermit: 'yes no directed review',
        },
        pedaluse: { pedalClass: 'licensed small review', pedalMotion: 'human motor coast push review' },
      }[kind]
      const inputs = Object.entries(sets)
      equal(raw.length, inputs.length + 1)
      const facts = Object.fromEntries(
        inputs.map(([key, labels], i) => {
          const f = getRule(kind)!.fields[key]
          if (!labels) {
            assert.equal(f.type, 'integer')
            return [key, Number(raw[i])]
          }
          const values = labels.split(' ')
          assert.ok(f.type === 'choice')
          assert.deepEqual(Object.keys(f.choices), values)
          return [key, values[Number(raw[i])]]
        }),
      )
      const code = Number(raw.at(-1))
      const d = decide(kind, facts)
      equal(d.status, code === 0 ? 'review' : 'calculated')
      const outputs = {
        smallmotor: { qualifies: code - 1 },
        smallage: { eligible: code - 1 },
        smallwalk: { permitted: code - 1 },
        pedaluse: { driving: 1, licensed: code - 1 },
      }
      assert.deepEqual(d.values, code === 0 ? {} : outputs[kind], line)
      break
    }
    case 'cyclefit': {
      const f = getRule(kind)!.fields.structure
      assert.ok(f.type === 'choice')
      const labels = ['standard', 'body', 'tow', 'review']
      assert.deepEqual(Object.keys(f.choices), labels)
      equal(raw.length, 4)
      const d = decide(kind, { longCm: x, wideCm: y, structure: labels[z] })
      equal(d.status, u === 0 ? 'review' : 'calculated')
      assert.deepEqual(d.values, u === 0 ? {} : { ordinary: u - 1 }, line)
      break
    }
    case 'cyclebrake':
    case 'cyclelamp':
    case 'cyclerear':
    case 'cyclepath':
    case 'cyclecross':
    case 'cycleturn':
    case 'lightphase':
    case 'speedlimit':
    case 'seatbelt':
    case 'drivephone':
    case 'drivealcohol':
    case 'hardbrake':
    case 'sidebyside': {
      const indexes: Record<string, Record<string, string>> = {
        cyclebrake: { braking: 'both front rear none review', performance: 'within far uneven review' },
        cyclelamp: { phase: 'night day review', sight: 'open poor lit tunnel review' },
        cyclerear: { rearUse: 'on off day review', reflector: 'red orange other weak absent review' },
        cyclepath: { way: 'path none lane review', reason: 'normal cross necessary review' },
        cyclecross: { band: 'near junction zebra review', interference: 'pedestrian vehicle clear review' },
        cycleturn: { direction: 'right left review', corner: 'open signal band review' },
        lightphase: {
          traveler: 'car cycle walk crossing review',
          lamp: 'red blinkRed amber near blinkAmber green ahead walkRed walkBlink walkGreen review',
        },
        speedlimit: {
          zone: 'local line divider motor motorway twoWay unknown review',
          posted: 'none k20 k30 k40 k50 k60 k70 k80 k90 k100 k110 k120 review',
        },
        seatbelt: {
          seat: 'driver front rear review',
          beltCase: 'normal backing ill health pregnancy review',
        },
        drivephone: {
          moving: 'car moped cycle stopped review',
          phoneUse: 'call screen emergency carry review',
        },
        drivealcohol: { scene: 'drive cycle lend serve ride morning review' },
        hardbrake: { decel: 'stop slow ordinary review', necessity: 'unavoidable avoidable review' },
        sidebyside: { formation: 'pair many different unknown review', permission: 'yes no review' },
      }
      const facts: Record<string, string> = {}
      const rule = getRule(kind)!
      const fields = Object.entries(indexes[kind])
      equal(raw.length, fields.length + 1)
      fields.forEach(([field, labels], i) => {
        const options = rule.fields[field]
        assert.ok(options.type === 'choice')
        const keys = labels.split(' ')
        assert.deepEqual(Object.keys(options.choices), keys, kind + '.' + field)
        facts[field] = keys[Number(raw[i])]
      })
      const d = decide(kind, facts)
      const code = kind === 'drivealcohol' ? y : z
      equal(d.status, code === 0 ? 'review' : 'calculated')
      if (kind.startsWith('cycle')) {
        const values: Record<string, Record<string, number>> = {
          cyclebrake: { meets: code - 1 },
          cyclelamp: { required: code - 1 },
          cyclerear: { required: Number(code >= 2), banned: Number(code === 3) },
          cyclepath: { required: code - 1 },
          cyclecross: { designated: Number(code === 2 || code === 4), blocked: Number(code >= 3) },
          cycleturn: {
            band: Number(code === 4),
            twoStage: Number(code === 2 || code === 3),
            signalAgain: Number(code === 3),
          },
        }
        assert.deepEqual(d.values, code === 0 ? {} : values[kind], line)
        break
      }
      const expected =
        code === 0
          ? {}
          : kind === 'lightphase'
            ? { blocked: Number(code === 2), pause: Number(code === 3), caution: Number(code === 4) }
            : kind === 'speedlimit'
              ? { kph: code, posted: Number(y > 0) }
              : kind === 'seatbelt'
                ? { required: code - 1, own: Number(x === 0) }
                : kind === 'drivealcohol'
                  ? { banned: 1, paragraph: code }
                  : { banned: code - 1 }
      assert.deepEqual(d.values, expected, line)
      break
    }
    case 'resplace': {
      const moved = String(y).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3')
      const r = decide(kind, { applicability, fiscal: x, moved })
      equal(r.status, 'calculated')
      equal(r.values.cutoff, String(x) + '-01-01')
      equal(r.values.incomeYear, x - 1)
      equal(r.values.current, z)
      break
    }
    case 'resbill':
    case 'respay': {
      const r = decide(kind, { applicability, annual: x })
      equal(r.status, 'calculated')
      equal(r.values.first, y)
      equal(r.values.later, z)
      equal(r.values.periods, kind === 'resbill' ? 4 : 12)
      equal(r.values.total, x)
      break
    }
    case 'respension': {
      const r = decide(kind, { applicability, annual: x, provisional: y })
      equal(r.status, z ? 'calculated' : 'review')
      if (z) {
        equal(r.values.first, u)
        equal(r.values.later, v)
        equal(r.values.periods, 3)
        equal(r.values.total, x - y)
      } else equal(Object.keys(r.values).length, 0)
      break
    }
    case 'resexit': {
      const timing = x <= 4 ? 'winter' : x === 5 ? 'last' : y ? 'requested' : 'absent'
      const r = decide(kind, { applicability, timing, balance: z, payable: u })
      if (timing === 'last' || timing === 'absent') {
        equal(v, 0)
        equal(r.status, 'unmet')
        equal(r.values.covers, 0)
      } else {
        equal(r.status, 'calculated')
        equal(r.values.required, v)
        equal(r.values.lump, v ? z : 0)
      }
      break
    }
    case 'assetlimit':
    case 'splitlimit': {
      const asDate = (n: number) => String(n).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3')
      const d = decide(kind, { divorce: asDate(x), applicability })
      equal(d.status, 'calculated')
      equal(d.values.years, y)
      equal(d.values.first, asDate(z))
      equal(d.values.end, asDate(u))
      break
    }
    case 'legalcare':
    case 'carepriority': {
      const anchor = String(x).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3')
      const support = kind === 'legalcare'
      const d = decide(
        kind,
        support
          ? { divorce: anchor, minors: y, arrangement: z ? 'already' : 'none', care: 'standard' }
          : { arose: anchor, beneficiaries: y, due: z, applicability },
      )
      equal(d.status, u ? 'calculated' : 'unmet')
      equal(d.values.covers, u)
      equal(d.values[support ? 'monthly' : 'secured'], u ? v : undefined)
      if (!support) equal(d.values.cap, u ? 80000 * y : undefined)
      break
    }
    case 'jointcare': {
      const d = decide(kind, { authority: 'both', act: ['daily', 'urgent', 'unable', 'major'][x] })
      equal(d.status, 'calculated')
      equal(d.values.single, y)
      break
    }
    case 'junction': {
      const d = decide(kind, { road: ['priority', 'other', 'wider', 'equal'][x], side: ['left', 'right'][y] })
      equal(d.status, 'calculated')
      equal(d.values.slow, z)
      equal(d.values.protect, u)
      break
    }
    case 'childseat':
      equal(decide(kind, { age: x, ride: y ? 'passenger' : 'standard' }).values.required, z)
      break
    case 'sidewalk':
      equal(
        decide(kind, {
          age: x,
          ground: ['none', 'sign', 'disability', 'necessary'][y],
          bicycle: z ? 'directed' : 'ordinary',
        }).values.allowed,
        u,
      )
      break
    case 'license': {
      const d = decide(kind, { age: x, months: y })
      equal(d.values.examAge, z)
      equal(d.values.issueAge, u)
      break
    }
    case 'helmet': {
      const role = ['driver', 'rider', 'guardian'][x - 1]
      const d = decide(kind, { role })
      equal(d.values.role, role)
      equal(d.values.effort, 1)
      for (const [i, flag] of [y, z, u].entries())
        equal(Number(d.refs.includes('traffic.63_11.' + (i + 1))), flag)
      break
    }
    case 'stoptype':
      equal(
        decide(kind, {
          purpose: x === 0 ? 'wait' : x === 2 ? 'boarding' : y <= 300 ? 'short' : 'long',
          driver: z ? 'away' : 'ready',
        }).values.parked,
        u,
      )
      break
    case 'clearance': {
      const d = decide(kind, { width: x, applicability })
      equal(d.values.shortfallCm, y)
      equal(d.status, y ? 'unmet' : 'met')
      break
    }
    case 'zone': {
      const byLimit: Record<number, [string, string[]][]> = {
        1: [['nopark', ['alarm']]],
        3: [['nopark', ['entrance']]],
        5: [
          ['nostop', ['intersection', 'corner', 'crossing', 'cycle']],
          ['nopark', ['works', 'hydrant', 'tank']],
        ],
        10: [['nostop', ['rail', 'zone', 'bus']]],
      }
      for (const [id, places] of byLimit[y])
        for (const place of places)
          equal(decide(id, { place, distance: x, applicability }).values.prohibited, z)
      break
    }
    case 'minor':
    case 'building': {
      const action = ['purchase', 'benefit', 'allowed', 'business', 'review'][x]
      const decision =
        kind === 'minor'
          ? decide(kind, { action })
          : decide(kind, { months: x, kind: ['standard', 'fixed', 'review'][y] })
      const option = kind === 'minor' ? y : z
      equal(decision.status, option === 0 ? 'review' : 'calculated')
      equal(
        decision.values[kind === 'minor' ? 'consent' : 'indefinite'],
        option === 0 ? undefined : option === 1 ? 1 : 0,
      )
      break
    }
    case 'consumer-delay': {
      const d = decide(kind, { rate: x, applicability })
      equal(d.values.excess, y)
      equal(d.status, y ? 'unmet' : 'met')
      if ([0, 1459, 1460, 1461, 100000].includes(x))
        for (const special of ['flat', 'review'])
          equal(decide(kind, { rate: x, applicability: special }).status, z === 1 ? 'review' : 'calculated')
      break
    }
    case 'cancellation': {
      const d = decide(kind, { fee: x, average: y, applicability })
      equal(d.values.excess, z)
      equal(d.status, z ? 'unmet' : 'met')
      break
    }
    case 'marriage':
      equal(decide(kind, { first: x, second: y }).values.met, z)
      break
    case 'parliament':
      equal(decide('quorum', { seats: x, present: y }).values.met, u)
      equal(decide('repass', { seats: x, present: y, yes: z }).values.met, v)
      break
    case 'represented':
    case 'siblings': {
      const p = kind === 'siblings' ? { full: x, half: y } : { children: x, grandchildren: y }
      const d = decide('inheritance', { ...family, ...p, spouse: z ? 'yes' : 'no' })
      equal(d.status, 'calculated')
      const share = (key: string, n: number, den: number) => {
        const value = d.values[key]
        if (!n) return equal(value, undefined)
        const [a, b = 1] = String(value).split('/').map(Number)
        assert.ok(b > 0, line)
        equal(a * den, n * b)
      }
      if (kind === 'siblings') {
        share('spouse', 3 * z, 4)
        share('full', x ? 2 : 0, u)
        share('half', y ? 1 : 0, u)
      } else {
        share('spouse', z, 2)
        share('children', x ? 1 : 0, u)
        share('grandchildren', 1, v)
      }
      break
    }
    case 'registry':
      equal(decide(kind, { on: day(x), location: 'jp', event: 'birth' }).values.end, day(y))
      equal(decide(kind, { on: day(x), location: 'jp', event: 'death' }).values.end, day(z))
      break
    case 'age': {
      const born = iso(x),
        on = iso(u)
      const election = decide('election', {
        born,
        on,
        post: y === 18 ? 'voter' : y === 25 ? 'lower' : 'upper',
      })
      equal(election.values.reached, iso(z))
      equal(election.values.met, Number(raw[5]))
      if (y === 18) {
        const adult = decide('adult', { born, on })
        equal(adult.values.adult, v)
        equal(adult.values.threshold, iso(z + 1))
      }
      break
    }
    case 'period':
    case 'period-days': {
      for (const start of ['midnight', 'later']) {
        const entry = decide('period', {
          event: iso(x),
          start,
          unit: kind === 'period-days' ? 'days' : 'months',
          amount: y,
          custom: 'none',
        })
        equal(entry.values.end, iso(start === 'midnight' ? z : u))
      }
      break
    }
    case 'dual': {
      const entry = decide(z === 3 ? 'appeal' : 'suit', { made: iso(x), learned: iso(y), applicability })
      equal(entry.values.byAction, iso(u))
      equal(entry.values.byKnowledge, iso(v))
      equal(entry.values.end, iso(Number(raw[5])))
      break
    }
    case 'renewwindow': {
      equal(raw.length, 4)
      const channels = ['local', 'paper', 'my', 'unclear']
      const field = getRule(kind)!.fields.channel
      assert.ok(field.type === 'choice')
      assert.deepEqual(Object.keys(field.choices), channels, line)
      const d = decide(kind, { anniversary: iso(x), channel: channels[y] })
      equal(d.status, u ? 'calculated' : 'review')
      assert.deepEqual(d.values, u ? { first: iso(z), end: iso(u) } : {}, line)
      break
    }
    case 'holiday': {
      const end = iso(x)
      equal(decide(kind, { day: end }).values.kind, ['ordinary', 'national', 'substitute', 'bridge'][y])
      const court = decide('court-day', { end, applicability })
      const civil = decide('period', {
        event: end,
        start: 'midnight',
        unit: 'days',
        amount: 1,
        custom: 'weekend',
      })
      if (z) equal(court.values.adjusted, iso(z))
      else equal(court.status, 'review')
      if (u) equal(civil.values.adjusted, iso(u))
      else equal(civil.status, 'review')
      break
    }
    case 'wage': {
      const [prefecture, rates] = regions[x]
      const effective = iso(z)
      const floor = rates.find((r) => r.from === effective)!.rate
      const hourly = floor + (y % 3) - 1
      const decision = decide(kind, { prefecture, day: iso(y), hourly, applicability })
      equal(decision.values.effective, effective)
      equal(decision.values.floor, floor)
      equal(decision.values.deficit, Math.max(0, floor - hourly))
      equal(decision.status, hourly >= floor ? 'met' : 'unmet')
      break
    }
    case 'wage-conversion':
      equal(
        decide(kind, {
          daily: x,
          monthly: y,
          excluded: 0,
          annualDays: z,
          minutes: u,
          requiredRate: v,
          applicability,
        }).status,
        raw[5] === '1' ? 'met' : 'unmet',
      )
      break
    case 'wage-commission':
      equal(
        decide(kind, { fixed: x, variable: y, scheduled: z, actual: u, requiredRate: v, applicability })
          .status,
        raw[5] === '1' ? 'met' : 'unmet',
      )
      break
    case 'break':
      equal(decide('break', { work: x, rest: 0, applicability }).values.required, y)
      break
    case 'notice':
      equal(decide('notice', { notice: x, applicability }).values.days, y)
      break
    case 'attendance':
      equal(
        decide('leave', {
          total: x,
          attended: y,
          months: 18,
          minutes: 2400,
          period: 'weekly',
          days: 5,
          applicability,
        }).values.grant,
        z ? 11 : 0,
      )
      break
    case 'band':
      equal(leaveBand(y, 'annual', x), z)
      break
    case 'designation':
      equal(decide(kind, { grant: x, credited: y, applicability }).values.remaining, z)
      break
    case 'conversion':
      equal(decide(kind, { months: x, contracts: y, applicability }).values.eligible, z)
      break
    case 'postpartum':
      equal(
        decide(kind, { day: x, request: y ? 'yes' : 'no', doctor: z ? 'yes' : 'no' }).values.restricted,
        u,
      )
      break
    case 'interest':
      equal(decide('interest', { principal: x, rate: y, kind: 'single', balance: 0 }).values.cap, y)
      equal(decide('damages', { principal: x, rate: z, kind: 'private' }).values.cap, z)
      equal(decide('damages', { principal: x, rate: u, kind: 'business' }).values.cap, u)
      equal(interestCap(x), y)
      equal(defaultCap(x, false), z)
      equal(defaultCap(x, true), u)
      break
    case 'votes':
      equal(third(x), y)
      equal(twoThirds(x), z)
      equal(majority(x), u)
      break
    case 'stock':
      equal(decide(kind, { total: x, attending: x, votes: y, kind: 'special', applicability }).values.met, z)
      break
    case 'amendment':
      equal(decide(kind, { lower: x, lowerYes: y, upper: 248, upperYes: 166 }).values.met, z)
      break
    case 'allowance':
      equal(
        decide(kind, { others: x, adopted: 0, natural: x ? 'yes' : 'no', applicability }).values.amount,
        y,
      )
      break
    case 'land':
      equal(
        decide(kind, { stage: x === 30 ? 'first' : x === 20 ? 'renew' : 'later', years: y, applicability })
          .values.years,
        z,
      )
      break
    case 'round':
      equal(thousand(x), y)
      break
    case 'tax': {
      assert.equal(raw.length, 7)
      const amounts = decide('income', { taxable: x * 1000, applicability }).values
      equal(amounts.tax, y)
      equal(amounts.surtax, Number(raw[5]))
      equal(amounts.national, Number(raw[6]))
      equal(decide('gift', { general: x * 1000 + 1100000, preferred: 0, applicability }).values.tax, z)
      equal(decide('gift', { general: 0, preferred: x * 1000 + 1100000, applicability }).values.tax, u)
      equal(estate(x), v)
      break
    }
    case 'estate':
      equal(estate(x), y)
      break
    case 'window':
      if (y === 8) equal(decide('mail-return', { received: day(x), terms: 'none' }).values.end, day(z))
      equal(
        decide('cooling', { method: y === 8 ? 'door' : 'work', start: day(x), sent: day(z), applicability })
          .values.end,
        day(z),
      )
      break
    default:
      throw new Error('unexpected Lean vector ' + line)
  }
  return kind
}
const home = mkdtempSync(join(tmpdir(), 'jp-law-lean-'))
function lean(...args: string[]) {
  return execFileSync('lean', ['-DwarningAsError=true', ...args], {
    env: { ...process.env, LEAN_PATH: home },
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'inherit'],
  })
}
try {
  const versionText = lean('--version')
  assert.ok(versionText.includes('version ' + version + ','), versionText)
  lean('-R', 'proofs', '-o', join(home, 'JapanLaw.olean'), theoremFile)
  lean('-R', 'proofs', '-o', join(home, 'Salary.olean'), salaryProof)
  lean('-R', 'proofs', '-o', join(home, 'Family.olean'), familyProof)
  const audited = [
    ...names.map((n) => 'JapanLaw.' + n),
    ...salaryNames.map((n) => 'Salary.' + n),
    ...familyNames.map((n) => 'Family.' + n),
  ]
  const audit = join(home, 'Audit.lean')
  writeFileSync(
    audit,
    'import Salary\nimport Family\n' + audited.map((name) => '#print axioms ' + name).join('\n') + '\n',
  )
  const output = lean(audit)
  const lines = output.trim().split('\n')
  assert.equal(lines.length, audited.length, output)
  for (const [i, line] of lines.entries()) {
    assert.ok(line.startsWith("'" + audited[i] + "' "), line)
    if (line.endsWith('does not depend on any axioms')) continue
    const axioms = line.match(/depends on axioms: \[(.*)\]/)?.[1].split(', ')
    assert.ok(axioms && axioms.every((x) => ['propext', 'Classical.choice', 'Quot.sound'].includes(x)), line)
  }
  console.log(output)
  checkSalaryProof(lean('--run', 'proofs/Salary.lean'))
  const family = join(home, 'FamilyCompare.lean')
  writeFileSync(family, 'import Family\ndef main : IO Unit := Family.samples\n')
  checkFamilyProof(lean('--run', family))
  const path = join(home, 'effective-days.txt')
  const firstDay = ordinal(wages.firstDay)
  const lastDay = ordinal(wages.lastDay)
  const rateLines = regions.map(([, entries], index) =>
    [index, firstDay, lastDay, ...entries.map((e) => ordinal(e.from)).reverse()].join(' '),
  )
  writeFileSync(path, rateLines.join('\n') + '\n')
  const calendarPath = join(home, 'national-days.txt')
  const national = Object.entries(holidays.days)
    .filter(([, name]) => name !== '休日')
    .map(([day]) => ordinal(day))
  assert.equal(national.length, 96)
  writeFileSync(calendarPath, national.join('\n') + '\n')
  // Comparison output now exceeds 64 MiB. Keep the byte-for-byte witness
  // digest, but avoid a bounded child-process pipe and a multi-million-line array.
  const outFile = join(home, 'witness.csv')
  const outFd = openSync(outFile, 'wx')
  try {
    execFileSync('lean', ['-DwarningAsError=true', '--run', 'proofs/Compare.lean', path, calendarPath], {
      env: { ...process.env, LEAN_PATH: home },
      stdio: ['ignore', outFd, 'inherit'],
    })
  } finally {
    closeSync(outFd)
  }
  const counts: Record<string, number> = {}
  const digest = createHash('sha256')
  const witness = createReadStream(outFile)
  witness.on('data', (chunk) => digest.update(chunk))
  let rows = 0
  for await (const line of createInterface({ input: witness, crlfDelay: Infinity })) {
    rows++
    const key = compare(line)
    counts[key] = (counts[key] ?? 0) + 1
  }
  assert.deepEqual(Object.keys(byRule).sort(), ruleNames, 'Missing TypeScript differential check')
  for (const s of ['renounce', 'landname', 'landdivide', 'residents']) assert.equal(counts[s], 2191)
  for (const s of ['lastreturn', 'estatefile']) assert.equal(counts[s], 2556)
  assert.equal(counts.legitime, 2191 * 5)
  assert.equal(counts.landheir, 2191 * 3)
  assert.equal(counts.moveout, 2191 * 3)
  assert.equal(counts.schoolstart, 1461)
  assert.equal(counts.nurseage, 1461)
  assert.equal(counts.parentplus, 7305)
  assert.equal(counts.parentend, 4383)
  assert.equal(counts.parentnotice, 4383)
  assert.equal(counts.nursecause, 9)
  assert.equal(counts.parententry, 6)
  assert.equal(counts.parentparts, 100)
  assert.equal(counts.shortshift, 1440)
  assert.equal(counts.flexwork, 6)
  assert.equal(counts.flexdays, 367)
  assert.equal(counts.familySpan, 120)
  assert.equal(counts.familyhours, 9002)
  assert.equal(counts.parentpublish, 1001)
  assert.equal(counts.careoptions, 605)
  assert.equal(counts.careinfo, 17532)
  for (const id of ['leavefile', 'carefile']) assert.equal(counts[id], 2191)
  for (const id of ['leavepremium', 'motherpremium']) assert.equal(counts[id], 14610)
  assert.equal(counts.leavebonus, 29220)
  assert.equal(counts.carepension, 1461 * 9)
  assert.equal(counts.benefitend, 1461 * 3)
  assert.equal(counts.leavepay, 9 * 30 * 4 * 9)
  assert.equal(counts.carepay, 9 * 30 * 4)
  assert.equal(counts.birthpay, 9 * 28 * 4)
  assert.equal(counts.shortpay, 3 * Math.ceil(500001 / 109))
  assert.equal(counts.supportpay, 9 * 61 * 2)
  assert.equal(counts.giftfile, 6)
  assert.equal(counts.estateprice, 103 * 5)
  assert.equal(counts.deathBenefit, 103 * 10 - 2)
  assert.equal(counts.credits, 126)
  assert.equal(counts.spousecap, 25981)
  assert.equal(counts.surcharge, 7)
  assert.equal(counts.funeral, 7)
  assert.equal(counts.ritualasset, 3)
  assert.equal(counts.giftperiod, 365 * 12)
  assert.equal(counts.giftadd, 35)
  assert.equal(counts.standardpay, 49 * 3)
  assert.equal(counts.sick, 26641)
  assert.equal(counts.absence, 365)
  assert.equal(counts.maternity, 802)
  assert.equal(counts.baby, 10)
  assert.equal(counts.benefitlimit, 1827)
  assert.equal(counts.retired, 365)
  assert.equal(counts.medicalAge, 131)
  assert.equal(counts.seniorrate, 3)
  assert.equal(counts.childamount, 31 ** 3)
  assert.equal(counts.copay, 1827 * 4)
  assert.equal(counts.childage, 1827)
  assert.equal(counts.childmonth, 303)
  assert.equal(counts.childrequest, 9223 * 5)
  assert.equal(counts.regulations, 365)
  assert.equal(counts.protection, 366)
  assert.equal(counts.finalpay, 366)
  assert.equal(counts.retirement, 125)
  assert.equal(counts.feeding, 241)
  assert.equal(counts.dayoff, 37)
  assert.equal(counts.overtime, (45 + 42 + 360 + 320) * 60 + 61 * 4)
  assert.equal(counts.workload, 6000 + 4800 * 20 + 61 * 6)
  assert.equal(counts.premium, 8)
  assert.equal(counts.suspension, 20000 * 3)
  assert.equal(counts.familydays, 6 + 99 * 11)
  assert.equal(counts.leaveperiod, (120 * 6 - 15) * 2)
  assert.equal(counts.thresholds, 126)
  assert.equal(counts.license, 126 * 12)
  assert.equal(counts.sidewalk, 126 * 4 * 2)
  assert.equal(counts.helmet, 3)
  assert.equal(counts.walkedge, 5)
  assert.equal(counts.footcross, 4 * 3 * 3)
  assert.equal(counts.bikestrip, 3 * 2)
  assert.equal(counts.bikefoot, 5)
  assert.equal(counts.bikepass, 3)
  assert.equal(counts.crossyield, 4)
  assert.equal(counts.crossblind, 2)
  assert.equal(counts.crosspass, 100001 * 4)
  assert.equal(counts.unmarked, 3)
  assert.equal(counts.stopline, 4)
  assert.equal(counts.slowzone, 8)
  assert.equal(counts.railstop, 3 * 3)
  assert.equal(counts.emergency, 2 * 3)
  assert.equal(counts.horn, 5)
  assert.equal(counts.jamblock, 6)
  assert.equal(counts.schoolbus, 3)
  assert.equal(counts.junction, 4 * 2)
  assert.equal(counts.lightphase, 55)
  assert.equal(counts.speedlimit, 104)
  assert.equal(counts.seatbelt, 24)
  assert.equal(counts.drivephone, 25)
  assert.equal(counts.drivealcohol, 7)
  assert.equal(counts.hardbrake, 12)
  assert.equal(counts.sidebyside, 15)
  assert.equal(counts.visitweeks, 4 * 46)
  assert.equal(counts.pregend, 16)
  assert.equal(counts.sexbias, 24)
  assert.equal(counts.powercheck, 27)
  assert.equal(counts.customercheck, 27)
  assert.equal(counts.reportharm, 72)
  assert.equal(counts.equalpart, 45)
  assert.equal(counts.explainpart, 20)
  assert.equal(counts.unionharm, 20)
  assert.equal(counts.bargain, 12)
  assert.equal(counts.strikevote, 5 * (5050 + 2 * 100 + 2 * 6))
  assert.equal(counts.payfile, 18432)
  assert.equal(counts.pensionfile, 324)
  assert.equal(counts.townfile, 24)
  assert.equal(counts.yearadjust, 126)
  assert.equal(counts.onestop, 140)
  assert.equal(counts.sideprofit, 320)
  assert.equal(counts.fileday, 20)
  assert.equal(counts.acccover, 12)
  assert.equal(counts.commuteway, 24)
  assert.equal(counts.accmed, 12)
  assert.equal(counts.accdays, 3 * 3 * 365 * 2 * 10)
  assert.equal(counts.accpay, 4 * 11201)
  assert.equal(counts.accbase, 3 * 5 * 2 * 401)
  assert.equal(counts.acccharge, 5 * 3 * 305)
  assert.equal(counts.accclaim, 10)
  assert.equal(counts.accassist, 5)
  assert.equal(counts.injuryreport, 3 * 366 * 12)
  assert.equal(counts.svcqual, 8 * 4 * 3 * 205)
  assert.equal(counts.svcquit, 24)
  assert.equal(counts.svcfee, 8 * 3 * 2 * 12 * 8 * 9)
  assert.equal(counts.svcgoods, 60)
  assert.equal(counts.visitkind, 48)
  assert.equal(counts.cashsale, 3 * 4 * 6000)
  assert.equal(counts.coolnotice, 30)
  assert.equal(counts.coolcost, 30)
  assert.equal(counts.unordered, 60)
  assert.equal(counts.crashcase, 45)
  assert.equal(counts.crashaid, 45)
  assert.equal(counts.crashreport, 12)
  assert.equal(counts.crashwait, 16)
  assert.equal(counts.crashresume, 90)
  assert.equal(counts.crashride, 16)
  assert.equal(counts.crashcert, 60)
  assert.equal(counts.crashyears, 15)
  assert.equal(counts.crashnet, 36)
  assert.equal(counts.renewterm, 48)
  assert.equal(counts.renewsenior, 12)
  assert.equal(counts.renewmind, 12)
  assert.equal(counts.renewskill, 36)
  assert.equal(counts.renewaway, 180)
  assert.equal(counts.renewearly, 21)
  assert.equal(counts.renewpair, 12)
  assert.equal(counts.renewexpire, 20)
  assert.equal(counts.avgspan, 7672)
  assert.equal(counts.wageitem, 12)
  assert.equal(counts.avgwage, 51612)
  assert.equal(counts.offamount, 4000)
  assert.equal(counts.fireamount, 16000)
  assert.equal(counts.advancepay, 384)
  assert.equal(counts.fundcase, 80)
  assert.equal(counts.fundsize, 1200)
  assert.equal(counts.fundend, 4324)
  assert.equal(counts.funditem, 4324)
  assert.equal(counts.fundwhen, 3288)
  assert.equal(counts.fundsum, 2358)
  assert.equal(counts.paylate, 9720)
  assert.equal(counts.fundtax, 15000)
  assert.equal(counts.resmatch, 600)
  assert.equal(counts.resstart, 10000)
  assert.equal(counts.resprior, 10000)
  assert.equal(counts.resqual, 23580)
  assert.equal(counts.resmove, 3)
  assert.equal(counts.resadjust, 29565)
  assert.equal(counts.careturn, 10957)
  assert.equal(counts.nhistart, 2922)
  assert.equal(counts.nhiexit, 2922)
  assert.equal(counts.volend, 8766)
  assert.equal(counts.childmore, 28119)
  assert.equal(counts.childrank, 29216)
  assert.equal(counts.childdrop, 4017)
  assert.equal(counts.ticketperson, 126 * 10 * 5 * 4 * 3)
  assert.equal(counts.ticketnotice, 15)
  assert.equal(counts.ticketsend, 16)
  assert.equal(counts.ticketcredit, 6)
  for (const id of [
    'walkrate',
    'passrate',
    'cutrate',
    'busrate',
    'tramrate',
    'giverate',
    'lanerate',
    'saferate',
    'sectionrate',
    'bandrate',
    'arrowrate',
    'priorityrate',
    'towrate',
  ])
    assert.equal(counts[id], 13)
  for (const id of ['sigrate', 'gaprate', 'winkrate']) assert.equal(counts[id], 27)
  for (const id of ['stoprate']) assert.equal(counts[id], 34)
  assert.equal(counts.phonefine, 7 * 6 * 8)
  assert.equal(counts.licfine, 7 * 6 * 7)
  assert.equal(counts.termnotice, 3 * 5 * 4 * 4 + 3661)
  assert.equal(counts.termletter, 3 * 5 * 4 * 2 * 2)
  assert.equal(counts.termlong, 3 * 5 * 4)
  assert.equal(counts.termcap, 2 * 5)
  assert.equal(counts.termrenew, 4 * 5 * 3)
  assert.equal(counts.carlamp, 5 * 3 * 5 * 4 + 2 * 2 * 5 * 999)
  assert.equal(counts.parklamp, 3 * 4 * 4 * 1001)
  assert.equal(counts.lowbeam, 5 * 5 * 2 + 2 * 3 * 11999)
  assert.equal(counts.mudsplash, 4 * 4)
  assert.equal(counts.buslane, 4 * 5 * 4 * 4)
  assert.equal(counts.arrowlane, 3 * 5 * 3 * 4 * 4)
  assert.equal(counts.towlane, (3 * 6 * 5 + 3000 * 3) * 6)
  assert.equal(counts.pointcarry, 37 * 37 * 5 * 6)
  assert.equal(counts.pointnotice, 200)
  assert.equal(counts.pointdoc, 6)
  assert.equal(counts.speedfine, 2 * 6 * 500 + 300 * 501)
  assert.equal(counts.followgap, 3)
  assert.equal(counts.highgap, 298 + 2 * 7)
  assert.equal(counts.tramstop, 2 + 2 + 2 + 10001)
  assert.equal(counts.busstart, 12)
  assert.equal(counts.passcut, 3 * 9 + 1)
  assert.equal(counts.passgain, 7)
  assert.equal(counts.yieldpass, 11)
  assert.equal(counts.passkind, 4)
  assert.equal(counts.passzone, 3 * 100001 + 3 * 3001 + 16 + 3 + 4 + 1)
  assert.equal(counts.passcentre, 10000 + 599 * 4 + 2)
  assert.equal(counts.passside, 6)
  assert.equal(counts.passdouble, 6)
  assert.equal(counts.passkeep, 14)
  assert.equal(counts.sigturn, 6)
  assert.equal(counts.siglane, 4)
  assert.equal(counts.siground, 4)
  assert.equal(counts.siglamp, 7)
  assert.equal(counts.sigscale, 120)
  assert.equal(counts.lanechange, 18)
  assert.equal(counts.turnpath, 14)
  assert.equal(counts.laneassist, 17)
  assert.equal(counts.penrelief, 4 * 5 * 4 + 4 + 4)
  assert.equal(counts.penwindow, (6 * 365 + 2) * 2)
  assert.equal(counts.penyear, (306 + 365 + 365 + 181) * 2)
  assert.equal(counts.penlimit, 365)
  assert.equal(counts.nhiloss, 4 * 13 * 90 * 4)
  assert.equal(counts.nhispan, 5 * 365 + 2)
  assert.equal(counts.nhiincome, 2 * 10 * 201)
  assert.equal(counts.taitofee, (31 ** 2 + 23 ** 2) * 4 * 6)
  assert.equal(counts.taitopay, 100 * 100 * 4)
  assert.equal(counts.nhimonths, 5 * 4 * 12 * 12)
  assert.equal(counts.nhibill, 4 * 3 * 3)
  assert.equal(counts.nhibalance, 43 ** 3)
  assert.equal(counts.swapstay, 3 * 40001 + (7 * 4 - 3) * 3)
  assert.equal(counts.swapcheck, 38 * 5)
  assert.equal(counts.swapmarks, 51 * 101 + 51 + 101)
  assert.equal(counts.visitdocs, 7 * 10 + 4)
  assert.equal(counts.visitperiod, 11688 * 8 + 6)
  assert.equal(counts.visituse, 5 * 3 * 3 * 4)
  assert.equal(counts.idpissue, 7 * 4 * 2 * 2)
  assert.equal(counts.idpreturn, 4 * 2 * 2)
  assert.equal(counts.idpphoto, 7 * 7 * 3 * 3 * 3)
  assert.equal(counts.jobdaily, 8 * 18221 + 8 * 13 + 4 * 5 * 5 * 9)
  assert.equal(counts.rejob, 2260 * 4 * 7 + 3)
  assert.equal(counts.weekextra, 10 * 10 * 9 * 6)
  assert.equal(counts.paymonth, 6 * 5 * (10 * 7 + 5))
  assert.equal(counts.medcost, 16 * 12)
  assert.equal(counts.mednet, 8 * 9 * 6)
  assert.equal(counts.mednotice, 8 * 9 * 6 + 1)
  assert.equal(counts.medotc, 4 * 2 * 11)
  assert.equal(counts.medfile, 5)
  assert.equal(counts.meditem, 5 * 3)
  assert.equal(counts.medvisit, 4 * 4 * 3)
  assert.equal(counts.wardencard, 126 * 4 * 3 * 3)
  assert.equal(counts.wardencareer, 303)
  assert.equal(counts.wardendoc, 16)
  assert.equal(counts.wardenwork, 324)
  assert.equal(counts.wardencorp, 729)
  assert.equal(counts.wardencourse, 9)
  assert.equal(counts.ticketdays, 2922 * 32 + 3)
  assert.equal(counts.ticketslip, 30)
  assert.equal(counts.ticketpay, 12)
  assert.equal(counts.ticketcase, 60)
  assert.equal(counts.parkamount, 15)
  assert.equal(counts.parkday, 2922)
  assert.equal(counts.parkuse, 180)
  assert.equal(counts.parkcredit, 16)
  assert.equal(counts.garagefit, 160)
  assert.equal(counts.garageproof, 10)
  assert.equal(counts.garagekei, 5)
  assert.equal(counts.garagearea, 6)
  assert.equal(counts.roadtime, 7205)
  assert.equal(counts.loadlength, 4356)
  assert.equal(counts.loadwidth, 4356)
  assert.equal(counts.loadheight, 375)
  assert.equal(counts.loadmass, 210)
  assert.equal(counts.examtime, 3)
  assert.equal(counts.examentry, 5)
  assert.equal(counts.exampart, 44958)
  assert.equal(counts.examreport, 502)
  assert.equal(counts.examrecord, 3)
  assert.equal(counts.restspace, 3)
  assert.equal(counts.liespace, 1780)
  assert.equal(counts.napspace, 8)
  assert.equal(counts.standseat, 6)
  assert.equal(counts.jobenter, 2191)
  assert.equal(counts.jobexit, 4382)
  assert.equal(counts.jobshift, 2192)
  assert.equal(counts.jobletter, 136)
  assert.equal(counts.hirein, 2191)
  assert.equal(counts.hireout, 4382)
  assert.equal(counts.copyrequest, 40)
  assert.equal(counts.copyentry, 24)
  assert.equal(counts.copywide, 13)
  assert.equal(counts.familywide, 43)
  assert.equal(counts.lessonready, 576)
  assert.equal(counts.lessontime, 6)
  assert.equal(counts.lessonafter, 15)
  assert.equal(counts.lessonskip, 45)
  assert.equal(counts.lessonfee, 360)
  assert.equal(counts.liccarry, 28)
  assert.equal(counts.licshow, 60)
  assert.equal(counts.licreissue, 40)
  assert.equal(counts.licfound, 6)
  assert.equal(counts.licaddress, 64)
  assert.equal(counts.licquit, 25)
  assert.equal(counts.licpartial, 182)
  assert.equal(counts.licproof, 135)
  assert.equal(counts.licagain, 225)
  assert.equal(counts.lictemp, 72)
  assert.equal(counts.licerasure, 18)
  assert.equal(counts.wagecut, 3 * 8 * 9 * 10 * 13)
  assert.equal(counts.workpenalty, 3 * 4)
  assert.equal(counts.paydeduct, 3 * 6)
  assert.equal(counts.paycycle, 4 * 6)
  assert.equal(counts.exitproof, 7 * 3)
  assert.equal(counts.dismissproof, 4 * 4)
  assert.equal(counts.assistlimit, 200 * 3)
  assert.equal(counts.assistcheck, 25 * 3 * 302)
  assert.equal(counts.smallmotor, 6 ** 4 * 5)
  assert.equal(counts.smallage, 3 * 131)
  assert.equal(counts.smallwalk, 4 * 5 * 4)
  assert.equal(counts.pedaluse, 3 * 5)
  assert.equal(counts.cyclefit, 200 * 70 * 4)
  assert.equal(counts.cyclebrake, 5 * 4)
  assert.equal(counts.cyclelamp, 3 * 5)
  assert.equal(counts.cyclerear, 4 * 6)
  assert.equal(counts.cyclepath, 4 * 4)
  assert.equal(counts.cyclecross, 4 * 4)
  assert.equal(counts.cycleturn, 3 * 4)
  assert.equal(counts.resplace, 199 * 5)
  assert.equal(counts.resbill, 10000 - 39)
  assert.equal(counts.respay, 10000 - 11)
  assert.equal(counts.respension, 10000 * 5)
  assert.equal(counts.resexit, 12 * 2 * 100 * 5)
  assert.equal(counts.legalcare, 600)
  assert.equal(counts.carepriority, 1500)
  assert.equal(counts.splitlimit, 6836)
  assert.equal(counts.assetlimit, 6836)
  assert.equal(counts.jointcare, 4)
  assert.equal(counts.childseat, 126 * 2)
  assert.equal(counts.stoptype, 3 * 2 * 5)
  assert.equal(counts.zone, 1201 * 4)
  assert.equal(counts.clearance, 1201)
  assert.equal(counts.renewwindow, (2191 + 62) * 4)
  assert.equal(counts.holiday, 2191)
  assert.equal(counts.period, 2191 * 6)
  assert.equal(counts.dual, 2191 * 6 * 2)
  assert.equal(counts.age, 1461 * 3 * 3)
  assert.equal(counts.wage, (lastDay - firstDay + 1) * regions.length)
  const sha = (s: string) => createHash('sha256').update(s).digest('hex')
  const report = {
    version,
    theorems: names.length,
    rows,
    counts,
    byRule: Object.fromEntries(ruleNames.map((id) => [id, byRule[id]])),
    proofHash: sha(body),
    witnessHash: digest.digest('hex'),
  }
  const rendered = JSON.stringify(report, null, 2) + '\n'
  if (process.argv.includes('--update')) writeFileSync('proofs/results.json', rendered)
  else
    assert.equal(
      read('proofs/results.json'),
      rendered,
      'Proof report differs. Review definitions and the changed witnesses.',
    )
  console.log(rendered)
} finally {
  rmSync(home, { recursive: true, force: true })
}
