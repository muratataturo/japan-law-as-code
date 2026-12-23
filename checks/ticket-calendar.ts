import type { Suite } from './scenarios.ts'

// Consecutive integer days, with no call to the calendar utilities in the decision code.
const epoch = Date.UTC(2026, 3, 1)
const iso = (value: number) => new Date(epoch + value * 86400000).toISOString().slice(0, 10)
const bar = { bar: 1, temporary: 0 },
  closed = { bar: 0, temporary: 0 },
  temporarily = { bar: 1, temporary: 1 }
export const ticketCalendarSuites: Suite[] = [
  {
    rule: 'ticketdays',
    method:
      '2026年4月から8年間の全日付。郵送の前後7日と同日、特例、うるう日、条件の不足や逆転を独立した連続日数で比較',
    generate(p) {
      for (let day = 0; day < 2922; day++) {
        const received = iso(day)
        p({ paper: 'blue', correction: 'no', toldOn: received }, 'calculated', {
          effective: received,
          base: received,
          start: iso(day + 1),
          span: 7,
          last: iso(day + 7),
        })
        p({ paper: 'direct', hardship: 'regular', received }, 'calculated', {
          effective: received,
          base: received,
          start: iso(day + 1),
          span: 10,
          last: iso(day + 10),
        })
        for (let offset = -7; offset <= 7; offset++) {
          const data = { paper: 'mail', received, stated: iso(day + offset) }
          const base = day + Math.max(0, offset)
          if (day + offset < 0) {
            p({ ...data, hardship: 'regular' }, 'review')
            continue
          }
          p({ ...data, hardship: 'regular' }, 'calculated', {
            effective: iso(base),
            base: iso(base),
            start: iso(base + 1),
            span: 10,
            last: iso(base + 10),
          })
          p({ ...data, hardship: 'accepted', ended: iso(base + 12) }, 'calculated', {
            effective: iso(base),
            base: iso(base + 12),
            start: iso(base + 13),
            span: 10,
            last: iso(base + 22),
          })
        }
      }
      for (let i = 1; i < 32; i++) {
        const data = { paper: 'mail', received: iso(i + 1), stated: iso(i), hardship: 'accepted' }
        p({ ...data, ended: iso(i) }, 'invalid')
        p({ ...data, ended: iso(i + 1) }, 'calculated', { start: iso(i + 2), last: iso(i + 11) })
        p(data, 'missing')
      }
      p({ paper: 'blue', correction: 'yes' }, 'unmet', { covers: 0 })
      p({ paper: 'blue', correction: 'unsure' }, 'review')
      p({ paper: 'direct', hardship: 'ongoing' }, 'review')
      p({ paper: 'blue', correction: 'yes', toldOn: '2027-02-29' }, 'invalid')
      p({ paper: 'direct', hardship: 'regular', received: '2199-12-22' }, 'review')
      p({ paper: 'mail', hardship: 'regular', received: iso(4) }, 'missing')
    },
  },
  {
    rule: 'ticketslip',
    method: '仮納付・本納付・不明、理由5つと時期2通りの全組合せ。必要なときだけ期限を質問',
    generate(p) {
      for (const stage of ['pre', 'full', 'unknown']) {
        for (const [i, loss] of ['lost', 'broken', 'later', 'relief', 'other'].entries()) {
          const row = stage === 'full' ? 'rrnn?' : '?????'
          for (const timing of ['in', 'over']) {
            const facts = { stage, loss, timing }
            if (row[i] === 'r' && timing === 'in') p(facts, 'met', { newForm: 0, reissue: 1 })
            else if (row[i] === 'n') p(facts, 'calculated', { newForm: 1, reissue: 0 })
            else p(facts, 'review')
          }
        }
        p({ stage, loss: 'lost' }, stage === 'unknown' ? 'review' : 'missing')
      }
    },
  },
  {
    rule: 'ticketpay',
    method: '仮納付、本納付、両方で分割不可。対象外の支払、不明な区分、空欄を区別',
    generate(p) {
      for (const kind of ['pre', 'full', 'both']) {
        p({ kind, plan: 'parts' }, 'unmet', { split: 0 })
        p({ kind, plan: 'part' }, 'unmet', { split: 0 })
        p({ kind, plan: 'all' }, 'met', { split: 0 })
        p({ kind }, 'missing')
      }
      p({ kind: 'other' }, 'review')
      p({ kind: 'tax' }, 'invalid')
      p({}, 'missing')
    },
  },
  {
    rule: 'ticketcase',
    method: '前提2通り、手続の6段階、通告や告知ができなかった事情5通り。期間制限と納付後の効果を別々に照合',
    generate(p) {
      for (const basis of ['valid', 'dispute'])
        for (const [i, progress] of ['paid', 'credited', 'before', 'open', 'past', 'unsure'].entries())
          for (const [j, failure] of ['none', 'exempt', 'refusal', 'address', 'unknown'].entries()) {
            const row = basis === 'dispute' ? '??????' : 'PP' + 'T000?'[j] + 'T0?'
            const input = { basis, progress, failure }
            if (row[i] === 'P') p(input, 'met', bar)
            if (row[i] === 'T') p(input, 'met', temporarily)
            if (row[i] === '0') p(input, 'unmet', closed)
            if (row[i] === '?') p(input, 'review')
          }
      p({ basis: 'valid', progress: 'before' }, 'missing')
      p({ basis: 'valid', progress: 'paid', failure: '署名' }, 'invalid')
    },
  },
]
