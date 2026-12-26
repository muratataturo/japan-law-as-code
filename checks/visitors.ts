import type { Facts } from '../src/engine.ts'
import type { Suite } from './scenarios.ts'

const source = 'checks/visitors.ts'
const defined = (obj: Record<string, string | undefined>): Facts =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as Facts
const papers: Suite = {
  rule: 'visitdocs',
  source,
  method: '発給元と様式、政令の6か国・地域と作成者の対応表を照合。非該当・不明・未入力を区別',
  generate(check) {
    const allowed: Record<string, string[]> = {
      swiss: [],
      german: ['adac'],
      french: [],
      belgian: [],
      monaco: [],
      taiwan: ['taa'],
    }
    for (const visitorPaper of [undefined, 'issuedHere', 'other', 'foreign', 'international'])
      for (const visitorForm of [undefined, 'geneva', 'annex9', 'vienna', 'nonparty', 'unknown'])
        for (const visitorState of [undefined, ...Object.keys(allowed), 'other', 'unknown'])
          for (const translator of [
            undefined,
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
          ]) {
            const f = defined({ visitorPaper, visitorForm, visitorState, translator })
            if (!visitorPaper) check(f, 'missing')
            else if (visitorPaper === 'issuedHere') check(f, 'unmet')
            else if (visitorPaper === 'other') check(f, 'review')
            else if (visitorPaper === 'international') {
              if (visitorForm === 'geneva') check(f, 'met', { termPaper: 'idp' })
              else if (visitorForm === 'annex9') check(f, 'met', { termPaper: 'annex9' })
              else check(f, !visitorForm ? 'missing' : visitorForm === 'unknown' ? 'review' : 'unmet')
            } else if (!visitorState) check(f, 'missing')
            else if (visitorState === 'unknown') check(f, 'review')
            else if (visitorState === 'other') check(f, 'unmet')
            else if (!translator) check(f, 'missing')
            else if (translator === 'unknown' || (translator === 'consulate' && visitorState === 'taiwan'))
              check(f, 'review')
            else if (
              ['authority', 'consulate', 'jaf', 'zip', 'support', ...allowed[visitorState]].includes(
                translator,
              )
            )
              check(f, 'met', { termPaper: 'local' })
            else check(f, 'unmet')
          }
  },
}

const purposes: Suite = {
  rule: 'visituse',
  source,
  method: '目的・車種・欠格事由・携帯の全組合せを優先順位付きの決定表と照合',
  generate(check) {
    for (const drivePurpose of [undefined, 'private', 'passenger', 'tow', 'agent', 'unknown'])
      for (const markScope of [undefined, 'yes', 'no', 'unknown'])
        for (const accessBan of [undefined, 'clear', 'banned', 'other'])
          for (const visitCarry of [undefined, 'original', 'missing', 'copy', 'unknown']) {
            const fields = defined({ drivePurpose, markScope, accessBan, visitCarry })
            const test = [
              [drivePurpose, 'private', 'unknown'],
              [markScope, 'yes', 'unknown'],
              [accessBan, 'clear', 'other'],
              [visitCarry, 'original', 'unknown'],
            ].find(([actual, allow]) => actual !== allow)
            check(fields, !test ? 'met' : !test[0] ? 'missing' : test[0] === test[2] ? 'review' : 'unmet')
          }
  },
}

