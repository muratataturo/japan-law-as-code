import type { Suite } from './scenarios.ts'
const applicability = 'standard'
const large = 1_000_000_000_000
// No production constants. Rebuild the thresholds as whole units and compare to independent tables.
const benefit = (rule: string): Suite => ({
  rule,
  method: '法定相続人0〜102人、受取人区分別。非課税枠の前後1円、半額・上限額と人数不一致を確認。',
  generate(p) {
    for (let count = 0; count <= 102; count++) {
      const cap = count * 500 * 10000
      for (const received of new Set([0, 1, cap - 1, cap, cap + 1, cap / 2, large, large + 1]))
        for (const recipients of ['heirs', 'other']) {
          const f = { count, received, recipients, applicability }
          if (received < 0 || received > large || (!count && recipients === 'heirs' && received > 0)) {
            p(f, 'invalid')
            continue
          }
          const limit = recipients === 'other' ? 0 : cap
          const included = received > limit ? received - limit : 0
          p(f, 'calculated', { limit, included, exempt: received - included })
        }
    }
    p({ applicability: 'review' }, 'review')
  },
})
const ageCredit = (rule: string, limit: number, tariffs: Record<string, number>): Suite => ({
  rule,
  method: '0〜125歳の全年齢について月単位で誕生月までを数える。年の途中の取得と一般・特別の年額を比較。',
  generate(p) {
    for (const [kind, annual] of Object.entries(tariffs))
      for (let age = 0; age <= 125; age++) {
        const years = Math.ceil(Math.max(0, 12 * limit - (12 * age + 11)) / 12)
        p({ age, applicability, ...(kind ? { kind } : {}) }, 'calculated', {
          years,
          annual,
          credit: years * annual,
        })
      }
    p({ applicability: 'review' }, 'review')
  },
})
const iso = (d: Date) => d.toISOString().slice(0, 10)
const prior = (d: Date, years: number) =>
  new Date(Date.UTC(d.getUTCFullYear() - years, d.getUTCMonth(), d.getUTCDate()))
export const inheritanceTaxSuites: Suite[] = [
  {
    rule: 'estateprice',
    method: '人数別の控除額を600万円ずつ積み上げ、千円の前後と控除額を下回る場合および端数を確認。',
    generate(p) {
      let amount = 30_000_000
      for (let count = 0; count <= 102; count++, amount += 6_000_000) {
        for (const net of [0, amount - 1000, amount - 1, amount, amount + 1, amount + 1000, large]) {
          const f = { net, count, applicability }
          if (!Number.isInteger(net / 1000)) p(f, 'invalid')
          else p(f, 'calculated', { amount, taxable: net > amount ? net - amount : 0 })
        }
      }
      p({ applicability: 'review' }, 'review')
    },
  },
  benefit('lifeallowance'),
  benefit('deathpay'),
  ageCredit('minorcredit', 18, { '': 100000 }),
  ageCredit('disabilitycredit', 85, { general: 100000, special: 200000 }),
  {
    rule: 'spousecap',
    method: '法定相続分4区分。千円単位の整数で配偶者の割合を乗算し、定額との逆転点と上限の直前・直後を確認。',
    generate(p) {
      const groups = { child: [1, 2], parent: [2, 3], sibling: [3, 4], alone: [1, 1] }
      for (const [family, [x, y]] of Object.entries(groups)) {
        const from = Math.floor((160_000 * y) / x)
        for (const k of [
          ...Array.from({ length: 2001 }, (_, i) => i * 3333),
          from - 1,
          from,
          from + 1,
          1_000_000_000,
        ]) {
          const net = k * 1000
          const statutory = Number((BigInt(k) * BigInt(x)) / BigInt(y))
          const ceiling = (statutory < 160000 ? 160000 : statutory) * 1000
          for (const acquired of new Set([
            0,
            net,
            ceiling - 1000,
            ceiling,
            ceiling + 1000,
            net + 1,
            net + 1000,
          ])) {
            const f = { net, family, acquired, applicability }
            if (net < acquired) p(f, 'invalid')
            else p(f, 'calculated', { ceiling, within: acquired > ceiling ? 0 : 1 })
          }
        }
      }
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'surcharge',
    method: '配偶者、直系、代襲あり、孫養子、孫、兄弟姉妹、その他の判定表を全件照合。',
    generate(p) {
      for (const [relation, rate] of Object.entries({
        spouse: 0,
        direct: 0,
        represent: 0,
        adopted: 20,
        grandchild: 20,
        sibling: 20,
        other: 20,
      }))
        p({ relation, applicability }, 'calculated', { rate })
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'funeral',
    method: '国税庁No.4129の費目区分。控除4区分と除外3区分を照合。',
    generate(p) {
      for (const [expense, deductible] of Object.entries({
        burial: 1,
        transport: 1,
        wake: 1,
        religious: 1,
        return: 0,
        grave: 0,
        memorial: 0,
      }))
        p({ expense, applicability }, 'calculated', { deductible })
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'ritualasset',
    method: '日常の礼拝、投資、販売の用途別と用途不明を確認。',
    generate(p) {
      for (const [use, exempt] of Object.entries({ worship: 1, investment: 0, stock: 0 }))
        p({ use, applicability }, 'calculated', { exempt })
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'giftperiod',
    method: '2024〜2035年の全日。UTC暦で3年前、7年前、改正時の固定日を比較。対応日がない日は保留。',
    generate(p) {
      for (
        let date = new Date('2024-01-01');
        date < new Date('2036-01-01');
        date.setUTCDate(date.getUTCDate() + 1)
      ) {
        const opened = iso(date)
        const recent = prior(date, 3)
        const f = { opened, applicability }
        if (recent.getUTCDate() !== date.getUTCDate()) {
          p(f, 'review')
          continue
        }
        const recentStart = iso(recent)
        const first =
          opened < '2027-01-01'
            ? recentStart
            : iso(new Date(Math.max(+new Date('2024-01-01'), +prior(date, 7))))
        p(f, 'calculated', { first, recentStart, end: opened })
      }
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'giftadd',
    method: '延長前後の相続開始日と100万円の前後各100円を確認。相続開始前3年以内の額からは控除しない。',
    generate(p) {
      for (const opened of [
        '2024-01-01',
        '2026-12-31',
        '2027-01-01',
        '2027-01-02',
        '2030-12-31',
        '2031-01-01',
        '2035-12-31',
      ])
        for (const recent of [0, 1, 500000, 1000000, 1100000, large])
          for (const earlier of [0, 1, ...Array.from({ length: 201 }, (_, i) => 999900 + i), large]) {
            const f = { opened, recent, earlier, applicability }
            if (opened < '2027-01-02' && earlier) {
              p(f, 'invalid')
              continue
            }
            const extra = earlier <= 1000000 ? 0 : earlier - 1000000
            p(f, 'calculated', { added: recent + extra, deduction: earlier - extra })
          }
      p({ applicability: 'review' }, 'review')
    },
  },
]
