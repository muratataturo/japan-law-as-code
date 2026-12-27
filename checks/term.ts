import type { Suite } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'
const source = 'checks/term.ts'
const counts = ['zero', 'one', 'two', 'many', 'unsure']
const years = ['over', 'year', 'under', 'unsure']
function threshold(test: (f: Facts, active: boolean | undefined) => void) {
  for (const termPrior of ['no', 'unsure', 'yes']) {
    if (termPrior === 'yes') {
      test({ termPrior }, false)
      continue
    }
    for (const termCount of counts) {
      if (termCount === 'many') {
        test({ termPrior, termCount }, termPrior === 'no' ? true : undefined)
        continue
      }
      for (const termService of years) {
        const positive = termService === 'over'
        const negative = ['under', 'year'].includes(termService) && ['zero', 'one', 'two'].includes(termCount)
        test(
          { termPrior, termCount, termService },
          negative ? false : positive && termPrior === 'no' ? true : undefined,
        )
      }
    }
  }
}
export const termSuites: Suite[] = [
  {
    rule: 'termnotice',
    source,
    method:
      '更新回数×1年の境界×明示の有無。明示済み等の不要欄を省き、暦日と日数の両方で30日の前後、年越し、うるう日、旧日付と矛盾を確認。',
    generate(check) {
      threshold((base, active) => {
        const f = { termScene: 'end', ...base }
        if (active === undefined) return check(f, 'review')
        if (!active) return check(f, 'unmet', { noticeRequired: 0 })
        const ok = { noticeDays: 30, noticeRequired: 1 }
        check({ ...f, termMode: 'rule' }, 'met', ok)
        for (const d of [-1, 0, 1, 28, 29, 30, 31, 3660, 3661, 2.5]) {
          const a = { ...f, termMode: 'days', termLead: d }
          if (d < 0 || d > 3660 || !Number.isInteger(d)) check(a, 'invalid')
          else check(a, d <= 29 ? 'unmet' : 'met', { ...ok, actualLead: d, daysShort: d <= 29 ? 30 - d : 0 })
        }
        for (const [termEnd, termDeadline, early, late] of [
          ['2026-01-01', '2025-12-02', '2025-12-01', '2025-12-03'],
          ['2028-03-30', '2028-02-29', '2028-02-28', '2028-03-01'],
          ['2026-03-30', '2026-02-28', '2026-02-27', '2026-03-01'],
          ['2026-05-31', '2026-05-01', '2026-04-30', '2026-05-02'],
        ]) {
          const v = { ...ok, termDeadline }
          check({ ...f, termMode: 'deadline', termEnd }, 'calculated', v)
          for (const [i, termTold] of [early, termDeadline, late].entries())
            check({ ...f, termMode: 'dates', termEnd, termTold }, i === 2 ? 'unmet' : 'met', {
              ...v,
              actualLead: 31 - i,
              daysShort: i === 2 ? 1 : 0,
            })
        }
      })
      const k = { termScene: 'end', termPrior: 'no', termCount: 'many', termMode: 'dates' }
      for (const termScene of ['self', 'early', 'other']) {
        check({ termScene }, 'review')
        check({ ...k, termScene }, 'invalid')
      }
      check({ ...k, termEnd: '2026-03-02', termTold: '2026-03-03' }, 'review')
      check({ ...k, termEnd: '2024-04-30', termTold: '2024-04-20' }, 'review')
      check({ ...k, termEnd: '2024-05-02', termTold: '2024-03-31' }, 'review')
      check({ ...k, termEnd: '2024-05-01', termTold: '2024-04-01' }, 'met', {
        noticeDays: 30,
        noticeRequired: 1,
        termDeadline: '2024-04-01',
        actualLead: 30,
        daysShort: 0,
      })
      check({ ...k, termEnd: '2026-02-29' }, 'invalid')
      check(k, 'missing')
      check({ termScene: 'end', termPrior: 'yes', termCount: 'many' }, 'invalid')
      check({ termScene: 'end', termCount: 'many' }, 'missing')
      check({ termScene: 'end', termCount: 'two', termService: 'year' }, 'unmet', { noticeRequired: 0 })
    },
  },
  {
    rule: 'termletter',
    source,
    method:
      '第3条の各項ごとに更新回数・1年の境界・当初の明示・請求の有無と不明を交差し、予告前・中途を分ける。',
    generate(check) {
      for (const letterStage of ['told', 'ended'])
        threshold((base, active) => {
          const f = { ...base, letterStage }
          if (active === undefined) return check(f, 'review')
          if (!active) return check(f, 'unmet', { letterScope: 0 })
          check(f, 'missing')
          check({ ...f, letterAsked: 'unsure' }, 'review')
          for (const letterAsked of ['yes', 'no'])
            check({ ...f, letterAsked }, 'met', {
              letterScope: 1,
              requested: +(letterAsked === 'yes'),
              articlePart: letterStage === 'ended' ? 2 : 1,
            })
        })
      for (const letterStage of ['pending', 'other', 'early']) {
        check({ letterStage }, 'review')
        check({ letterStage, letterAsked: 'no' }, 'invalid')
      }
    },
  },
  {
    rule: 'termcap',
    source,
    method: '上限の種類と時期・変更方向を全交差。初回や延長を別扱いし、未回答・不明・余分な入力を含める。',
    generate(check) {
      for (const capKind of ['span', 'count', 'single', 'other']) {
        const valid = capKind === 'span' || capKind === 'count'
        check({ capKind }, valid ? 'missing' : 'review')
        for (const capChange of ['initial', 'same', 'set', 'lower', 'other', '?']) {
          const f = { capKind, capChange }
          if (!valid || capChange === '?') check(f, 'invalid')
          else if (capChange === 'other') check(f, 'review')
          else if (capChange === 'initial' || capChange === 'same') check(f, 'unmet', { capReason: 0 })
          else check(f, 'met', { capReason: 1 })
        }
      }
    },
  },
  {
    rule: 'termlong',
    source,
    method: '更新予定と更新回数・勤続年数を全交差。更新は1回から、1年ちょうどは対象外とし古い選択を排除。',
    generate(check) {
      for (const extendPlan of ['yes', 'no', 'other'])
        for (const termCount of ['', ...counts])
          for (const termService of ['', ...years]) {
            const f: Facts = { extendPlan }
            if (termCount) f.termCount = termCount
            if (termService) f.termService = termService
            if (extendPlan !== 'yes') {
              if (termCount || termService) check(f, 'invalid')
              else if (extendPlan === 'no') check(f, 'unmet', { longer: 0 })
              else check(f, 'review')
            } else if (!termCount) check(f, 'missing')
            else if (termCount === 'zero') {
              if (termService) check(f, 'invalid')
              else check(f, 'unmet', { longer: 0 })
            } else if (!termService) check(f, 'missing')
            else if (['year', 'under'].includes(termService)) check(f, 'unmet', { longer: 0 })
            else if (termService === 'unsure' || termCount === 'unsure') check(f, 'review')
            else check(f, 'met', { longer: 1 })
          }
    },
  },
  {
    rule: 'termrenew',
    source,
    method:
      '申込みの時期と第1・2号、拒絶の法的評価を全交差。未回答、事実だけでは確定できない条件、不要な回答を区別。',
    generate(check) {
      check({ renewFocus: 'guide' }, 'calculated', { renewOutline: 1 })
      for (const renewFocus of ['early', 'other']) check({ renewFocus }, 'review')
      for (const renewOffer of ['by', 'after', 'planned', 'unknown'])
        for (const renewGround of ['', 'equal', 'expect', 'both', 'neither', 'unknown'])
          for (const renewRefusal of ['', 'outside', 'unjustified', 'unknown']) {
            const f: Facts = { renewFocus: 'apply', renewOffer }
            if (renewGround) f.renewGround = renewGround
            if (renewRefusal) f.renewRefusal = renewRefusal
            if (['planned', 'unknown'].includes(renewOffer))
              check(f, renewGround || renewRefusal ? 'invalid' : 'review')
            else if (!renewGround) check(f, 'missing')
            else if (!['equal', 'expect', 'both'].includes(renewGround)) {
              if (renewRefusal) check(f, 'invalid')
              else if (renewGround === 'neither') check(f, 'unmet', { renewDeemed: 0 })
              else check(f, 'review')
            } else if (!renewRefusal) check(f, 'missing')
            else if (renewRefusal === 'outside') check(f, 'unmet', { renewDeemed: 0 })
            else if (renewRefusal === 'unjustified') check(f, 'met', { renewDeemed: 1 })
            else check(f, 'review')
          }
    },
  },
]