// Independent of lastDay() and its month-end branches. Move to the
// anniversary using Date normalization, then subtract one whole day.
const iso = (x: number) => new Date(x).toISOString().slice(0, 10)
const tick = 86400000
function endOfYear(value: string) {
  const d = new Date(value + 'T00:00:00Z')
  return iso(d.setUTCFullYear(d.getUTCFullYear() + 1) - tick)
}
const periods: Suite = {
  rule: 'visitperiod',
  source,
  method: '1996〜2032年の全上陸日で、うるう日と発給・再上陸・満了の前日、同日、翌日を独立した暦計算と照合',
  generate(check) {
    for (let epoch = Date.UTC(1996, 0, 1); epoch < Date.UTC(2033, 0, 1); epoch += tick) {
      const arrived = iso(epoch),
        landEnd = endOfYear(arrived)
      const first = { landingKind: 'first', arrived }
      // Same day, one-year threshold on each side and leap variants.
      for (const offset of [0, 1, 364, 365, 366, 367]) {
        const issuedAbroad = iso(epoch - offset * tick)
        const paperEnd = endOfYear(issuedAbroad)
        check({ ...first, termPaper: 'idp', issuedAbroad }, paperEnd < arrived ? 'unmet' : 'calculated', {
          first: arrived,
          landEnd,
          paperEnd,
          through: paperEnd,
        })
      }
      for (const off of [-1, 0, 1]) {
        const issuedAbroad = iso(Date.parse(landEnd) + off * tick)
        if (off > 0) check({ ...first, termPaper: 'idp', issuedAbroad }, 'unmet', { covers: 0 })
        else
          check({ ...first, termPaper: 'idp', issuedAbroad }, 'calculated', {
            first: arrived,
            landEnd,
            paperEnd: endOfYear(issuedAbroad),
            through: landEnd,
          })
        check({ ...first, termPaper: 'annex9', printedEnd: issuedAbroad }, 'calculated', {
          first: arrived,
          landEnd,
          paperEnd: issuedAbroad,
          through: off < 0 ? issuedAbroad : landEnd,
        })
      }
      // A long departure uses the current landing, even when an older one exists.
      for (const offset of [-1, 0, 1]) {
        const printedEnd = iso(Date.parse(landEnd) + offset * tick)
        check(
          { landingKind: 'listed', continuousAway: 'long', arrived, termPaper: 'local', printedEnd },
          'calculated',
          { first: arrived, landEnd, paperEnd: printedEnd, through: offset < 0 ? printedEnd : landEnd },
        )
      }
      for (const offset of [364, 365, 366]) {
        const lastEffective = iso(epoch - offset * tick),
          end = endOfYear(lastEffective)
        check(
          {
            landingKind: 'listed',
            continuousAway: 'short',
            priorLanding: 'known',
            lastEffective,
            arrived,
            termPaper: 'local',
            printedEnd: landEnd,
          },
          end < arrived ? 'unmet' : 'calculated',
          { first: lastEffective, landEnd: end, paperEnd: landEnd, through: end },
        )
      }
    }
    const fixed = {
      arrived: '2026-03-12',
      lastEffective: '2025-04-01',
      issuedAbroad: '2026-01-01',
      printedEnd: '2028-12-01',
    }
    for (const landingKind of [undefined, 'first', 'unlisted', 'listed', 'unknown'])
      for (const continuousAway of [undefined, 'long', 'short', 'unknown'])
        for (const priorLanding of [undefined, 'known', 'none', 'unknown'])
          for (const termPaper of [undefined, 'idp', 'annex9', 'local', 'unknown']) {
            const f = { ...defined({ landingKind, continuousAway, priorLanding, termPaper }), ...fixed }
            const reentry = landingKind === 'listed'
            const previous = reentry && continuousAway === 'short'
            if (!landingKind || (reentry && !continuousAway) || (previous && !priorLanding))
              check(f, 'missing')
            else if (
              landingKind === 'unknown' ||
              (reentry && continuousAway === 'unknown') ||
              (previous && priorLanding === 'unknown')
            )
              check(f, 'review')
            else if (previous && priorLanding === 'none') check(f, 'unmet')
            else if (!termPaper) check(f, 'missing')
            else if (termPaper === 'unknown') check(f, 'review')
            else {
              const first = previous ? fixed.lastEffective : fixed.arrived
              const landEnd = previous ? '2026-03-31' : '2027-03-11'
              const paperEnd = termPaper === 'idp' ? '2026-12-31' : fixed.printedEnd
              check(f, 'calculated', {
                first,
                landEnd,
                paperEnd,
                through: previous || termPaper !== 'idp' ? landEnd : paperEnd,
              })
            }
          }
  },
}
export const visitorSuites = [papers, periods, purposes]
