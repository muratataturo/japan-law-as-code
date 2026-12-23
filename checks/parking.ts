import type { Probe, Suite } from './scenarios.ts'

// 警視庁の反則金一覧の「放置」欄・大阪府警の案内から転記。
// 施行令の JSON と行列の順序を変え、専用区分を差額として検算する。
const cars = ['bike', 'car', 'large'] as const
function amount(p: Probe) {
  for (const [i, vehicle] of cars.entries()) {
    const park = [9, 15, 21][i],
      stop = [10, 18, 25][i],
      timed = [6, 10, 12][i]
    for (const [violation, k] of Object.entries({
      parking: park,
      standing: stop,
      specialPark: park + 2,
      specialStop: stop + 2,
      timed,
    }))
      p({ vehicle, violation }, 'calculated', { yen: k * 1000 })
    p({ vehicle }, 'missing')
    p({ vehicle, violation: 'unknown' }, 'review')
    p({ vehicle, violation: 'parking', days: 1 }, 'invalid')
    p({ vehicle, violation: 'fine' }, 'invalid')
  }
  for (const violation of ['specialPark', 'specialStop', 'parking', 'standing', 'timed']) {
    p({ violation }, 'missing')
    p({ violation, vehicle: 'unknown' }, 'review')
    p({ violation, vehicle: 'cycle' }, 'invalid')
  }
  p({}, 'missing')
  p({ vehicle: 'unknown' }, 'review')
  p({ violation: 'unknown' }, 'review')
  p({ vehicle: 'unknown', violation: 0 }, 'invalid')
}
const standard = { applicability: 'standard' }
function window30(p: Probe) {
  // 日付の加算・減算はせず、グレゴリオ暦を順に並べて添字で照合。
  const days: string[] = []
  for (let y = 2024; y <= 2199; y++) {
    const feb = y % 4 === 0 && y !== 2100 ? 29 : 28
    const widths = [31, feb, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    for (const [i, n] of widths.entries())
      for (let d = 1; d <= n; d++)
        days.push([String(y), String(i + 1).padStart(2, '0'), String(d).padStart(2, '0')].join('-'))
  }
  for (const [i, markedOn] of days.entries()) {
    if (markedOn > '2199-11-30') p({ ...standard, markedOn }, 'review')
    else p({ ...standard, markedOn }, 'calculated', { first: days[i + 1], day30: days[i + 30] })
  }
  p({ ...standard, markedOn: '2023-12-31' }, 'review')
  for (const markedOn of [
    '2024-02-30',
    '2026-02-29',
    '2100-02-29',
    '2026-04-31',
    '2026/12/11',
    '12月1日',
    20261210,
  ])
    p({ ...standard, markedOn }, 'invalid')
  p({}, 'missing')
  p(standard, 'missing')
  p({ markedOn: '2026-01-31' }, 'missing')
  p({ applicability: 'review' }, 'review')
  p({ applicability: 'review', markedOn: '2026-02-29' }, 'invalid')
}
function use(p: Probe) {
  for (const [i, history] of ['none', 'once', 'repeated'].entries()) {
    const input = { ...standard, history }
    for (let orders = 0; orders <= 9999; orders++) {
      const threshold = 3 - i
      for (const [j, vehicle] of cars.entries()) {
        const given = { ...input, orders, vehicle }
        if (orders + i < 3) p(given, 'unmet', { threshold })
        else p(given, 'met', { threshold, maxMonths: j + 1 })
      }
      if (orders < 5) {
        if (orders + i < 3) p({ ...input, orders }, 'unmet', { threshold })
        else {
          p({ ...input, orders }, 'missing')
          p({ ...input, orders, vehicle: 'unknown' }, 'review')
        }
        p({ ...input, orders, vehicle: 'train' }, 'invalid')
      }
    }
    p(input, 'missing')
    for (const orders of [-1, 2.5, 10000, '2']) p({ ...input, orders, vehicle: 'bike' }, 'invalid')
  }
  p({}, 'missing')
  p(standard, 'missing')
  p({ applicability: 'review' }, 'review')
  p({ history: 'unknown' }, 'review')
  p({ history: 'unknown', orders: -2 }, 'invalid')
  p({ history: 'none', orders: 4, vehicle: 'car' }, 'missing')
}
function credit(p: Probe) {
  for (const stage of ['unpaid', 'paid', 'declined', 'wait']) {
    const result = { cancel: stage === 'declined' ? 0 : 1, repay: stage === 'unpaid' ? 0 : 1 }
    for (const driverEvent of ['fine', 'charged', 'family', 'unverified', '']) {
      const input: Record<string, string> = driverEvent ? { stage, driverEvent } : { stage }
      if (stage === 'wait') p(input, 'review')
      else if (stage === 'declined') p(input, 'met', result)
      else if (!driverEvent) p(input, 'missing')
      else if (driverEvent === 'unverified') p(input, 'review')
      else p(input, 'met', result)
    }
    p({ stage, driverEvent: 'arrest' }, 'invalid')
  }
  p({}, 'missing')
  p({ driverEvent: 'unverified' }, 'missing')
  p({ stage: 'returned' }, 'invalid')
  p({ stage: 'wait', yen: 500 }, 'invalid')
}
export const parkingSuites: Suite[] = [
  {
    rule: 'parkamount',
    method:
      '警視庁の額を千円単位で転記し、普通・専用の差額と時間制限の額を3車種で照合。放置以外や未確認も検査。',
    generate: amount,
  },
  {
    rule: 'parkday',
    method: '2024〜2199年の暦日を列挙。標章取付日の1行後と30行後を比較し、うるう日・年越し・範囲外を点検。',
    generate: window30,
  },
  {
    rule: 'parkuse',
    method:
      '対象の納付命令0〜9,999回、前歴3区分、車種3区分を全列挙。回数と前歴（最大2）の和が3に届くかと期間上限を確認。',
    generate: use,
  },
  {
    rule: 'parkcredit',
    method:
      '仮納付・命令・納付の段階と運転者の手続を交差させ、命令の取消しと金銭の返還・還付の要否を別々に確認。',
    generate: credit,
  },
]
