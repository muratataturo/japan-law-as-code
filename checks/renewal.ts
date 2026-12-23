import type { Facts } from '../src/engine.ts'
import type { Suite, Probe } from './scenarios.ts'
import cabinet from '../data/cabinet-holidays.json' with { type: 'json' }

const binary = (p: Probe, f: Facts, k: string, b: boolean) => p(f, b ? 'met' : 'unmet', { [k]: Number(b) })
const ages = ['young', 'senior', 'elder', 'unclear']
const iso = (d: Date) => d.toISOString().slice(0, 10)
const dates = (a: string) => new Date(a + 'T00:00:00Z')
const through = Object.keys(cabinet.days).map((s) => s.slice(0, 4))
// Use independent date arithmetic and the Cabinet Office's published list,
// including substitute and citizens' holidays. Test every day of the years in
// the fixture and both edges of the calendar. No change to the as-of date.
function monthAround(anniversary: string) {
  const [year, month, day] = anniversary.split('-').map(Number)
  const before = new Date(Date.UTC(year, month - 1, 0)),
    after = new Date(Date.UTC(year, month + 1, 0))
  if (before.getUTCDate() < day || after.getUTCDate() < day) return
  const dd = anniversary.slice(-2)
  const first = iso(before).slice(0, -2) + dd
  const last = dates(iso(after).slice(0, -2) + dd)
  while (through.includes(iso(last).slice(0, 4))) {
    const k = iso(last),
      d = k.slice(5)
    if (
      ![0, 6].includes(last.getUTCDay()) &&
      !Object.hasOwn(cabinet.days, k) &&
      !(d >= '12-29' || d <= '01-03')
    )
      return { first, end: k }
    last.setTime(last.getTime() + 86400000)
  }
}
export const renewalSuites: Suite[] = [
  {
    rule: 'renewwindow',
    method:
      '2022〜2027年の全日と暦の境界を走査。内閣府の祝日表と土日・年末年始から別計算し、経由申請は書換えの申出で末日を区別。',
    generate(p) {
      for (let ms = Date.UTC(2021, 11, 1); ms < Date.UTC(2028, 1, 1); ms += 86400000) {
        const anniversary = iso(new Date(ms))
        const period = monthAround(anniversary)
        for (const channel of ['local', 'paper', 'my', 'unclear']) {
          const f = { channel, anniversary }
          if (!period || channel === 'unclear') p(f, 'review')
          else
            p(f, 'calculated', { first: period.first, end: channel === 'paper' ? anniversary : period.end })
        }
      }
      for (const anniversary of ['1799-12-12', '2201-01-01', '2028-11-04'])
        p({ channel: 'local', anniversary }, 'review')
      for (const anniversary of ['2026-02-29', '2027-06-31', '2026-1-1', '2026-01-01T00:00:00Z'])
        p({ channel: 'paper', anniversary }, 'invalid')
    },
  },
  {
    rule: 'renewterm',
    method:
      '通常更新に関係する誕生日で達する年齢に直して有効年数の表を照合。運転者区分と手続の例外を組み合わせる。',
    generate(p) {
      const table: Record<string, number[]> = {
        excellent: [5, 4, 3, 0],
        ordinary: [5, 4, 3, 0],
        other: [3, 3, 3, 3],
        unknown: [0, 0, 0, 0],
      }
      for (const [category, row] of Object.entries(table))
        for (const renewal of ['usual', 'special', 'unclear'])
          for (const [i, renewAge] of ['through70', 'at71', 'over71', 'unclear'].entries()) {
            const f = { category, renewal, renewAge }
            const years = renewal === 'usual' ? row[i] : 0
            if (years) p(f, 'calculated', { years })
            else p(f, 'review')
          }
      p({ category: 'other', renewal: 'usual' }, 'calculated', { years: 3 })
      p({ category: 'unknown' }, 'review')
    },
  },
  {
    rule: 'renewsenior',
    method: '満了日の年齢4区分に、高齢者講習の例外3区分を掛け、例外を聞かない場合も検査。',
    generate(p) {
      for (const deadlineAge of ages)
        for (const equivalent of ['no', 'yes', 'unclear']) {
          const f = { deadlineAge, equivalent }
          if (deadlineAge === 'unclear' || (equivalent === 'unclear' && deadlineAge !== 'young'))
            p(f, 'review')
          else binary(p, f, 'course', deadlineAge !== 'young' && equivalent === 'no')
        }
      p({ deadlineAge: 'young' }, 'unmet', { course: 0 })
    },
  },
  {
    rule: 'renewmind',
    method: '75歳未満の2区分、75歳以上と不明を、認知機能検査等の免除3区分と組み合わせる。',
    generate(p) {
      for (const deadlineAge of ages)
        for (const exempt of ['none', 'reviewed', 'unclear']) {
          const f = { deadlineAge, exempt }
          if (deadlineAge === 'unclear' || (deadlineAge === 'elder' && exempt === 'unclear')) p(f, 'review')
          else binary(p, f, 'cognitive', deadlineAge === 'elder' && exempt === 'none')
        }
      p({ deadlineAge: 'senior' }, 'unmet', { cognitive: 0 })
    },
  },
  {
    rule: 'renewskill',
    method: '年齢と免許種類、所定の違反歴で運転技能検査の対象者を確認。二輪のみなどのときは違反歴を省く。',
    generate(p) {
      for (const deadlineAge of ages)
        for (const vehicleClass of ['vehicle', 'narrow', 'unclear'])
          for (const trigger of ['yes', 'no', 'unclear']) {
            const f = { deadlineAge, vehicleClass, trigger }
            if (
              deadlineAge === 'unclear' ||
              (deadlineAge === 'elder' &&
                (vehicleClass === 'unclear' || (vehicleClass === 'vehicle' && trigger === 'unclear')))
            )
              p(f, 'review')
            else
              binary(
                p,
                f,
                'practical',
                [deadlineAge, vehicleClass, trigger].join('.') === 'elder.vehicle.yes',
              )
          }
      p({ deadlineAge: 'elder', vehicleClass: 'narrow' }, 'unmet', { practical: 0 })
      p({ deadlineAge: 'young' }, 'unmet', { practical: 0 })
    },
  },
  {
    rule: 'renewaway',
    method: '通知の区分、特別な制限と同時手続の直積。はがきが手元にない状態を、通知の対象外だと断定しない。',
    generate(p) {
      for (const [i, notice] of ['excellent', 'ordinary', 'other', 'missing', 'unclear'].entries())
        for (const [j, limit] of ['none', 'physical', 'reinstated', 'unclear'].entries())
          for (const [k, operation] of [
            'plain',
            'address',
            'reissue',
            'alter',
            'unclear',
            'retainMy',
            'retainPaper',
            'addCard',
            'relink',
          ].entries()) {
            const f = { notice, limit, operation }
            if (i >= 3 || (i < 2 && (j >= 2 || (j === 0 && [3, 4].includes(k))))) p(f, 'review')
            else binary(p, f, 'outside', i < 2 && j === 0 && (k === 0 || k === 5))
          }
      p({ notice: 'other' }, 'unmet', { outside: 0 })
      p({ notice: 'excellent', limit: 'physical' }, 'unmet', { outside: 0 })
      p({ notice: 'missing' }, 'review')
    },
  },
  {
    rule: 'renewearly',
    method: '海外旅行と政令の4区分を別々に検査。予定があっても期間中に受検できる場合を分ける。',
    generate(p) {
      const allowed = ['abroad', 'care', 'detained', 'obligation', 'nature']
      for (const reason of [...allowed, 'other', 'unclear'])
        for (const difficult of ['yes', 'no', 'unclear']) {
          const f = { reason, difficult }
          if (reason === 'unclear' || (allowed.includes(reason) && difficult === 'unclear')) p(f, 'review')
          else binary(p, f, 'early', allowed.includes(reason) && difficult === 'yes')
        }
      p({ reason: 'other' }, 'unmet', { early: 0 })
    },
  },
  {
    rule: 'renewpair',
    method: '2枚とも更新、片方だけ更新、未確認を分けて、申請日が同じか異なるか不明かを照合。',
    generate(p) {
      for (const requested of ['both', 'card', 'paper', 'unclear'])
        for (const timing of ['same', 'split', 'unclear']) {
          const f = { requested, timing }
          if (requested === 'unclear' || (requested === 'both' && timing === 'unclear')) p(f, 'review')
          else binary(p, f, 'concurrent', requested !== 'both' || timing === 'same')
        }
      p({ requested: 'paper' }, 'met', { concurrent: 1 })
      p({ requested: 'card' }, 'met', { concurrent: 1 })
    },
  },
  {
    rule: 'renewexpire',
    method: '保有媒体と更新した媒体の全組を照合。保有状態を変更した可能性と、どの更新も受けない場合を区別。',
    generate(p) {
      for (const held of ['paper', 'my', 'both', 'unclear'])
        for (const completed of ['none', 'my', 'paper', 'both', 'unclear']) {
          const f = { held, completed }
          if (
            held === 'unclear' ||
            completed === 'unclear' ||
            (!['none', held].includes(completed) && held !== 'both')
          )
            p(f, 'review')
          else binary(p, f, 'lapsed', completed === 'none')
        }
      p({ held: 'unclear' }, 'review')
    },
  },
]
